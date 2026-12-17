// PoE 2 ARPG Action Combat Engine — all 18 Active Skills, 10 Support Gem transformations, projectiles, DoTs, minions

import { computeEffectiveSkill } from '../data/skills.js';
import { UNIT_SCALE } from './enemies.js';
import { releasePhase } from './frostArcher.js';

function dist2D(ax, az, bx, bz) {
  return Math.hypot(bx - ax, bz - az);
}

function pointToSegDist2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const len2 = vx * vx + vz * vz;
  const t = len2 > 1e-6 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / len2)) : 0;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

export function createCombatEngine({
  scene,
  bridge,
  walkability,
  vfx,
  audio,
  enemyManager,
  onFloatingText,
  onCameraShake,
  onAddBuff,
  onLeech,
  onToast,
}) {
  const projectiles = [];
  const delayedWaves = [];
  const minions = [];
  const slotCooldowns = [0, 0, 0, 0, 0, 0];
  const slotCooldownTotals = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];

  let activeLeap = null;
  let pendingShot = null;
  let globalCastLock = 0;

  function clear() {
    for (const p of projectiles) p.visual?.destroy();
    projectiles.length = 0;
    delayedWaves.length = 0;
    for (const m of minions) {
      if (m.rig) {
        scene.remove(m.rig.root);
        m.rig.dispose?.();
      }
    }
    minions.length = 0;
    activeLeap = null;
    pendingShot = null;
    globalCastLock = 0;
    slotCooldowns.fill(0);
  }

  function rollHitDamage(eff, playerStats) {
    const raw = eff.minDmg + Math.random() * Math.max(1, eff.maxDmg - eff.minDmg);
    const isCrit = !playerStats.keystones?.rt && Math.random() * 100 < (eff.critChance || 0);
    const critMult = isCrit ? (eff.critMulti || 150) / 100 : 1.0;
    const total = Math.max(1, Math.round(raw * critMult));
    if (isCrit && playerStats.keystones?.eo) {
      onAddBuff?.({
        id: 'elemental_overload',
        kind: 'elemental_overload',
        name: '元素超载',
        icon: '⚡',
        color: '#38bdf8',
        remaining: 8.0,
        duration: 8.0,
      });
    }
    return { amount: total, isCrit };
  }

  function dealSkillHitToMonster(monster, eff, playerStats, fromX, fromZ, { knockback = 0, dmgScale = 1.0 } = {}) {
    if (!monster || monster.dead) return false;
    const isOneShot = Boolean(playerStats?.hasGmOneShot);
    const hit = rollHitDamage(eff, playerStats);
    const isCrit = isOneShot ? true : hit.isCrit;
    const scaled = isOneShot
      ? Math.max(999999999, Math.round((monster.maxHp || 1000) * 10))
      : Math.max(1, Math.round(hit.amount * dmgScale));

    // Ignite / Chill / Shock / Chaos DoT
    const willIgnite = (eff.igniteChance || 0) > 0 && Math.random() < eff.igniteChance;
    const willChill = (eff.chillChance || 0) > 0 && Math.random() < eff.chillChance;
    const willShock = (eff.shockChance || 0) > 0 && Math.random() < eff.shockChance;

    const finalKnockback = (playerStats?.classId === 'kiri' || eff?.tags?.includes('bow')) && !eff?.allowKnockback
      ? 0
      : knockback;

    let totalDealt = 0;
    const res = enemyManager.applyDamageToMonster(monster, scaled, {
      damageType: eff.damageType,
      stunPower: eff.stunPower || 0,
      igniteDps: willIgnite ? Math.round(scaled * 0.35) : 0,
      chill: willChill,
      shock: willShock,
      chaosDotDps: eff.dotDps || 0,
      chaosDotDuration: eff.dotDuration || 4.0,
      spreadOnDeath: eff.spreadOnDeath || false,
      knockback: finalKnockback,
      fromX,
      fromZ,
    });
    totalDealt += res.dealt;

    const textKind = eff.damageType === 'physical' ? 'normal' : eff.damageType;
    onFloatingText?.(
      monster.x + (Math.random() - 0.5) * 26,
      monster.y + 56,
      monster.z,
      isCrit ? `${res.dealt}!` : `${res.dealt}`,
      textKind,
      isCrit
    );

    // Added Fire support bonus hit!
    if (!monster.dead && eff.extraFire > 0) {
      const extraDmg = Math.max(1, Math.round(scaled * eff.extraFire));
      const fRes = enemyManager.applyDamageToMonster(monster, extraDmg, {
        damageType: 'fire',
        igniteDps: Math.round(extraDmg * 0.3),
      });
      totalDealt += fRes.dealt;
      onFloatingText?.(monster.x + 18, monster.y + 72, monster.z, `+${fRes.dealt}`, 'fire', false);
    }

    if (isCrit) {
      onCameraShake?.(0.18);
    }

    // Leech Life & Mana
    if (totalDealt > 0 && (eff.leechLife > 0 || eff.leechMana > 0)) {
      onLeech?.(totalDealt * (eff.leechLife || 0), totalDealt * (eff.leechMana || 0));
    }

    return true;
  }

  function spawnPlayerProjectile({ x, y, z, angle, eff, playerStats, hitSet = null, forkLeft = 0, chainLeft = 0, pierceLeft = 0, dmgScale = 1.0 }) {
    const speed = (eff.projectileSpeed || 24) * UNIT_SCALE;
    const vis = vfx.createProjectileVisual(eff.color || '#ff7733', eff.vfxStyle || 'orb');
    vis.group.position.set(x, y + 34, z);
    vis.group.rotation.y = Math.atan2(Math.cos(angle), Math.sin(angle));

    const maxDist = (eff.range || 24) * UNIT_SCALE;
    projectiles.push({
      x,
      y: y + 34,
      z,
      vx: Math.cos(angle) * speed,
      vz: Math.sin(angle) * speed,
      speed,
      traveled: 0,
      maxDist,
      eff,
      playerStats,
      hitSet: hitSet ? new Set(hitSet) : new Set(),
      forkLeft,
      chainLeft,
      pierceLeft,
      dmgScale,
      visual: vis,
    });
  }

  function fireProjectiles(player, eff, playerStats, aimAngle) {
    const count = Math.max(1, eff.projectileCount || 1);
    const spread = eff.fanAngle ? eff.fanAngle * Math.PI / 180 : Math.min(1.05, (count - 1) * 0.14);
    // A fan shares one release point at the bow. Each arrow then travels independently.
    const arcX = player.x + Math.cos(aimAngle) * 46;
    const arcZ = player.z + Math.sin(aimAngle) * 46;
    const x = player.x + Math.cos(aimAngle) * 66;
    const z = player.z + Math.sin(aimAngle) * 66;
    if (eff.fanAngle) {
      vfx.spawnFrostArc(arcX, player.y + 34, arcZ, aimAngle, eff.vfxStyle, eff.fanAngle);
    }
    for (let i = 0; i < count; i++) {
      const angle = aimAngle + (count > 1 ? i / (count - 1) - 0.5 : 0) * spread;
      spawnPlayerProjectile({
        x: eff.fanAngle ? x : player.x + Math.cos(angle) * 62,
        y: player.y,
        z: eff.fanAngle ? z : player.z + Math.sin(angle) * 62,
        angle, eff, playerStats,
        forkLeft: eff.fork || 0,
        chainLeft: eff.chain || 0,
        pierceLeft: eff.pierce || 0,
      });
    }
  }

  function spawnMinionConstruct(player, eff, playerStats) {
    const maxMinions = (eff.maxMinions || 3) + (playerStats.maxMinionsBonus || 0);
    while (minions.length >= maxMinions) {
      const oldest = minions.shift();
      if (oldest?.rig) {
        scene.remove(oldest.rig.root);
        oldest.rig.dispose?.();
      }
    }

    const ang = Math.random() * Math.PI * 2;
    const safe = walkability.findNearestWalkable(player.x + Math.cos(ang) * 90, player.z + Math.sin(ang) * 90, 18);
    const sy = walkability.getHeight(safe.x, safe.z);
    const rig = bridge.createMonsterRig('legion_siege', { scale: 0.78, team: 'tide' });
    rig.root.position.set(safe.x, sy, safe.z);
    rig.setTint(0xd8b4fe, 0x9333ea, 0.45);
    scene.add(rig.root);

    vfx.spawnShockwave(safe.x, sy, safe.z, 95, 0xe879f9, 0.38, 0.35);

    minions.push({
      x: safe.x,
      y: sy,
      z: safe.z,
      facing: player.facing,
      hp: Math.round(160 + playerStats.maxLife * 0.45),
      maxHp: Math.round(160 + playerStats.maxLife * 0.45),
      life: eff.minionDuration || 35,
      attackTimer: 0.3,
      eff,
      playerStats,
      dead: false,
      rig,
      takeDamage(d) {
        this.hp -= d;
        if (this.hp <= 0) this.dead = true;
      },
    });
  }

  /**
   * Attempts to cast the skill in `slotIdx` (0..5) toward aim world coords `(aimX, aimZ)`.
   */
  function tryCastSlot(slotIdx, player, state, playerStats, aimX, aimZ) {
    if (player.dead || activeLeap || pendingShot || globalCastLock > 0) return false;
    if (slotIdx < 0 || slotIdx >= state.skillSlots.length) return false;

    const slot = state.skillSlots[slotIdx];
    if (!slot || !slot.skillId) return false;
    if (slotCooldowns[slotIdx] > 0) return false;

    const eff = computeEffectiveSkill(slot.skillId, slot.level || 1, slot.supports || [], playerStats);
    if (eff.fanAngle && player.rolling) return false;

    // Resource check (Mana or Blood Magic Life)
    if (playerStats.keystones?.bm) {
      if (state.life <= eff.lifeCost) {
        onToast?.('生命值不足以施放祭血技能！', 'error', 1500);
        return false;
      }
      state.life = Math.max(1, state.life - eff.lifeCost);
    } else {
      if (state.mana < eff.manaCost) {
        onToast?.('魔力不足！按 [2] 使用魔力药剂', 'error', 1500);
        return false;
      }
      state.mana = Math.max(0, state.mana - eff.manaCost);
    }

    // Set cooldown & brief cast animation lock
    slotCooldowns[slotIdx] = eff.cooldown;
    slotCooldownTotals[slotIdx] = Math.max(0.15, eff.cooldown);
    globalCastLock = Math.min(0.22, eff.castTime * 0.55);

    const dx = aimX - player.x;
    const dz = aimZ - player.z;
    const aimDist = Math.hypot(dx, dz) || 1;
    const dirX = dx / aimDist;
    const dirZ = dz / aimDist;
    const aimAngle = Math.atan2(dirZ, dirX);
    player.facing = aimAngle;
    player.triggerCastAnim(eff.tags?.includes('attack'), slot.key || 'Q', eff.castTime, eff.vfxStyle);

    if (eff.fanAngle && player.rig?.strafe) {
      pendingShot = { eff, playerStats, aimAngle };
      return true;
    }

    audio?.play(eff.sfxCast || 'cast.vesk.q', { volume: 0.72 });

    const rangeUnits = (eff.range || 10) * UNIT_SCALE;
    const radiusUnits = (eff.radius || 4.5) * UNIT_SCALE;
    const clampedTargetDist = Math.min(aimDist, rangeUnits);
    const targetX = player.x + dirX * clampedTargetDist;
    const targetZ = player.z + dirZ * clampedTargetDist;
    const targetY = walkability.getHeight(targetX, targetZ);

    switch (eff.behavior) {
      case 'slam': {
        const impactX = player.x + dirX * Math.min(aimDist, radiusUnits * 0.78);
        const impactZ = player.z + dirZ * Math.min(aimDist, radiusUnits * 0.78);
        const impactY = walkability.getHeight(impactX, impactZ);

        vfx.spawnFissure(player.x, player.y, player.z, dirX, dirZ, rangeUnits * 1.15, radiusUnits * 0.75, eff.color, 0.6);
        vfx.spawnShockwave(impactX, impactY, impactZ, radiusUnits * 1.15, eff.color, 0.42, 0.42);
        vfx.spawnHitBurst(impactX, impactY + 12, impactZ, eff.color, 12, 1.25);
        onCameraShake?.(0.32);

        let hitAny = false;
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          const dImpact = dist2D(m.x, m.z, impactX, impactZ);
          const dLine = pointToSegDist2D(m.x, m.z, player.x, player.z, player.x + dirX * rangeUnits * 1.1, player.z + dirZ * rangeUnits * 1.1);
          if (dImpact <= radiusUnits + m.radius || dLine <= radiusUnits * 0.52 + m.radius) {
            dealSkillHitToMonster(m, eff, playerStats, player.x, player.z, { knockback: 220 });
            hitAny = true;
          }
        }
        if (hitAny) audio?.play(eff.sfxHit || 'hit.vesk.q', { volume: 0.7 });
        break;
      }

      case 'whirlwind': {
        vfx.spawnWhirlwind(() => ({ x: player.x, y: player.y, z: player.z }), radiusUnits * 1.05, eff.color, 0.42);
        let hitAny = false;
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          if (dist2D(m.x, m.z, player.x, player.z) <= radiusUnits + m.radius) {
            dealSkillHitToMonster(m, eff, playerStats, player.x, player.z, { knockback: 110 });
            vfx.spawnHitBurst(m.x, m.y + 24, m.z, eff.color, 5, 0.8);
            hitAny = true;
          }
        }
        if (hitAny) {
          audio?.play(eff.sfxHit || 'attack.vesk.hit', { volume: 0.65 });
          onCameraShake?.(0.14);
        }
        break;
      }

      case 'leap': {
        const safeLand = walkability.findNearestWalkable(targetX, targetZ, 20);
        activeLeap = {
          startX: player.x,
          startZ: player.z,
          endX: safeLand.x,
          endZ: safeLand.z,
          elapsed: 0,
          duration: 0.36,
          eff,
          playerStats,
          radiusUnits,
        };
        vfx.spawnShockwave(player.x, player.y, player.z, 75, eff.color, 0.3, 0.25);
        break;
      }

      case 'warcry': {
        vfx.spawnShockwave(player.x, player.y, player.z, radiusUnits * 1.15, eff.color, 0.48, 0.42);
        vfx.spawnShockwave(player.x, player.y, player.z, radiusUnits * 0.7, 0xffd27d, 0.32, 0.35);
        onCameraShake?.(0.35);
        onAddBuff?.({
          id: 'war_cry',
          kind: 'war_cry',
          name: '战争怒吼',
          icon: '🔥',
          color: '#ef4444',
          remaining: eff.buffDuration || 8.0,
          duration: eff.buffDuration || 8.0,
        });
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          if (dist2D(m.x, m.z, player.x, player.z) <= radiusUnits + m.radius) {
            dealSkillHitToMonster(m, eff, playerStats, player.x, player.z, { knockback: 320 });
          }
        }
        break;
      }

      case 'projectile':
      case 'dot_bolt': {
        fireProjectiles(player, eff, playerStats, aimAngle);
        break;
      }

      case 'nova': {
        const isSelfCentered = eff.id === 'frost_nova';
        const cx = isSelfCentered ? player.x : targetX;
        const cz = isSelfCentered ? player.z : targetZ;
        const cy = isSelfCentered ? player.y : targetY;

        vfx.spawnShockwave(cx, cy, cz, radiusUnits * 1.05, eff.color, 0.45, 0.42);
        vfx.spawnHitBurst(cx, cy + 16, cz, eff.color, 14, 1.25);
        onCameraShake?.(0.24);

        let hitAny = false;
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          if (dist2D(m.x, m.z, cx, cz) <= radiusUnits + m.radius) {
            dealSkillHitToMonster(m, eff, playerStats, cx, cz, { knockback: isSelfCentered ? 140 : 0 });
            hitAny = true;
          }
        }
        if (hitAny) audio?.play(eff.sfxHit || 'hit.sola.w', { volume: 0.7 });
        break;
      }

      case 'chain_lightning': {
        // Find primary target near aim cursor or in front of player
        let first = null;
        let bestScore = Infinity;
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          const dFromPlayer = dist2D(player.x, player.z, m.x, m.z);
          if (dFromPlayer > rangeUnits + 80) continue;
          const dFromAim = dist2D(targetX, targetZ, m.x, m.z);
          const score = dFromAim + dFromPlayer * 0.25;
          if (score < bestScore) {
            bestScore = score;
            first = m;
          }
        }

        const boltPoints = [{ x: player.x, y: player.y, z: player.z }];
        if (!first) {
          boltPoints.push({ x: targetX, y: targetY, z: targetZ });
          vfx.spawnLightningChain(boltPoints, eff.color, 0.28);
        } else {
          const visited = new Set();
          let curr = first;
          const maxHits = 1 + (eff.chain || 3);
          for (let bounce = 0; bounce < maxHits && curr; bounce++) {
            visited.add(curr.id);
            boltPoints.push({ x: curr.x, y: curr.y, z: curr.z });
            dealSkillHitToMonster(curr, eff, playerStats, player.x, player.z, { dmgScale: Math.pow(0.92, bounce) });
            vfx.spawnHitBurst(curr.x, curr.y + 24, curr.z, eff.color, 6, 0.85);

            // Next chain hop
            let next = null;
            let bestD = radiusUnits * 1.15;
            for (const cand of enemyManager.monsters) {
              if (cand.dead || visited.has(cand.id)) continue;
              const d = dist2D(curr.x, curr.z, cand.x, cand.z);
              if (d < bestD) {
                bestD = d;
                next = cand;
              }
            }
            curr = next;
          }
          vfx.spawnLightningChain(boltPoints, eff.color, 0.32);
          audio?.play(eff.sfxHit || 'hit.sola.e', { volume: 0.72 });
          onCameraShake?.(0.2);
        }
        break;
      }

      case 'meteor': {
        const count = Math.max(1, eff.projectileCount || 1);
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count;
          const off = i === 0 ? 0 : 95;
          const mx = targetX + Math.cos(ang) * off;
          const mz = targetZ + Math.sin(ang) * off;
          const my = walkability.getHeight(mx, mz);
          vfx.spawnMeteor(mx, my, mz, radiusUnits, eff.color, 0.56 + i * 0.1, () => {
            audio?.play(eff.sfxHit || 'hit.sola.r', { volume: 0.9 });
            onCameraShake?.(0.55);
            for (const m of enemyManager.monsters) {
              if (m.dead) continue;
              if (dist2D(m.x, m.z, mx, mz) <= radiusUnits + m.radius) {
                dealSkillHitToMonster(m, eff, playerStats, mx, mz, { knockback: 240 });
              }
            }
          });
        }
        break;
      }

      case 'arrow_rain': {
        vfx.spawnArrowRain(targetX, targetY, targetZ, radiusUnits, eff.color, 0.82);
        for (let w = 0; w < 3; w++) {
          delayedWaves.push({
            delay: 0.18 + w * 0.22,
            x: targetX,
            y: targetY,
            z: targetZ,
            radius: radiusUnits,
            eff,
            playerStats,
            dmgScale: 0.42,
          });
        }
        break;
      }

      case 'summon': {
        spawnMinionConstruct(player, eff, playerStats);
        audio?.play(eff.sfxHit || 'fire.nix.e', { volume: 0.65 });
        break;
      }

      case 'dash_slash': {
        const startX = player.x;
        const startZ = player.z;
        const dashDist = Math.min(aimDist, rangeUnits);
        const dest = walkability.clampWalkable(player.x + dirX * dashDist, player.z + dirZ * dashDist, player.x, player.z, 18);
        player.x = dest.x;
        player.z = dest.z;
        player.y = walkability.getHeight(player.x, player.z);

        vfx.spawnSlashArc(startX, player.y, startZ, aimAngle, radiusUnits, eff.color, 0.28);
        vfx.spawnSlashArc(player.x, player.y, player.z, aimAngle, radiusUnits * 1.15, eff.color, 0.32);
        vfx.spawnShockwave(player.x, player.y, player.z, radiusUnits * 0.85, eff.color, 0.35, 0.35);
        onCameraShake?.(0.28);

        let hitAny = false;
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          const dSeg = pointToSegDist2D(m.x, m.z, startX, startZ, player.x, player.z);
          if (dSeg <= radiusUnits + m.radius) {
            // Detonate existing Chaos DoT on Soul Rend for extra burst!
            const dotBonus = eff.id === 'soul_rend' && m.chaosDotTimer > 0 ? 1.45 : 1.0;
            dealSkillHitToMonster(m, eff, playerStats, startX, startZ, { knockback: 160, dmgScale: dotBonus });
            vfx.spawnHitBurst(m.x, m.y + 24, m.z, eff.color, 8, 1.0);
            hitAny = true;
          }
        }
        if (hitAny) audio?.play(eff.sfxHit || 'hit.nix.r', { volume: 0.78 });
        break;
      }

      default: {
        vfx.spawnShockwave(targetX, targetY, targetZ, radiusUnits, eff.color, 0.4, 0.35);
        break;
      }
    }

    return true;
  }

  function update(dt, t, player) {
    if (globalCastLock > 0) globalCastLock = Math.max(0, globalCastLock - dt);
    for (let i = 0; i < slotCooldowns.length; i++) {
      if (slotCooldowns[i] > 0) slotCooldowns[i] = Math.max(0, slotCooldowns[i] - dt);
    }

    // Active Leap Slam trajectory
    if (activeLeap) {
      activeLeap.elapsed += dt;
      const frac = Math.min(1, activeLeap.elapsed / activeLeap.duration);
      player.x = activeLeap.startX + (activeLeap.endX - activeLeap.startX) * frac;
      player.z = activeLeap.startZ + (activeLeap.endZ - activeLeap.startZ) * frac;
      const groundY = walkability.getHeight(player.x, player.z);
      player.y = groundY + Math.sin(frac * Math.PI) * 115;

      if (frac >= 1) {
        const { eff, playerStats, radiusUnits } = activeLeap;
        player.y = groundY;
        vfx.spawnShockwave(player.x, groundY, player.z, radiusUnits * 1.15, eff.color, 0.48, 0.45);
        vfx.spawnHitBurst(player.x, groundY + 14, player.z, eff.color, 16, 1.4);
        audio?.play(eff.sfxHit || 'land.heavy', { volume: 0.85 });
        onCameraShake?.(0.5);

        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          if (dist2D(m.x, m.z, player.x, player.z) <= radiusUnits + m.radius) {
            dealSkillHitToMonster(m, eff, playerStats, player.x, player.z, { knockback: 280 });
          }
        }
        activeLeap = null;
      }
    }

    // Delayed AoE waves (Rain of Arrows)
    for (let i = delayedWaves.length - 1; i >= 0; i--) {
      const w = delayedWaves[i];
      w.delay -= dt;
      if (w.delay <= 0) {
        let hitAny = false;
        for (const m of enemyManager.monsters) {
          if (m.dead) continue;
          if (dist2D(m.x, m.z, w.x, w.z) <= w.radius + m.radius) {
            dealSkillHitToMonster(m, w.eff, w.playerStats, w.x, w.z, { dmgScale: w.dmgScale });
            hitAny = true;
          }
        }
        if (hitAny) audio?.play(w.eff.sfxHit || 'hit.kiri.r', { volume: 0.55 });
        delayedWaves.splice(i, 1);
      }
    }

    // Release on the same frame the drawn arrow leaves the rig, even while strafing.
    if (player.dead) pendingShot = null;
    if (pendingShot && (player.rolling ||
        1 - player.attackTimer / player.attackTotal >= releasePhase(pendingShot.eff.vfxStyle))) {
      const { eff, playerStats, aimAngle } = pendingShot;
      pendingShot = null;
      audio?.play(eff.sfxCast, { volume: 0.72 });
      fireProjectiles(player, eff, playerStats, aimAngle);
    }

    // Player Projectiles (GMP, Fork, Chain, Pierce, AoE Splash!)
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      const stepX = p.vx * dt;
      const stepZ = p.vz * dt;
      p.x += stepX;
      p.z += stepZ;
      p.traveled += Math.hypot(stepX, stepZ);
      p.y = walkability.getHeight(p.x, p.z) + 34;
      p.visual.group.position.set(p.x, p.y, p.z);
      p.visual.update?.(p.traveled);

      let removeProj = false;

      // Check monster collision
      let hitMonster = null;
      for (const m of enemyManager.monsters) {
        if (m.dead || p.hitSet.has(m.id)) continue;
        if (dist2D(p.x, p.z, m.x, m.z) <= m.radius + 26) {
          hitMonster = m;
          break;
        }
      }

      if (hitMonster) {
        p.hitSet.add(hitMonster.id);
        dealSkillHitToMonster(hitMonster, p.eff, p.playerStats, p.x, p.z, { knockback: 65, dmgScale: p.dmgScale });
        if (p.eff.fanAngle) vfx.spawnFrostImpact(p.x, p.y, p.z, p.eff.color);
        else vfx.spawnHitBurst(p.x, p.y, p.z, p.eff.color, 7, 0.85);
        audio?.play(p.eff.sfxHit || 'hit.sola.q', { volume: 0.52 });

        // Splash AoE (Fireball, Rime Arc, Frost Shot)
        if (p.eff.tags?.includes('aoe') && (p.eff.radius || 0) >= 2.0) {
          const splashRad = p.eff.radius * UNIT_SCALE;
          if (!p.eff.fanAngle) {
            vfx.spawnShockwave(hitMonster.x, hitMonster.y, hitMonster.z, splashRad, p.eff.color, 0.36, 0.38);
          }
          if (p.eff.vfxStyle === 'crystal_arrow') {
            vfx.spawnShockwave(hitMonster.x, hitMonster.y, hitMonster.z, splashRad * 0.58, 0xe0f7ff, 0.24, 0.52);
          }
          for (const other of enemyManager.monsters) {
            if (other.dead || other === hitMonster) continue;
            if (dist2D(other.x, other.z, hitMonster.x, hitMonster.z) <= splashRad + other.radius) {
              dealSkillHitToMonster(other, p.eff, p.playerStats, hitMonster.x, hitMonster.z, { dmgScale: 0.72 * p.dmgScale });
            }
          }
        }

        // Priority: Pierce -> Fork -> Chain -> Destroy
        if (p.pierceLeft > 0) {
          p.pierceLeft--;
        } else if (p.forkLeft > 0) {
          const baseAng = Math.atan2(p.vz, p.vx);
          for (const offset of [-0.55, 0.55]) {
            spawnPlayerProjectile({
              x: p.x,
              y: p.y - 34,
              z: p.z,
              angle: baseAng + offset,
              eff: p.eff,
              playerStats: p.playerStats,
              hitSet: p.hitSet,
              forkLeft: p.forkLeft - 1,
              chainLeft: p.chainLeft,
              pierceLeft: 0,
              dmgScale: p.dmgScale * 0.85,
            });
          }
          removeProj = true;
        } else if (p.chainLeft > 0) {
          let nextTarget = null;
          let bestD = 360;
          for (const cand of enemyManager.monsters) {
            if (cand.dead || p.hitSet.has(cand.id)) continue;
            const d = dist2D(p.x, p.z, cand.x, cand.z);
            if (d < bestD) {
              bestD = d;
              nextTarget = cand;
            }
          }
          if (nextTarget) {
            const na = Math.atan2(nextTarget.z - p.z, nextTarget.x - p.x);
            p.vx = Math.cos(na) * p.speed;
            p.vz = Math.sin(na) * p.speed;
            p.visual.group.rotation.y = Math.atan2(Math.cos(na), Math.sin(na));
            p.chainLeft--;
            p.traveled = Math.max(0, p.traveled - 200);
          } else {
            removeProj = true;
          }
        } else {
          removeProj = true;
        }
      } else if (p.traveled >= p.maxDist || !walkability.isWalkable(p.x, p.z, 6)) {
        removeProj = true;
      }

      if (removeProj) {
        p.visual.destroy();
        projectiles.splice(i, 1);
      }
    }

    // Update Summoned Constructs (allied minions)
    for (let i = minions.length - 1; i >= 0; i--) {
      const mn = minions[i];
      mn.life -= dt;
      if (mn.dead || mn.life <= 0) {
        vfx.spawnHitBurst(mn.x, mn.y + 24, mn.z, 0xe879f9, 8, 0.9);
        scene.remove(mn.rig.root);
        mn.rig.dispose?.();
        minions.splice(i, 1);
        continue;
      }

      // Find nearest living monster
      let target = null;
      let bestD = 480;
      for (const m of enemyManager.monsters) {
        if (m.dead) continue;
        const d = dist2D(mn.x, mn.z, m.x, m.z);
        if (d < bestD) {
          bestD = d;
          target = m;
        }
      }

      let moving = false;
      if (target) {
        const dx = target.x - mn.x;
        const dz = target.z - mn.z;
        const d = Math.hypot(dx, dz) || 1;
        mn.facing = Math.atan2(dz, dx);
        if (d > 210) {
          const next = walkability.clampWalkable(mn.x + (dx / d) * 140 * dt, mn.z + (dz / d) * 140 * dt, mn.x, mn.z, 14);
          mn.x = next.x;
          mn.z = next.z;
          mn.y = walkability.getHeight(mn.x, mn.z);
          moving = true;
        } else {
          mn.attackTimer -= dt;
          if (mn.attackTimer <= 0) {
            mn.attackTimer = 1.05;
            vfx.spawnLightningChain([{ x: mn.x, y: mn.y, z: mn.z }, { x: target.x, y: target.y, z: target.z }], 0xe879f9, 0.2);
            dealSkillHitToMonster(target, mn.eff, mn.playerStats, mn.x, mn.z, { dmgScale: 0.78 });
          }
        }
      } else {
        // Orbit near player
        const slotAngle = t * 0.9 + (i * Math.PI * 2) / Math.max(1, minions.length);
        const goalX = player.x + Math.cos(slotAngle) * 105;
        const goalZ = player.z + Math.sin(slotAngle) * 105;
        const dx = goalX - mn.x;
        const dz = goalZ - mn.z;
        const d = Math.hypot(dx, dz);
        if (d > 25) {
          const spd = Math.min(240, 110 + d * 1.1);
          const next = walkability.clampWalkable(mn.x + (dx / d) * spd * dt, mn.z + (dz / d) * spd * dt, mn.x, mn.z, 14);
          mn.x = next.x;
          mn.z = next.z;
          mn.y = walkability.getHeight(mn.x, mn.z);
          mn.facing = Math.atan2(dz, dx);
          moving = true;
        }
      }

      mn.rig.root.position.set(mn.x, mn.y, mn.z);
      mn.rig.update(dt, { moving, speed: 1, facing: mn.facing });
    }
  }

  return {
    tryCastSlot,
    update,
    clear,
    minions,
    getSlotCooldowns() {
      return { remaining: slotCooldowns, total: slotCooldownTotals };
    },
    isLeaping() {
      return !!activeLeap;
    },
  };
}
