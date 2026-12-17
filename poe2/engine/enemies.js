// PoE 2 ARPG Enemy, Pack, Rare Archnemesis, Corrupted Shrine & Boss AI Manager

import {
  MONSTER_BY_ID,
  RARE_MOD_BY_ID,
  rollRareMonsterName,
  rollRareModifiers,
  computeMonsterStats,
} from '../data/monsters.js';

export const UNIT_SCALE = 26;

const PACK_TEMPLATES = [
  ['legion_melee', 'legion_melee', 'legion_melee', 'legion_caster', 'legion_caster'],
  ['legion_melee', 'legion_melee', 'legion_guardian', 'legion_caster', 'legion_siege'],
  ['wild_fox', 'wild_fox', 'wild_fox', 'wild_fox'],
  ['wild_shell', 'legion_melee', 'legion_melee', 'legion_caster'],
  ['legion_guardian', 'legion_guardian', 'legion_caster', 'legion_caster', 'legion_siege'],
  ['wild_fox', 'wild_fox', 'wild_shell', 'legion_caster'],
];

const SHRINE_BUFFS = [
  { name: '星穹狂怒祭坛', icon: '⚡', color: '#facc15', stats: { attackSpeedPct: 35, castSpeedPct: 35, moveSpeedPct: 25 }, moreDamageMult: 1.25 },
  { name: '苍炎烈狱祭坛', icon: '🔥', color: '#f97316', stats: { increasedFireDamage: 60, critChance: 20, critMulti: 50 }, moreDamageMult: 1.2 },
  { name: '金刚星盾祭坛', icon: '🛡️', color: '#38bdf8', stats: { armour: 400, maxEs: 180, lifeRegen: 25 }, moreDamageMult: 1.15 },
];

let nextEnemyId = 1;
let nextShrineId = 1;

function dist2D(ax, az, bx, bz) {
  return Math.hypot(bx - ax, bz - az);
}

export function createEnemyManager({ scene, bridge, walkability, vfx, audio, onDamagePlayer, onMonsterKilled, onFloatingText, onCameraShake, onToast, onShrineBuff }) {
  const monsters = [];
  const shrines = [];
  const enemyProjectiles = [];
  let activeWaystone = null;
  let activeMapId = 'index';
  let mapBounds = { minX: 120, maxX: 3720, minZ: 120, maxZ: 3720 };
  let initialRareCount = 0;
  let initialBossCount = 0;
  let portalVisual = null;
  let portalPos = null;
  let mapCleared = false;
  let escalationStage = 1;
  let killsSinceEscalation = 0;
  const ESCALATION_KILL_STEP = 10;
  let continuousSpawnTimer = 2.0;
  let lastPlayerX = 1920;
  let lastPlayerZ = 1920;

  function clearAll() {
    for (const m of monsters) {
      if (m.rig) {
        scene.remove(m.rig.root);
        m.rig.dispose?.();
      }
    }
    monsters.length = 0;

    for (const s of shrines) {
      if (s.rig) {
        scene.remove(s.rig.root);
        s.rig.dispose?.();
      }
      if (s.aura) scene.remove(s.aura);
    }
    shrines.length = 0;

    for (const p of enemyProjectiles) {
      p.visual?.destroy();
    }
    enemyProjectiles.length = 0;

    if (portalVisual) {
      portalVisual.destroy();
      portalVisual = null;
    }
    portalPos = null;
    mapCleared = false;
  }

  function spawnMonster({ archetypeId, x, z, rarity = 'normal', rareModIds = [], waystone = activeWaystone, packId = 0 }) {
    const safe = walkability.findNearestWalkable(x, z, 20);
    const sx = safe.x;
    const sz = safe.z;
    const sy = walkability.getHeight(sx, sz);

    const arch = MONSTER_BY_ID[archetypeId] || MONSTER_BY_ID.legion_melee;
    const escBonus = Math.max(0, escalationStage - 1);
    const mLevel = (waystone?.monsterLevel || 1) + escBonus;
    const stats = computeMonsterStats(archetypeId, mLevel, rarity, rareModIds, waystone);
    if (escBonus > 0) {
      stats.maxLife = Math.round(stats.maxLife * (1 + escBonus * 0.14));
      stats.damage = Math.round(stats.damage * (1 + escBonus * 0.09));
      stats.xpValue = Math.round(stats.xpValue * (1 + escBonus * 0.15));
    }

    let pilotId = null;
    let displayName = stats.name;
    let subtitle = arch.bossTitle || '';

    if (archetypeId === 'rogue_exile') {
      const idx = Math.floor(Math.random() * arch.pilotPool.length);
      pilotId = arch.pilotPool[idx];
      displayName = arch.exileNames[idx] || stats.name;
    } else if (rarity === 'rare') {
      displayName = `${rollRareMonsterName()} (${stats.name})`;
    } else if (rarity === 'magic') {
      displayName = `魔化·${stats.name}`;
    }

    const rig = bridge.createMonsterRig(archetypeId, {
      scale: stats.scale,
      team: 'ember',
      pilotId,
    });
    rig.root.position.set(sx, sy, sz);
    scene.add(rig.root);

    // Visual distinction by rarity (tint only, no ground aura rings)
    let aura = null;
    let siphonRing = null;
    if (stats.isBoss) {
      rig.setTint(0xff6b4a, 0x991b1b, 0.35);
    } else if (rarity === 'rare') {
      rig.setTint(0xfacc15, 0x854d0e, 0.28);
    } else if (rarity === 'magic') {
      rig.setTint(0x7aa2ff, 0x2244aa, 0.35);
    }

    const monster = {
      id: `mob_${nextEnemyId++}`,
      packId,
      archetypeId,
      arch,
      name: displayName,
      subtitle,
      rarity: stats.isBoss ? 'unique' : rarity,
      isBoss: stats.isBoss,
      level: stats.level,
      x: sx,
      y: sy,
      z: sz,
      spawnX: sx,
      spawnZ: sz,
      facing: Math.random() * Math.PI * 2,
      hp: stats.maxLife,
      maxHp: stats.maxLife,
      damage: stats.damage,
      armour: stats.armour,
      moveSpeed: stats.moveSpeed * UNIT_SCALE * 1.25,
      attackRange: stats.attackRange * UNIT_SCALE * 1.08,
      attackCooldown: Math.max(0.45, stats.attackCooldown * 0.68),
      aggroRange: stats.aggroRange * UNIT_SCALE * 1.75,
      radius: stats.radius * UNIT_SCALE,
      xpValue: stats.xpValue,
      damageType: stats.damageType,
      extraProjectiles: stats.extraProjectiles || 0,
      mods: stats.mods,
      modIds: new Set(rareModIds),

      // PoE 2 Heavy Stun / Stagger bar
      stagger: 0,
      maxStagger: stats.stunThreshold,
      staggered: false,
      staggerTimer: 0,

      // Combat timers & status effects
      attackTimer: 0.12,
      attackAnimTimer: 0,
      hurtTimer: 0,
      hitFlashTimer: 0,
      aggroed: false,
      dead: false,
      deathTime: 0,
      removed: false,

      // Status ailments
      igniteDps: 0,
      igniteTimer: 0,
      chillTimer: 0,
      shockTimer: 0,
      chaosDotDps: 0,
      chaosDotTimer: 0,
      spreadOnDeath: false,
      dotTickAccum: 0,

      // Rare mod periodic timers
      frostPulseTimer: 2.5 + Math.random() * 2.5,
      stormHeraldTimer: 2.0 + Math.random() * 2.0,
      siphonTickTimer: 0,

      // Boss skill state
      bossSkillCooldowns: {},
      bossAction: null,

      // Knockback velocity
      kbVx: 0,
      kbVz: 0,

      rig,
      aura,
      siphonRing,
    };

    if (arch.bossSkills) {
      for (const sk of arch.bossSkills) {
        monster.bossSkillCooldowns[sk.id] = sk.cooldown * (0.45 + Math.random() * 0.4);
      }
    }

    monsters.push(monster);
    return monster;
  }

  function spawnPack(centerX, centerZ, waystone, forcedRarity = null, packId = 0) {
    const tpl = PACK_TEMPLATES[Math.floor(Math.random() * PACK_TEMPLATES.length)];
    const escMult = Math.max(0, escalationStage - 1) * 0.18;
    const packMult = 1 + (waystone?.packSizePct || 0) / 100 + escMult;
    const count = Math.max(3, Math.min(14, Math.round(tpl.length * Math.min(2.6, packMult))));

    const roll = Math.random();
    const packType = forcedRarity || (roll < 0.24 ? 'rare' : roll < 0.56 ? 'magic' : 'normal');
    const sharedMagicMod = packType === 'magic' ? rollRareModifiers(1) : [];

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const rad = i === 0 ? 0 : 45 + Math.random() * 85;
      const mx = centerX + Math.cos(ang) * rad;
      const mz = centerZ + Math.sin(ang) * rad;
      const archId = tpl[i % tpl.length];

      if (packType === 'rare' && i === 0) {
        const modCount = waystone && waystone.tier >= 5 ? 3 : 2;
        spawnMonster({
          archetypeId: archId === 'legion_melee' ? 'legion_guardian' : archId,
          x: mx,
          z: mz,
          rarity: 'rare',
          rareModIds: rollRareModifiers(modCount),
          waystone,
          packId,
        });
      } else if (packType === 'magic') {
        spawnMonster({
          archetypeId: archId,
          x: mx,
          z: mz,
          rarity: 'magic',
          rareModIds: sharedMagicMod,
          waystone,
          packId,
        });
      } else {
        spawnMonster({
          archetypeId: archId,
          x: mx,
          z: mz,
          rarity: 'normal',
          rareModIds: [],
          waystone,
          packId,
        });
      }
    }
  }

  function spawnShrine(x, z, kind = 'emberPylon') {
    const safe = walkability.findNearestWalkable(x, z, 28);
    const sy = walkability.getHeight(safe.x, safe.z);
    const rig = bridge.createShrineRig(kind, { scale: 0.78 });
    rig.root.position.set(safe.x, sy, safe.z);
    rig.setTint(0xa855f7);
    scene.add(rig.root);

    const aura = null;

    shrines.push({
      id: `shrine_${nextShrineId++}`,
      name: '腐化星穹祭坛',
      x: safe.x,
      y: sy,
      z: safe.z,
      kind,
      active: false,
      completed: false,
      wave: 0,
      waveTimer: 0,
      rig,
      aura,
    });
  }

  /**
   * Populates the 3840x3840 map for a Waystone instance.
   * Supports 'index' (classic lanes) and 'index2' (redesigned ring-ambush + 3 bosses + 5 shrines).
   */
  function populateMap(waystone, arenaData, mapId = 'index', mapExtra = null) {
    clearAll();
    activeWaystone = waystone;
    activeMapId = mapId || 'index';
    const isIndex2 = activeMapId === 'index2';
    mapBounds = (isIndex2 && mapExtra?.bounds)
      ? mapExtra.bounds
      : { minX: 120, maxX: 3720, minZ: 120, maxZ: 3720 };
    escalationStage = 1;
    killsSinceEscalation = 0;
    continuousSpawnTimer = isIndex2 ? 1.2 : 2.5;
    let packSeq = 1;

    // 1. Spawn points: classic 3-lane ('index') vs dense 55+ node & road packs across Ashwake ('index2')
    let packZones;
    if (isIndex2 && mapExtra?.worldNodes) {
      const wn = mapExtra.worldNodes;
      const rareKeys = new Set(['watch', 'ridge', 'shrine', 'hall', 'plaza', 'burn', 'pits', 'tomb', 'bluff']);
      const magicKeys = new Set(['camp', 'quarry', 'scar', 'arch', 'cross', 'ash', 'market', 'ditch', 'camp2', 'fork2', 'tower', 'cut', 'stairs']);
      const skipKeys = new Set(['landing', 'keep']); // Keep landing safe at start; keep has main Boss

      packZones = [];
      for (const [key, node] of Object.entries(wn)) {
        if (skipKeys.has(key)) continue;
        const force = key.startsWith('vault') || rareKeys.has(key)
          ? 'rare'
          : magicKeys.has(key)
            ? 'magic'
            : 'normal';
        packZones.push({ pos: [node.x, node.z], force });
      }

      // Extra mid-road & bridge packs so the huge 5616x3600 map has dense non-stop combat everywhere
      const extraPairs = [
        ['drift', 'camp', 'normal'],
        ['drift', 'steps', 'normal'],
        ['oldWell', 'fork', 'magic'],
        ['fork', 'watch', 'magic'],
        ['watch', 'glen', 'rare'],
        ['ridge', 'shrine', 'magic'],
        ['camp', 'arch', 'normal'],
        ['camp', 'cross', 'normal'],
        ['cross', 'market', 'magic'],
        ['plaza', 'hall', 'rare'],
        ['plaza', 'yard', 'magic'],
        ['ditch', 'fork2', 'magic'],
        ['tomb', 'burn', 'rare'],
        ['camp2', 'tower', 'magic'],
        ['pits', 'stairs', 'rare'],
        ['cut', 'keep', 'rare'],
      ];
      for (const [a, b, force] of extraPairs) {
        if (wn[a] && wn[b]) {
          packZones.push({
            pos: [(wn[a].x + wn[b].x) * 0.5, (wn[a].z + wn[b].z) * 0.5],
            force,
          });
        }
      }
    } else {
      packZones = [
      // Mid lane & Tide approach
      { pos: [820, 3020], force: 'normal' },
      { pos: [930, 2910], force: 'normal' },
      { pos: [1080, 2760], force: 'magic' },
      { pos: [1220, 2620], force: 'magic' },
      { pos: [1390, 2440], force: 'normal' },
      { pos: [1540, 2260], force: 'rare' },
      { pos: [1730, 2090], force: 'magic' },
      { pos: [1920, 1920], force: 'rare' }, // central river crossroads
      { pos: [2120, 1720], force: 'magic' },
      { pos: [2320, 1520], force: 'magic' },
      { pos: [2510, 1320], force: 'normal' },
      { pos: [2690, 1120], force: 'rare' },
      { pos: [2840, 960], force: 'magic' },
      { pos: [2980, 820], force: 'magic' },
      { pos: [3160, 660], force: 'rare' },

      // Top lane route
      { pos: [410, 2750], force: 'normal' },
      { pos: [410, 2500], force: 'normal' },
      { pos: [390, 2180], force: 'magic' },
      { pos: [380, 1850], force: 'magic' },
      { pos: [390, 1500], force: 'normal' },
      { pos: [410, 1180], force: 'rare' },
      { pos: [450, 840], force: 'magic' },
      { pos: [620, 560], force: 'normal' },
      { pos: [940, 400], force: 'normal' },
      { pos: [1280, 380], force: 'magic' },
      { pos: [1660, 380], force: 'normal' },
      { pos: [2040, 380], force: 'rare' },
      { pos: [2380, 385], force: 'magic' },
      { pos: [2720, 390], force: 'normal' },
      { pos: [3020, 390], force: 'rare' },

      // Bot lane route
      { pos: [960, 3480], force: 'normal' },
      { pos: [1280, 3480], force: 'normal' },
      { pos: [1620, 3480], force: 'magic' },
      { pos: [1980, 3480], force: 'magic' },
      { pos: [2340, 3475], force: 'normal' },
      { pos: [2680, 3470], force: 'rare' },
      { pos: [3020, 3430], force: 'magic' },
      { pos: [3320, 3260], force: 'normal' },
      { pos: [3450, 2900], force: 'normal' },
      { pos: [3470, 2540], force: 'magic' },
      { pos: [3470, 2140], force: 'normal' },
      { pos: [3470, 1740], force: 'rare' },
      { pos: [3470, 1340], force: 'magic' },
      { pos: [3460, 960], force: 'rare' },

      // River & Jungle crossroads
      { pos: [1080, 1480], force: 'magic' },
      { pos: [1480, 1080], force: 'rare' },
      { pos: [2360, 2760], force: 'magic' },
      { pos: [2760, 2360], force: 'rare' },
    ];
    }

    // Add all dens from arenaData
    if (arenaData?.dens) {
      for (const den of arenaData.dens) {
        packZones.push({ pos: den.pos, force: null });
      }
    }

    // Ensure at least waystone.rareCount rare elites
    let raresPlaced = packZones.filter((z) => z.force === 'rare').length;
    const targetRares = Math.max(4, waystone?.rareCount || 5);
    for (const z of packZones) {
      if (raresPlaced >= targetRares) break;
      if (!z.force) {
        z.force = 'rare';
        raresPlaced++;
      }
    }

    for (const zone of packZones) {
      spawnPack(zone.pos[0], zone.pos[1], waystone, zone.force, packSeq++);
    }

    // 2. Spawn Map Bosses!
    const primaryBossType = waystone?.biome?.bossArchetype || 'wild_crown';
    const wn = mapExtra?.worldNodes;
    const pitEmber = (isIndex2 && wn?.keep) ? [wn.keep.x, wn.keep.z] : (arenaData?.pits?.find((p) => p.id === 'pit_ember')?.pos || [1673.7, 1148.1]);
    const pitTide = (isIndex2 && wn?.plaza) ? [wn.plaza.x, wn.plaza.z] : (arenaData?.pits?.find((p) => p.id === 'pit_tide')?.pos || [2166.3, 2691.9]);

    spawnMonster({
      archetypeId: primaryBossType,
      x: pitEmber[0],
      z: pitEmber[1],
      rarity: 'unique',
      rareModIds: waystone && waystone.tier >= 4 ? rollRareModifiers(1) : [],
      waystone,
      packId: 900,
    });

    if (isIndex2 || (waystone?.bossCount || 1) >= 2) {
      spawnMonster({
        archetypeId: primaryBossType === 'wild_crown' ? 'rogue_exile' : 'wild_crown',
        x: pitTide[0],
        z: pitTide[1],
        rarity: 'unique',
        rareModIds: rollRareModifiers(1),
        waystone,
        packId: 901,
      });
    } else {
      // Put a juicy Rare guardian pack in pit_tide so exploring the pit feels rewarding
      spawnPack(pitTide[0], pitTide[1], waystone, 'rare', 902);
    }

    if (isIndex2) {
      const boss3Pos = wn?.watch ? [wn.watch.x, wn.watch.z] : [2560, 1320];
      spawnMonster({
        archetypeId: 'wild_crown',
        x: boss3Pos[0],
        z: boss3Pos[1],
        rarity: 'unique',
        rareModIds: rollRareModifiers(2),
        waystone,
        packId: 903,
      });
    }

    // 3. Spawn Corrupted Shrines (Arcana Pylons/Relays)
    const shrineSpots = (isIndex2 && wn) ? [
      [wn.drift.x, wn.drift.z, 'emberCore'],
      [wn.oldWell.x, wn.oldWell.z, 'emberRelay'],
      [wn.shrine.x, wn.shrine.z, 'tideRelay'],
      [wn.camp2.x, wn.camp2.z, 'emberPylon'],
      [wn.pits.x, wn.pits.z, 'tidePylon'],
    ] : [
      [1420, 2296, 'emberRelay'],
      [2419, 1544, 'emberPylon'],
      [769, 1254, 'tideRelay'],
      [3070, 2585, 'emberPylon'],
      [1742, 3157, 'tidePylon'],
    ];
    const shrineCount = isIndex2 ? shrineSpots.length : Math.min(shrineSpots.length, Math.max(2, waystone?.shrineCount || 2));
    for (let i = 0; i < shrineCount; i++) {
      const [sx, sz, kind] = shrineSpots[i];
      spawnShrine(sx, sz, kind);
    }

    initialRareCount = monsters.filter((m) => m.rarity === 'rare').length;
    initialBossCount = monsters.filter((m) => m.isBoss).length;

    return {
      totalMonsters: monsters.length,
      rareCount: initialRareCount,
      bossCount: initialBossCount,
      shrineCount: shrines.length,
    };
  }

  function spawnEnemyProjectile(fromMonster, dirX, dirZ, speed, damage, color, damageType) {
    const vis = vfx.createProjectileVisual(color || '#c084fc', 'orb', 0.9);
    vis.group.position.set(fromMonster.x, fromMonster.y + 34, fromMonster.z);
    enemyProjectiles.push({
      x: fromMonster.x,
      y: fromMonster.y + 34,
      z: fromMonster.z,
      vx: dirX * speed,
      vz: dirZ * speed,
      damage,
      damageType: damageType || fromMonster.damageType,
      color: color || '#c084fc',
      life: 2.6,
      source: fromMonster,
      visual: vis,
    });
  }

  function fireEnemySpread(m, dirX, dirZ, count, speed, damage, color) {
    const baseAngle = Math.atan2(dirZ, dirX);
    const spreadStep = count > 1 ? 0.24 : 0;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spreadStep;
      const a = baseAngle + offset;
      spawnEnemyProjectile(m, Math.cos(a), Math.sin(a), speed, damage, color, m.damageType);
    }
  }

  function applyDamageToMonster(m, amount, opts = {}) {
    if (!m || m.dead) return { dealt: 0, killed: false };

    let dmg = amount;
    // Armour mitigation for physical hits
    if (opts.damageType === 'physical' && m.armour > 0) {
      const red = m.armour / (m.armour + dmg * 4.5 + 30);
      dmg *= 1 - Math.min(0.55, red);
    }
    // Shocked enemies take +25% damage
    if (m.shockTimer > 0) dmg *= 1.25;
    // Staggered (Heavy Stunned) enemies take +50% damage!
    if (m.staggered) dmg *= 1.5;

    const dealt = Math.max(1, Math.round(dmg));
    m.hp -= dealt;
    m.hurtTimer = 0.22;
    m.hitFlashTimer = 0.11;
    m.aggroed = true;

    // Alert nearby packmates on hit
    for (const other of monsters) {
      if (!other.dead && other.packId === m.packId && other.packId !== 0) {
        other.aggroed = true;
      }
    }

    // Apply PoE 2 Heavy Stun / Stagger buildup
    const stunPower = opts.stunPower || 0;
    if (stunPower > 0 && !m.staggered) {
      m.stagger += dealt * 0.65 * stunPower;
      if (m.stagger >= m.maxStagger) {
        m.stagger = m.maxStagger;
        m.staggered = true;
        m.staggerTimer = 3.0;
        m.bossAction = null;
        vfx.spawnShockwave(m.x, m.y, m.z, m.radius * 1.9, 0xfacc15, 0.45, 0.35);
        onFloatingText?.(m.x, m.y + 72, m.z, '重度晕眩!', 'stagger', true);
        onCameraShake?.(0.32);
      }
    }

    // Apply ailments
    if (opts.igniteDps > 0) {
      m.igniteDps = Math.max(m.igniteDps, opts.igniteDps);
      m.igniteTimer = Math.max(m.igniteTimer, 4.0);
    }
    if (opts.chill) {
      m.chillTimer = Math.max(m.chillTimer, 3.2);
    }
    if (opts.shock) {
      m.shockTimer = Math.max(m.shockTimer, 4.0);
    }
    if (opts.chaosDotDps > 0) {
      m.chaosDotDps = Math.max(m.chaosDotDps, opts.chaosDotDps);
      m.chaosDotTimer = Math.max(m.chaosDotTimer, opts.chaosDotDuration || 4.0);
      if (opts.spreadOnDeath) m.spreadOnDeath = true;
    }

    // Apply knockback (unless Juggernaut or Boss)
    if (opts.knockback && !m.isBoss && !m.modIds.has('juggernaut')) {
      const dx = m.x - opts.fromX;
      const dz = m.z - opts.fromZ;
      const d = Math.hypot(dx, dz) || 1;
      m.kbVx += (dx / d) * opts.knockback;
      m.kbVz += (dz / d) * opts.knockback;
    }

    // White emissive hit flash
    m.rig?.setTint(0xffffff, 0xffffff, 0.72);

    if (m.hp <= 0) {
      handleMonsterDeath(m, opts);
      return { dealt, killed: true };
    }
    return { dealt, killed: false };
  }

  function handleMonsterDeath(m, opts = {}) {
    if (m.dead) return;
    m.dead = true;
    m.hp = 0;
    m.deathTime = 0;
    m.bossAction = null;

    audio?.play(m.arch?.sfxDeath || 'minion.death', { volume: m.isBoss ? 1.0 : 0.65 });
    vfx.spawnHitBurst(m.x, m.y + 18, m.z, m.isBoss ? 0xffaa33 : m.rarity === 'rare' ? 0xfacc15 : 0xff6b4a, m.isBoss ? 22 : 10, m.isBoss ? 1.6 : 1.0);

    // Contagion spread on death!
    if (m.spreadOnDeath && m.chaosDotDps > 0) {
      vfx.spawnShockwave(m.x, m.y, m.z, 195, 0xa855f7, 0.45, 0.35);
      for (const other of monsters) {
        if (other.dead || other === m) continue;
        if (dist2D(m.x, m.z, other.x, other.z) <= 200) {
          other.chaosDotDps = Math.max(other.chaosDotDps, m.chaosDotDps * 1.1);
          other.chaosDotTimer = 4.5;
          other.spreadOnDeath = true;
        }
      }
    }

    // Archnemesis Molten explosion on death!
    if (m.modIds.has('molten')) {
      const ex = m.x;
      const ey = m.y;
      const ez = m.z;
      const dmg = Math.round(m.damage * 1.85);
      vfx.spawnTelegraph(ex, ey, ez, 135, 0xff5a1f, 1.05, 'circle', () => {
        vfx.spawnShockwave(ex, ey, ez, 145, 0xff6b2b, 0.45, 0.45);
        vfx.spawnHitBurst(ex, ey + 15, ez, 0xff6b2b, 14, 1.3);
        onCameraShake?.(0.35);
        onDamagePlayer?.({ x: ex, z: ez, radius: 135, damage: dmg, damageType: 'fire', sourceName: '熔岩新星' });
      });
    }

    if (m.isBoss) {
      onCameraShake?.(0.75);
      // Spawn glowing Map Portal near the defeated boss!
      spawnMapPortal(m.x + 80, m.z + 40);
    }

    onMonsterKilled?.(m, opts);

    // Progressive escalation: every N kills, difficulty & pack size rise and a reinforcement pack spawns
    killsSinceEscalation++;
    if (killsSinceEscalation >= ESCALATION_KILL_STEP) {
      killsSinceEscalation = 0;
      escalationStage++;
      const ang = Math.random() * Math.PI * 2;
      const dist = 420 + Math.random() * 180;
      const rx = lastPlayerX + Math.cos(ang) * dist;
      const rz = lastPlayerZ + Math.sin(ang) * dist;
      const forced = escalationStage >= 3 && Math.random() < 0.55 ? 'rare' : 'magic';
      spawnPack(rx, rz, activeWaystone, forced, 5000 + escalationStage);
      onToast?.(`异界侵蚀 Lv.${escalationStage}：怪物刷取数量与难度上升！`, 'warning', 2600);
    }

    // Check map clear state
    const bossesLeft = monsters.filter((x) => !x.dead && x.isBoss).length;
    const raresLeft = monsters.filter((x) => !x.dead && x.rarity === 'rare').length;
    if (!mapCleared && bossesLeft === 0 && (initialBossCount > 0 || raresLeft === 0)) {
      mapCleared = true;
      onToast?.('异界首领已陨落！传送门已开启，按 [M] 开启更高阶异界地图！', 'levelup', 5500);
    }
  }

  function spawnMapPortal(wx, wz) {
    if (portalVisual) portalVisual.destroy();
    const safe = walkability.findNearestWalkable(wx, wz, 30);
    const py = walkability.getHeight(safe.x, safe.z);
    portalPos = { x: safe.x, y: py, z: safe.z };
    portalVisual = vfx.createPortalVisual(safe.x, py, safe.z, 0x5be8ff);
  }

  function updateShrines(dt, t, player) {
    for (const s of shrines) {
      s.rig?.update(dt, t);
      if (s.aura) s.aura.rotation.y += dt * (s.active ? 2.8 : 0.9);

      if (s.completed) continue;

      const d = dist2D(player.x, player.z, s.x, s.z);
      if (!s.active && d < 155) {
        s.active = true;
        s.wave = 1;
        s.waveTimer = 0.2;
        s.rig?.setActivated(true);
        audio?.play('structure.collapse.pylon', { volume: 0.7 });
        vfx.spawnShockwave(s.x, s.y, s.z, 220, 0xa855f7, 0.55, 0.4);
        onToast?.('腐化星穹祭坛已激活！迎击 3 波虚空伏兵！', 'unique', 3600);
      }

      if (s.active) {
        s.waveTimer -= dt;
        if (s.waveTimer <= 0) {
          if (s.wave <= 3) {
            const isFinal = s.wave === 3;
            const spawnCount = isFinal ? 4 : 5;
            for (let i = 0; i < spawnCount; i++) {
              const a = (Math.PI * 2 * i) / spawnCount + Math.random() * 0.4;
              const rx = s.x + Math.cos(a) * 145;
              const rz = s.z + Math.sin(a) * 145;
              const isRare = isFinal && i === 0;
              const arch = isRare ? 'legion_guardian' : i % 2 === 0 ? 'legion_melee' : 'legion_caster';
              const mob = spawnMonster({
                archetypeId: arch,
                x: rx,
                z: rz,
                rarity: isRare ? 'rare' : 'magic',
                rareModIds: isRare ? rollRareModifiers(2) : rollRareModifiers(1),
                waystone: activeWaystone,
                packId: 0,
              });
              mob.aggroed = true;
            }
            vfx.spawnShockwave(s.x, s.y, s.z, 190, 0xc084fc, 0.45, 0.35);
            s.wave++;
            s.waveTimer = 5.5;
          } else {
            s.completed = true;
            s.active = false;
            s.rig?.setTint(0x38bdf8);
            const buff = SHRINE_BUFFS[Math.floor(Math.random() * SHRINE_BUFFS.length)];
            onShrineBuff?.(buff);
            onToast?.(`祭坛净化完成！获得【${buff.name}】强力增益 (25秒)！`, 'levelup', 4200);
          }
        }
      }
    }
  }

  function tryStartBossSkill(m, player, distToPlayer) {
    const skills = m.arch?.bossSkills;
    if (!skills || m.bossAction) return false;

    for (const sk of skills) {
      if ((m.bossSkillCooldowns[sk.id] || 0) > 0) continue;

      if (sk.kind === 'telegraph_slam' && distToPlayer < sk.radius * UNIT_SCALE * 1.45) {
        m.bossSkillCooldowns[sk.id] = sk.cooldown;
        const rad = sk.radius * UNIT_SCALE;
        const tx = player.x;
        const tz = player.z;
        const ty = walkability.getHeight(tx, tz);
        m.bossAction = { kind: 'telegraph_slam', timer: sk.windup };
        onFloatingText?.(m.x, m.y + 92, m.z, sk.name, 'fire', false);
        vfx.spawnTelegraph(tx, ty, tz, rad, sk.color, sk.windup, 'circle', () => {
          if (m.dead || m.staggered) return;
          vfx.spawnShockwave(tx, ty, tz, rad * 1.08, sk.color, 0.5, 0.45);
          vfx.spawnHitBurst(tx, ty + 16, tz, sk.color, 18, 1.5);
          audio?.play('land.heavy', { volume: 0.9 });
          onCameraShake?.(0.55);
          onDamagePlayer?.({
            x: tx,
            z: tz,
            radius: rad,
            damage: Math.round(m.damage * sk.dmgMult),
            damageType: m.damageType,
            sourceName: m.name,
          });
        });
        return true;
      }

      if (sk.kind === 'bullet_nova' && distToPlayer < 520) {
        m.bossSkillCooldowns[sk.id] = sk.cooldown;
        m.bossAction = { kind: 'bullet_nova', timer: sk.windup };
        onFloatingText?.(m.x, m.y + 92, m.z, sk.name, 'lightning', false);
        vfx.spawnTelegraph(m.x, m.y, m.z, 130, sk.color, sk.windup, 'circle', () => {
          if (m.dead || m.staggered) return;
          const cnt = sk.projectileCount || 12;
          audio?.play(m.arch.sfxAttack || 'fire.rook.r', { volume: 0.85 });
          for (let i = 0; i < cnt; i++) {
            const a = (Math.PI * 2 * i) / cnt + Math.random() * 0.08;
            spawnEnemyProjectile(m, Math.cos(a), Math.sin(a), 14.5 * UNIT_SCALE, Math.round(m.damage * sk.dmgMult), sk.color, m.damageType);
          }
        });
        return true;
      }

      if (sk.kind === 'charge' && distToPlayer > 140 && distToPlayer < 480) {
        m.bossSkillCooldowns[sk.id] = sk.cooldown;
        const dx = player.x - m.x;
        const dz = player.z - m.z;
        const d = Math.hypot(dx, dz) || 1;
        m.facing = Math.atan2(dz, dx);
        m.bossAction = {
          kind: 'charge_windup',
          timer: sk.windup,
          dirX: dx / d,
          dirZ: dz / d,
          speed: (sk.distance * UNIT_SCALE) / 0.42,
          dmg: Math.round(m.damage * sk.dmgMult),
          color: sk.color,
          hitPlayer: false,
        };
        onFloatingText?.(m.x, m.y + 92, m.z, sk.name, 'fire', false);
        vfx.spawnTelegraph(m.x, m.y, m.z, 105, sk.color, sk.windup, 'circle');
        return true;
      }
    }
    return false;
  }

  function update(dt, t, player, allies = []) {
    if (player) {
      lastPlayerX = player.x;
      lastPlayerZ = player.z;
    }
    if (portalVisual) portalVisual.update(t);
    updateShrines(dt, t, player);

    // Continuous monster pack spawner near player so combat never runs dry
    if (player && !player.dead && activeWaystone) {
      continuousSpawnTimer -= dt;
      if (continuousSpawnTimer <= 0) {
        const baseInt = activeMapId === 'index2' ? 2.5 : 3.6;
        const interval = Math.max(1.6, baseInt - (escalationStage - 1) * 0.25);
        continuousSpawnTimer = interval;
        let aliveCount = 0;
        for (let i = 0; i < monsters.length; i++) {
          if (!monsters[i].dead) aliveCount++;
        }
        const maxAlive = activeMapId === 'index2' ? 240 : 160;
        if (aliveCount < maxAlive) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 360 + Math.random() * 220;
          const sx = Math.max(mapBounds.minX, Math.min(mapBounds.maxX, player.x + Math.cos(ang) * dist));
          const sz = Math.max(mapBounds.minZ, Math.min(mapBounds.maxZ, player.z + Math.sin(ang) * dist));
          const roll = Math.random();
          const forced = roll < 0.28 ? 'rare' : roll < 0.65 ? 'magic' : 'normal';
          spawnPack(sx, sz, activeWaystone, forced, 6000 + Math.floor(Math.random() * 1000));
        }
      }
    }

    // Update enemy projectiles
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const p = enemyProjectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.y = walkability.getHeight(p.x, p.z) + 32;
      p.visual.group.position.set(p.x, p.y, p.z);

      let hit = false;
      if (!player.dead && dist2D(p.x, p.z, player.x, player.z) <= 34) {
        onDamagePlayer?.({
          direct: true,
          damage: p.damage,
          damageType: p.damageType,
          sourceName: p.source?.name || '魔物投射物',
          sourceMonster: p.source,
        });
        vfx.spawnHitBurst(p.x, p.y, p.z, p.color, 6, 0.7);
        hit = true;
      } else if (!walkability.isWalkable(p.x, p.z, 6)) {
        hit = true;
      }

      if (hit || p.life <= 0) {
        p.visual.destroy();
        enemyProjectiles.splice(i, 1);
      }
    }

    // Update monsters
    for (let i = monsters.length - 1; i >= 0; i--) {
      const m = monsters[i];

      if (m.dead) {
        m.deathTime += dt;
        m.rig?.update(dt, { dead: true, deathTime: m.deathTime, facing: m.facing });
        if (m.deathTime > 1.8) {
          scene.remove(m.rig.root);
          m.rig.dispose?.();
          monsters.splice(i, 1);
        }
        continue;
      }

      const dPlayer = dist2D(m.x, m.z, player.x, player.z);

      // Distance culling for 60fps with 100+ monsters
      if (dPlayer > 1250) {
        if (m.rig) m.rig.root.visible = false;
        continue;
      }
      if (m.rig) m.rig.root.visible = true;

      // Rotate aura rings
      if (m.aura) m.aura.rotation.y += dt * 1.4;
      if (m.siphonRing) m.siphonRing.rotation.y -= dt * 2.2;

      // Hit flash decay
      if (m.hitFlashTimer > 0) {
        m.hitFlashTimer -= dt;
        if (m.hitFlashTimer <= 0) {
          if (m.rarity === 'magic') m.rig?.setTint(0x7aa2ff, 0x2244aa, 0.35);
          else m.rig?.setTint(0xffffff, 0x000000, 0);
        }
      }
      if (m.hurtTimer > 0) m.hurtTimer -= dt;
      if (m.attackAnimTimer > 0) m.attackAnimTimer -= dt;

      // Status ailments & DoT ticks
      if (m.chillTimer > 0) m.chillTimer -= dt;
      if (m.shockTimer > 0) m.shockTimer -= dt;
      if (m.igniteTimer > 0) m.igniteTimer -= dt;
      else m.igniteDps = 0;
      if (m.chaosDotTimer > 0) m.chaosDotTimer -= dt;
      else m.chaosDotDps = 0;

      if (m.igniteDps > 0 || m.chaosDotDps > 0) {
        m.dotTickAccum += dt;
        if (m.dotTickAccum >= 0.45) {
          const tickDt = m.dotTickAccum;
          m.dotTickAccum = 0;
          if (m.igniteDps > 0 && !m.dead) {
            const d = Math.max(1, Math.round(m.igniteDps * tickDt));
            applyDamageToMonster(m, d, { damageType: 'fire', isDot: true });
            onFloatingText?.(m.x, m.y + 52, m.z, `${d}`, 'fire', false);
          }
          if (m.chaosDotDps > 0 && !m.dead) {
            const d = Math.max(1, Math.round(m.chaosDotDps * tickDt));
            applyDamageToMonster(m, d, { damageType: 'chaos', isDot: true });
            onFloatingText?.(m.x, m.y + 58, m.z, `${d}`, 'chaos', false);
          }
          if (m.dead) continue;
        }
      }

      // Knockback integration
      if (Math.abs(m.kbVx) > 2 || Math.abs(m.kbVz) > 2) {
        const next = walkability.clampWalkable(m.x + m.kbVx * dt, m.z + m.kbVz * dt, m.x, m.z, 14);
        m.x = next.x;
        m.z = next.z;
        m.y = walkability.getHeight(m.x, m.z);
        m.kbVx *= Math.pow(0.03, dt);
        m.kbVz *= Math.pow(0.03, dt);
      }

      // PoE 2 Stagger state
      if (m.staggered) {
        m.staggerTimer -= dt;
        if (m.staggerTimer <= 0) {
          m.staggered = false;
          m.stagger = 0;
        }
        m.rig?.root.position.set(m.x, m.y, m.z);
        m.rig?.update(dt, { moving: false, hurt: true, facing: m.facing });
        continue;
      } else if (m.stagger > 0) {
        m.stagger = Math.max(0, m.stagger - m.maxStagger * 0.045 * dt);
      }

      // Aggro acquisition + pack-alert chain
      if (!m.aggroed && dPlayer <= m.aggroRange && !player.dead) {
        m.aggroed = true;
        for (let j = 0; j < monsters.length; j++) {
          const mate = monsters[j];
          if (mate !== m && !mate.dead && !mate.aggroed) {
            if ((m.packId && mate.packId === m.packId) || dist2D(m.x, m.z, mate.x, mate.z) <= 440) {
              mate.aggroed = true;
            }
          }
        }
      }

      // Choose target (closest ally construct if nearer, otherwise player)
      let target = player;
      let distToTarget = dPlayer;
      if (allies.length > 0) {
        for (const ally of allies) {
          if (ally.dead) continue;
          const da = dist2D(m.x, m.z, ally.x, ally.z);
          if (da < distToTarget * 0.85) {
            target = ally;
            distToTarget = da;
          }
        }
      }

      let moving = false;
      const chillMult = m.chillTimer > 0 ? 0.65 : 1.0;

      if (m.aggroed && !player.dead) {
        // Rare Archnemesis active modifiers!
        if (m.modIds.has('frost_pulse') && dPlayer < 320) {
          m.frostPulseTimer -= dt;
          if (m.frostPulseTimer <= 0) {
            m.frostPulseTimer = 5.4;
            const fx = m.x;
            const fy = m.y;
            const fz = m.z;
            vfx.spawnTelegraph(fx, fy, fz, 165, 0x38bdf8, 0.85, 'circle', () => {
              if (m.dead) return;
              vfx.spawnShockwave(fx, fy, fz, 170, 0x38bdf8, 0.4, 0.35);
              onDamagePlayer?.({ x: fx, z: fz, radius: 165, damage: Math.round(m.damage * 1.15), damageType: 'cold', sourceName: '寒冰脉冲' });
            });
          }
        }
        if (m.modIds.has('storm_herald') && dPlayer < 460) {
          m.stormHeraldTimer -= dt;
          if (m.stormHeraldTimer <= 0) {
            m.stormHeraldTimer = 4.5;
            const tx = player.x;
            const tz = player.z;
            const ty = walkability.getHeight(tx, tz);
            vfx.spawnTelegraph(tx, ty, tz, 95, 0xfacc15, 0.95, 'circle', () => {
              if (m.dead) return;
              vfx.spawnLightningChain([{ x: tx, y: ty + 380, z: tz }, { x: tx, y: ty, z: tz }], 0xfacc15, 0.3);
              vfx.spawnShockwave(tx, ty, tz, 100, 0xfacc15, 0.35, 0.35);
              onDamagePlayer?.({ x: tx, z: tz, radius: 95, damage: Math.round(m.damage * 1.35), damageType: 'lightning', sourceName: '雷暴降临' });
            });
          }
        }
        if (m.modIds.has('mana_siphoner') && dPlayer > 75 && dPlayer < 175) {
          m.siphonTickTimer += dt;
          if (m.siphonTickTimer >= 0.5) {
            m.siphonTickTimer = 0;
            onDamagePlayer?.({
              direct: true,
              damage: Math.round(m.damage * 0.45),
              damageType: 'lightning',
              drainMana: 8,
              sourceName: '吸魔光环',
            });
          }
        }

        // Boss skill cooldowns & execution
        if (m.isBoss && m.arch?.bossSkills) {
          for (const sk of m.arch.bossSkills) {
            if (m.bossSkillCooldowns[sk.id] > 0) m.bossSkillCooldowns[sk.id] -= dt;
          }
          if (m.bossAction) {
            m.bossAction.timer -= dt;
            if (m.bossAction.kind === 'charge_windup' && m.bossAction.timer <= 0) {
              m.bossAction.kind = 'charging';
              m.bossAction.timer = 0.42;
            } else if (m.bossAction.kind === 'charging') {
              const nx = m.x + m.bossAction.dirX * m.bossAction.speed * dt;
              const nz = m.z + m.bossAction.dirZ * m.bossAction.speed * dt;
              const clamped = walkability.clampWalkable(nx, nz, m.x, m.z, 20);
              m.x = clamped.x;
              m.z = clamped.z;
              m.y = walkability.getHeight(m.x, m.z);
              moving = true;
              if (!m.bossAction.hitPlayer && dist2D(m.x, m.z, player.x, player.z) < m.radius + 36) {
                m.bossAction.hitPlayer = true;
                onDamagePlayer?.({
                  direct: true,
                  damage: m.bossAction.dmg,
                  damageType: m.damageType,
                  sourceName: m.name,
                });
                onCameraShake?.(0.45);
              }
              if (m.bossAction.timer <= 0) m.bossAction = null;
            } else if (m.bossAction.timer <= 0) {
              m.bossAction = null;
            }
          } else {
            tryStartBossSkill(m, player, dPlayer);
          }
        }

        if (!m.bossAction) {
          const dx = target.x - m.x;
          const dz = target.z - m.z;
          const d = Math.hypot(dx, dz) || 1;
          m.facing = Math.atan2(dz, dx);

          if (m.attackTimer > 0) m.attackTimer -= dt * chillMult;

          if (d > m.attackRange * 0.92) {
            const spd = m.moveSpeed * chillMult;
            const stepX = (dx / d) * spd * dt;
            const stepZ = (dz / d) * spd * dt;

            // Soft separation from neighbors so packs fan around the hero instead of stacking
            let sepX = 0;
            let sepZ = 0;
            for (let j = 0; j < monsters.length; j++) {
              const o = monsters[j];
              if (o === m || o.dead) continue;
              const ox = m.x - o.x;
              const oz = m.z - o.z;
              const od2 = ox * ox + oz * oz;
              const minD = (m.radius + o.radius) * 0.78;
              if (od2 > 0.1 && od2 < minD * minD) {
                const od = Math.sqrt(od2);
                const push = ((minD - od) / minD) * spd * 0.55 * dt;
                sepX += (ox / od) * push;
                sepZ += (oz / od) * push;
              }
            }

            const clamped = walkability.clampWalkable(m.x + stepX + sepX, m.z + stepZ + sepZ, m.x, m.z, 14);
            m.x = clamped.x;
            m.z = clamped.z;
            m.y = walkability.getHeight(m.x, m.z);
            moving = true;
          } else {
            // Attack!
            if (m.attackTimer <= 0) {
              m.attackTimer = m.attackCooldown;
              m.attackAnimTimer = 0.38;

              let dmg = m.damage;
              if (m.modIds.has('berserker')) {
                const missingPct = 1 - m.hp / m.maxHp;
                dmg = Math.round(dmg * (1 + missingPct * 0.45));
              }

              if (m.arch.role === 'ranged' || m.archetypeId === 'rogue_exile') {
                const projCount = 1 + (m.extraProjectiles || 0);
                fireEnemySpread(
                  m,
                  dx / d,
                  dz / d,
                  projCount,
                  (m.arch.projectileSpeed || 14) * UNIT_SCALE,
                  dmg,
                  m.arch.projectileColor || '#c084fc'
                );
                audio?.play(m.arch.sfxAttack || 'minion.attack.caster', { volume: 0.45 });
              } else {
                // Melee hit
                if (target === player) {
                  onDamagePlayer?.({
                    direct: true,
                    damage: dmg,
                    damageType: m.damageType,
                    sourceName: m.name,
                    sourceMonster: m,
                    corruptedBlood: m.modIds.has('corrupted_blood'),
                  });
                } else if (target.takeDamage) {
                  target.takeDamage(dmg);
                }
                if (m.modIds.has('vampiric')) {
                  m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * 0.04));
                }
                if (m.arch.slamRadius) {
                  vfx.spawnShockwave(m.x, m.y, m.z, m.arch.slamRadius * UNIT_SCALE, 0xf97316, 0.35, 0.3);
                }
                audio?.play(m.arch.sfxAttack || 'minion.attack.melee', { volume: 0.4 });
              }
            }
          }
        }
      }

      // Sync 3D rig transform & animation
      if (m.rig) {
        m.rig.root.position.set(m.x, m.y, m.z);
        m.rig.update(dt, {
          moving,
          speed: m.moveSpeed / 140,
          attacking: m.attackAnimTimer > 0,
          attackPhase: m.attackAnimTimer > 0 ? 1 - m.attackAnimTimer / 0.38 : 0,
          casting: !!m.bossAction,
          castPhase: 0.5,
          dead: false,
          hurt: m.hurtTimer > 0,
          facing: m.facing,
        });
      }
    }
  }

  function findHoveredMonster(wx, wz, maxDist = 75) {
    let best = null;
    let bestD = maxDist;
    for (const m of monsters) {
      if (m.dead) continue;
      const d = dist2D(wx, wz, m.x, m.z) - m.radius * 0.6;
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    return best;
  }

  function getActiveBoss(playerX, playerZ) {
    let best = null;
    let bestD = 920;
    for (const m of monsters) {
      if (m.dead || !m.isBoss) continue;
      const d = dist2D(playerX, playerZ, m.x, m.z);
      if (d < bestD || m.aggroed) {
        bestD = d;
        best = m;
      }
    }
    return best;
  }

  function getFirstLivingBoss() {
    return monsters.find((m) => !m.dead && m.isBoss) || null;
  }

  function getZoneStatus() {
    const alive = monsters.filter((m) => !m.dead);
    const raresRemaining = alive.filter((m) => m.rarity === 'rare').length;
    const bossesRemaining = alive.filter((m) => m.isBoss).length;
    return {
      totalAlive: alive.length,
      raresRemaining,
      bossesRemaining,
      cleared: mapCleared,
      portalPos,
      escalationStage,
    };
  }

  function spawnGmPack(x, z, forcedRarity = 'rare') {
    const ang = Math.random() * Math.PI * 2;
    const px = x + Math.cos(ang) * 240;
    const pz = z + Math.sin(ang) * 240;
    spawnPack(px, pz, activeWaystone, forcedRarity, 8000 + Math.floor(Math.random() * 1000));
  }

  function spawnGmBoss(x, z) {
    const ang = Math.random() * Math.PI * 2;
    const bx = x + Math.cos(ang) * 260;
    const bz = z + Math.sin(ang) * 260;
    const bossType = activeWaystone?.biome?.bossArchetype || 'wild_crown';
    return spawnMonster({
      archetypeId: bossType,
      x: bx,
      z: bz,
      rarity: 'unique',
      rareModIds: rollRareModifiers(2),
      waystone: activeWaystone,
      packId: 8900,
    });
  }

  function killAllMonsters() {
    let killed = 0;
    for (const m of monsters) {
      if (!m.dead) {
        m.hp = 0;
        handleMonsterDeath(m, { isCrit: false });
        killed++;
      }
    }
    return killed;
  }

  function bumpEscalation(delta = 1) {
    escalationStage = Math.max(1, escalationStage + delta);
    return escalationStage;
  }

  return {
    monsters,
    shrines,
    populateMap,
    spawnMonster,
    applyDamageToMonster,
    update,
    clearAll,
    findHoveredMonster,
    getActiveBoss,
    getFirstLivingBoss,
    getZoneStatus,
    spawnMapPortal,
    spawnGmPack,
    spawnGmBoss,
    killAllMonsters,
    bumpEscalation,
    getEscalationStage: () => escalationStage,
  };
}
