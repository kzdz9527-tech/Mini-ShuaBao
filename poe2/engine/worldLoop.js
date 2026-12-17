// PoE 2 ARPG 3D World Loop — Three.js scene, isometric camera, hero movement/dodge roll, 3D loot drops, snapshot emitter

import { getClassById } from '../data/classes.js';
import { computeEffectiveSkill, ACTIVE_SKILL_BY_ID, SUPPORT_GEM_BY_ID } from '../data/skills.js';
import { canStore } from '../systems/bag.js';
import { gearInfo } from '../data/gear.js';
import { CURRENCY_BY_ID } from '../data/items.js';
import { createWaystone, RARE_MOD_BY_ID } from '../data/monsters.js';
import { getMapById } from '../data/maps.js';
import { buildAshwakeWorld } from '../ashwakeWorld.js';
import { loadSettings } from '../ui/settingsPanel.js';
import { computeCharacterStats, xpForLevel } from '../systems/stats.js';
import { rollMonsterLoot, generateItem, makeEquipmentDrop, gearShowcase } from '../systems/loot.js';
import { createInputManager } from './input.js';
import { flaskCost, flaskRecovery } from '../systems/flasks.js';
import { createVfxManager } from './vfx.js';
import { createEnemyManager, UNIT_SCALE } from './enemies.js';
import { createCombatEngine } from './combat.js';
import { createFrostArcher } from './frostArcher.js';

const SPAWN_POS = { x: 700, z: 3175 };

export async function createWorldLoop({ canvas, bridge, audio, ui, onStateChanged, onSaveRequested }) {
  const { THREE } = bridge;

  // 1. Renderer & Scene
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  if (renderer.shadowMap) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b101b);

  const camera = new THREE.PerspectiveCamera(
    42,
    Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
    10,
    5500
  );

  // 2. Load real Starglade 3D Aster Reach world, walkability SDF, and 3D model catalog in parallel
  const [baseWalkability, world] = await Promise.all([
    bridge.loadWalkability(),
    bridge.buildArenaWorld(scene, renderer),
    bridge.loadModelCatalog(),
  ]);

  let ashwake = null;
  let activeWalkability = baseWalkability;
  const walkability = {
    get arenaData() { return activeWalkability.arenaData; },
    getHeight: (x, z) => activeWalkability.getHeight(x, z),
    isWalkable: (x, z, r) => activeWalkability.isWalkable(x, z, r),
    clampWalkable: (x, z, px, pz, r) => activeWalkability.clampWalkable(x, z, px, pz, r),
    isWater: (x, z) => activeWalkability.isWater?.(x, z) || false,
    findNearestWalkable: (x, z, r) => activeWalkability.findNearestWalkable(x, z, r),
  };

  const vfx = createVfxManager(scene, THREE, { unitScale: UNIT_SCALE });

  // Runtime state references
  let state = null;
  let playerStats = null;
  let activeWaystone = createWaystone(1, 'normal');
  let activeMapId = 'index';
  let running = false;
  let rafId = 0;
  let lastTs = 0;
  let elapsedTime = 0;
  let saveTimer = 0;

  // Camera state
  let zoomFactor = 1.0;
  let shakeTrauma = 0;
  const camTarget = new THREE.Vector3(SPAWN_POS.x, 30, SPAWN_POS.z);
  const camPos = new THREE.Vector3(SPAWN_POS.x, 490, SPAWN_POS.z + 390);
  const projVec = new THREE.Vector3();

  // Player runtime entity
  const player = {
    x: SPAWN_POS.x,
    y: 0,
    z: SPAWN_POS.z,
    facing: -Math.PI * 0.25,
    moving: false,
    dead: false,
    deathTime: 0,
    hurtTimer: 0,
    invulnTimer: 0,
    esDelayTimer: 0,
    corruptedBloodTimer: 0,
    corruptedBloodTick: 0,

    // Dodge roll state
    rolling: false,
    rollElapsed: 0,
    rollDuration: 0.35,
    rollCooldown: 0,
    rollCooldownTotal: 0.85,
    rollDirX: 0,
    rollDirZ: -1,
    rollTrailAccum: 0,

    // Cast animation state
    attackTimer: 0,
    attackTotal: 0.28,
    castTimer: 0,
    castTotal: 0.3,
    castKey: 'Q',

    pendingLootId: null,
    rig: null,
    heroRing: null,
    shotStyle: null,
    triggerCastAnim(isAttack, key, dur, style) {
      if (isAttack) {
        this.shotStyle = style;
        this.attackTotal = Math.max(0.2, dur || 0.28);
        this.attackTimer = this.attackTotal;
      } else {
        this.castTotal = Math.max(0.22, dur || 0.3);
        this.castTimer = this.castTotal;
        this.castKey = key || 'Q';
      }
    },
  };

  // Ground loot drops
  const lootDrops = [];
  let showLootLabels = true;
  const initSettings = loadSettings();
  let beamRarities = initSettings.beamRarities;
  let otherBeams = Boolean(initSettings.otherBeams);

  function applyLootBeamVisibility(drop) {
    if (!drop?.visual?.beam) return;
    const allowed = drop.kind === 'item'
      ? drop.arcElapsed >= drop.arcDuration && beamRarities[drop.rarity || 'normal'] !== false
      : (drop.kind === 'gold' ? false : otherBeams);
    drop.visual.beam.visible = allowed;
    const meta = drop.visual.beamMeta;
    if (meta) {
      if (meta.beamPulse) meta.beamPulse.visible = allowed;
      if (meta.baseGlow) meta.baseGlow.visible = allowed;
      if (Array.isArray(meta.motes)) {
        for (const m of meta.motes) {
          if (m?.mesh) m.mesh.visible = allowed;
        }
      }
    }
  }

  function setBeamSettings(nextSettings) {
    if (!nextSettings) return;
    if (nextSettings.beamRarities) {
      beamRarities = { ...beamRarities, ...nextSettings.beamRarities };
    }
    if (typeof nextSettings.otherBeams === 'boolean') {
      otherBeams = nextSettings.otherBeams;
    }
    for (const d of lootDrops) applyLootBeamVisibility(d);
  }
  let gmGodMode = true;
  let gmNoShake = true;
  let hoveredMonster = null;
  let lastTargetMonster = null;
  let lastTargetTimer = 0;

  function projectToScreen(wx, wy, wz) {
    projVec.set(wx, wy, wz);
    projVec.project(camera);
    const onScreen = projVec.z >= -1 && projVec.z <= 1 && projVec.x >= -1.15 && projVec.x <= 1.15 && projVec.y >= -1.15 && projVec.y <= 1.15;
    const screenX = (projVec.x * 0.5 + 0.5) * window.innerWidth;
    const screenY = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
    return { screenX, screenY, onScreen };
  }

  function spawnFloatingText(wx, wy, wz, text, kind = 'normal', isCrit = false) {
    const p = projectToScreen(wx, wy, wz);
    if (!p.onScreen) return;
    ui.spawnDamageNumber({
      text,
      screenX: p.screenX,
      screenY: p.screenY,
      kind,
      isCrit,
    });
  }

  function addCameraShake(amount) {
    if (gmNoShake) return;
    shakeTrauma = Math.min(1.0, shakeTrauma + amount);
  }

  function recomputeStats() {
    if (!state) return;
    const prevMaxLife = playerStats?.maxLife || state.life || 100;
    playerStats = computeCharacterStats(state);
    if (state.life > playerStats.maxLife) state.life = playerStats.maxLife;
    if (state.mana > playerStats.maxMana) state.mana = playerStats.maxMana;
    if (state.es > playerStats.maxEs) state.es = playerStats.maxEs;
    if (playerStats.maxLife > prevMaxLife && !player.dead) {
      state.life = Math.min(playerStats.maxLife, state.life + (playerStats.maxLife - prevMaxLife));
    }
    onStateChanged?.(state, playerStats);
  }

  function addBuff(buff) {
    if (!state) return;
    if (!Array.isArray(state.buffs)) state.buffs = [];
    // Refresh matching non-stacking buffs, allow Headhunter mods to stack per modId
    const matchIdx = state.buffs.findIndex((b) =>
      buff.kind === 'headhunter_mod'
        ? b.kind === 'headhunter_mod' && b.modId === buff.modId
        : b.id === buff.id
    );
    if (matchIdx >= 0) {
      state.buffs[matchIdx] = { ...state.buffs[matchIdx], ...buff };
    } else {
      state.buffs.push(buff);
    }
    recomputeStats();
  }

  function grantXp(amount) {
    if (!state || amount <= 0) return;
    state.xp += amount;
    let leveled = false;
    while (state.xp >= xpForLevel(state.level)) {
      state.xp -= xpForLevel(state.level);
      state.level += 1;
      state.passivePoints += 1;
      leveled = true;
    }
    if (leveled) {
      recomputeStats();
      state.life = playerStats.maxLife;
      state.mana = playerStats.maxMana;
      state.es = playerStats.maxEs;
      // Level up socketed skill gems automatically to keep progression snappy
      for (const s of state.skillSlots) {
        if (s.skillId) s.level = Math.min(20, Math.max(s.level || 1, 1 + Math.floor((state.level - 1) / 2)));
      }
      audio?.play('champion.levelup', { volume: 0.9 });
      vfx.spawnShockwave(player.x, player.y, player.z, 210, 0xfacc15, 0.65, 0.45);
      vfx.spawnHitBurst(player.x, player.y + 40, player.z, 0xfacc15, 18, 1.4);
      ui.pushToast(`升级！达到 Lv.${state.level} — 获得 +1 星轨天赋点 (按 [P] 分配)`, 'levelup', 4800);
      onSaveRequested?.();
    }
  }

  function spawnLootDrop(dropData, originX, originZ, target = null) {
    const gear = dropData.kind === 'item' && dropData.item ? gearInfo(dropData.item) : null;
    const ang = Math.random() * Math.PI * 2;
    let safe, best = -1;
    // Spread equipment around a pack without moving any drop off walkable ground.
    for (let k = 0; k < (gear ? 8 : 1); k++) {
      const theta = ang + k * 2.4;
      const dist = (gear ? 56 : 35) + Math.random() * 80;
      const p = target && k === 0
        ? walkability.findNearestWalkable(target.x, target.z, 14)
        : walkability.findNearestWalkable(originX + Math.cos(theta) * dist, originZ + Math.sin(theta) * dist, 14);
      let nearest = 80;
      if (gear) for (const other of lootDrops) {
        if (other.kind === 'item') nearest = Math.min(nearest, Math.hypot(p.x - other.x, p.z - other.z));
      }
      if (nearest > best) { safe = p; best = nearest; }
      if (best >= 64) break;
    }
    const groundY = walkability.getHeight(safe.x, safe.z);
    const beamHeight = gear ? 86 + 32 * (dropData.beamTier || 1) : dropData.beamTier >= 1 ? 210 : 0;
    const vis = vfx.createLootVisual(dropData.beamColor || dropData.color || '#fbbf24', beamHeight, gear);
    vis.group.position.set(safe.x, groundY, safe.z);
    if (gear) vis.group.visible = false;
    scene.add(vis.group);

    const dropObj = {
      ...dropData,
      startX: originX,
      startZ: originZ,
      startY: gear ? walkability.getHeight(originX, originZ) + 22 : groundY,
      x: safe.x,
      z: safe.z,
      y: groundY,
      arcElapsed: 0,
      arcDuration: gear ? 0.32 + Math.random() * 0.13 : 0,
      visual: vis,
    };
    applyLootBeamVisibility(dropObj);
    lootDrops.push(dropObj);
  }

  function collectLootDrop(dropIdx) {
    const drop = lootDrops[dropIdx];
    if (!drop || !state) return false;

    let pickedUp = true;
    if (drop.kind === 'gold') {
      const amt = drop.amount || 10;
      state.gold += amt;
      audio?.play('gold.gain', { volume: 0.42 });
      spawnFloatingText(player.x, player.y + 62, player.z, `+${amt} 星币`, 'stagger', false);
      ui.pushLootLog?.({ name: '星币', kind: 'gold', color: '#fbbf24', amount: amt });
    } else if (drop.kind === 'currency') {
      const amt = drop.amount || 1;
      state.currencies[drop.currencyId] = (state.currencies[drop.currencyId] || 0) + amt;
      audio?.play('shop.buy', { volume: 0.65 });
      const curName = CURRENCY_BY_ID[drop.currencyId]?.name || drop.label;
      ui.pushToast(`拾取通货：${curName}`, drop.beamTier >= 2 ? 'unique' : 'info', 2400);
      ui.pushLootLog?.({ name: curName, kind: 'currency', color: drop.beamColor || '#93c5fd', amount: amt });
    } else if (drop.kind === 'item' && drop.item) {
      if (!canStore(state.inventory, drop.item)) {
        const { gridW, gridH } = gearInfo(drop.item);
        ui.pushToast(`需要 ${gridW}×${gridH} 连续空格，按 [I] 整理背包`, 'error', 2400);
        pickedUp = false;
      } else {
        state.inventory.push(drop.item);
        audio?.play('shop.buy', { volume: 0.65 });
        ui.pushToast(`拾取装备：${drop.item.name}`, drop.rarity === 'pink' ? 'mythic' : drop.rarity === 'mythic' ? 'mythic' : drop.rarity === 'unique' ? 'unique' : 'info', 2500);
        ui.pushLootLog?.({ name: drop.item.name, kind: 'item', color: drop.beamColor || drop.color || '#e5e7eb', item: drop.item });
      }
    } else if (drop.kind === 'skill_gem') {
      if (!state.ownedActiveSkills.includes(drop.gemId)) {
        state.ownedActiveSkills.push(drop.gemId);
        const name = ACTIVE_SKILL_BY_ID[drop.gemId]?.name || drop.label;
        ui.pushToast(`习得新技能宝石：${name} (按 [G] 装备)`, 'levelup', 3500);
        ui.pushLootLog?.({ name: `技能宝石: ${name}`, kind: 'skill_gem', color: drop.beamColor || '#67e8f9' });
      } else {
        // Duplicate skill gem grants gem experience / gold bonus!
        state.gold += 35;
        ui.pushToast(`重复技能宝石转化为 +35 星币`, 'info', 2000);
        ui.pushLootLog?.({ name: '星币', kind: 'gold', color: '#fbbf24', amount: 35 });
      }
      audio?.play('champion.levelup', { volume: 0.55 });
    } else if (drop.kind === 'support_gem') {
      if (!state.ownedSupportGems.includes(drop.gemId)) {
        state.ownedSupportGems.push(drop.gemId);
        const name = SUPPORT_GEM_BY_ID[drop.gemId]?.name || drop.label;
        ui.pushToast(`获得新辅助宝石：${name} (按 [G] 镶嵌)`, 'levelup', 3500);
        ui.pushLootLog?.({ name: `辅助宝石: ${name}`, kind: 'support_gem', color: drop.beamColor || '#67e8f9' });
      } else {
        state.gold += 30;
        ui.pushToast(`重复辅助宝石转化为 +30 星币`, 'info', 2000);
        ui.pushLootLog?.({ name: '星币', kind: 'gold', color: '#fbbf24', amount: 30 });
      }
      audio?.play('champion.levelup', { volume: 0.55 });
    } else if (drop.kind === 'waystone' && drop.waystone) {
      state.waystones.push(drop.waystone);
      if (drop.waystone.tier > (state.highestWaystoneTier || 1)) {
        state.highestWaystoneTier = drop.waystone.tier;
      }
      audio?.play('champion.levelup', { volume: 0.72 });
      ui.pushToast(`拾取异界引路石：${drop.waystone.name} (按 [M] 开启)`, 'unique', 3800);
      ui.pushLootLog?.({ name: drop.waystone.name, kind: 'waystone', color: drop.beamColor || '#fbbf24' });
    }

    if (pickedUp) {
      const streamColor = drop.beamColor || drop.color || (drop.kind === 'gold' ? '#fbbf24' : '#60a5fa');
      vfx.spawnLootHomingVfx(
        drop.x,
        drop.y,
        drop.z,
        () => ({ x: player.x, y: player.y + 38, z: player.z }),
        streamColor
      );
      drop.visual.dispose();
      lootDrops.splice(dropIdx, 1);
      if (drop.kind === 'item') onSaveRequested?.();
      ui.forcePanelRefresh?.();
    }
    return pickedUp;
  }

  function handleDamagePlayer(info) {
    if (!state || player.dead || gmGodMode) return;
    // Dodge Roll i-frames!
    if (player.invulnTimer > 0) {
      spawnFloatingText(player.x, player.y + 68, player.z, '闪避!', 'cold', false);
      return;
    }
    // Check AoE radius if non-direct
    if (!info.direct) {
      const d = Math.hypot(player.x - info.x, player.z - info.z);
      if (d > (info.radius || 100) + 18) return;
    }
    // Evasion / Acrobatics Dodge
    if (Math.random() * 100 < (playerStats.dodgeChance || 0)) {
      spawnFloatingText(player.x, player.y + 68, player.z, '闪避', 'cold', false);
      return;
    }

    let dmg = info.damage || 10;
    const type = info.damageType || 'physical';
    if (type === 'physical') {
      const red = playerStats.armour / (playerStats.armour + dmg * 5 + 30);
      dmg *= 1 - Math.min(0.75, red);
    } else if (type === 'fire') {
      dmg *= 1 - (playerStats.fireRes || 0) / 100;
    } else if (type === 'cold') {
      dmg *= 1 - (playerStats.coldRes || 0) / 100;
    } else if (type === 'lightning') {
      dmg *= 1 - (playerStats.lightningRes || 0) / 100;
    } else if (type === 'chaos') {
      dmg *= 1 - (playerStats.chaosRes || 0) / 100;
    }

    if (info.drainMana) {
      state.mana = Math.max(0, state.mana - info.drainMana);
    }
    if (info.corruptedBlood) {
      player.corruptedBloodTimer = 3.5;
    }

    const finalDmg = Math.max(0, Math.round(dmg));
    if (finalDmg <= 0) return;

    player.hurtTimer = 0.2;
    player.esDelayTimer = 3.0;
    addCameraShake(Math.min(0.4, finalDmg / Math.max(80, playerStats.maxLife) * 0.8));

    // Energy Shield absorbs damage first!
    let rem = finalDmg;
    if (state.es > 0) {
      const absorbed = Math.min(state.es, rem);
      state.es -= absorbed;
      rem -= absorbed;
    }
    if (rem > 0) {
      state.life = Math.max(0, state.life - rem);
    }

    spawnFloatingText(player.x, player.y + 66, player.z, `-${finalDmg}`, 'player_hit', false);

    if (state.life <= 0) {
      player.dead = true;
      player.deathTime = 0;
      audio?.play('pilot.takedown', { volume: 0.85 });
      ui.pushToast(`你被【${info.sourceName || '异界魔物'}】击败了！点击复活继续征战`, 'error', 5000);
    }
  }

  const enemyManager = createEnemyManager({
    scene,
    bridge,
    walkability,
    vfx,
    audio,
    onDamagePlayer: handleDamagePlayer,
    onFloatingText: spawnFloatingText,
    onCameraShake: addCameraShake,
    onToast: (msg, kind, ms) => ui.pushToast(msg, kind, ms),
    onShrineBuff: (shrineBuff) => {
      addBuff({
        id: `shrine_${shrineBuff.name}`,
        kind: 'shrine',
        name: shrineBuff.name,
        icon: shrineBuff.icon,
        color: shrineBuff.color,
        stats: shrineBuff.stats,
        moreDamageMult: shrineBuff.moreDamageMult,
        remaining: 25.0,
        duration: 25.0,
      });
    },
    onMonsterKilled: (m) => {
      if (!state) return;
      state.totalKills = (state.totalKills || 0) + 1;
      if (m.isBoss) state.bossKills = (state.bossKills || 0) + 1;

      // Grant XP
      grantXp(m.xpValue || 25);

      // Refill Flask charges on kill!
      const chargeGain = m.isBoss ? 30 : m.rarity === 'rare' ? 14 : m.rarity === 'magic' ? 6 : 3;
      for (const fl of (state.flasks || [])) {
        fl.charges = Math.min(fl.maxCharges || 60, (fl.charges || 0) + chargeGain);
      }

      // Unique Headhunter Ring (猎首星戒): steal Rare monster Archnemesis mods for 15s!
      if (playerStats?.uniqueEffects?.headhunter && m.rarity === 'rare' && m.mods?.length) {
        for (const rm of m.mods) {
          addBuff({
            id: `hh_${rm.id}`,
            kind: 'headhunter_mod',
            modId: rm.id,
            name: `猎首·${rm.name}`,
            icon: '💀',
            color: rm.color || '#f59e0b',
            remaining: 15.0,
            duration: 15.0,
          });
        }
        ui.pushToast(`猎首窃取词缀：${m.mods.map((x) => x.name).join('、')} (15秒)`, 'unique', 2800);
      }

      // Roll & spawn 3D ground loot drops!
      const totalIIR = (playerStats?.iir || 0) + (activeWaystone?.iirPct || 0);
      const drops = rollMonsterLoot(m, activeWaystone?.tier || 1, totalIIR);
      let playedHighChime = false;
      for (const d of drops) {
        spawnLootDrop(d, m.x, m.z);
        if (!playedHighChime && d.beamTier >= 2) {
          playedHighChime = true;
          audio?.play(d.beamTier >= 3 ? 'champion.levelup' : 'gold.gain', { volume: d.beamTier >= 3 ? 0.78 : 0.55 });
        }
      }
    },
  });

  const combat = createCombatEngine({
    scene,
    bridge,
    walkability,
    vfx,
    audio,
    enemyManager,
    onFloatingText: spawnFloatingText,
    onCameraShake: addCameraShake,
    onAddBuff: addBuff,
    onLeech: (lifeGain, manaGain) => {
      if (!state || player.dead) return;
      if (lifeGain >= 1) state.life = Math.min(playerStats.maxLife, state.life + Math.round(lifeGain));
      if (manaGain >= 1) state.mana = Math.min(playerStats.maxMana, state.mana + Math.round(manaGain));
    },
    onToast: (msg, kind, ms) => ui.pushToast(msg, kind, ms),
  });

  function castSkillSlot(slotIdx) {
    if (!state || !playerStats || player.dead) return false;
    const mouse = input.updateAimRaycast(camera, player.y, bridge.sceneToWorld);
    const aimX = mouse.validAim ? mouse.worldX : player.x + Math.cos(player.facing) * 260;
    const aimZ = mouse.validAim ? mouse.worldZ : player.z + Math.sin(player.facing) * 260;
    return combat.tryCastSlot(slotIdx, player, state, playerStats, aimX, aimZ);
  }

  function useFlask(idx) {
    if (!running || !state || !playerStats || player.dead || ui.isAnyModalOpen?.()) return false;
    const fl = state.flasks?.[idx];
    if (!fl) return false;
    const life = fl.kind === 'life';
    const resource = life ? 'life' : 'mana';
    const label = life ? '生命' : '法力';
    const max = life ? playerStats.maxLife : playerStats.maxMana;
    if (!life && playerStats.keystones?.bm) {
      ui.pushToast('祭血术已生效，无需使用蓝瓶', 'info', 1300);
      return false;
    }
    const current = state[resource];
    if (Math.round(current) >= max) {
      ui.pushToast(`${label}已满`, 'info', 1000);
      return false;
    }
    const cost = flaskCost(fl);
    if ((fl.charges || 0) < cost) {
      ui.pushToast(`${fl.name}充能不足！击杀怪物即可充能`, 'error', 1600);
      return false;
    }
    fl.charges -= cost;
    state[resource] = Math.min(max, current + flaskRecovery(fl, max));
    const gained = Math.round(state[resource]) - Math.round(current);
    spawnFloatingText(player.x, player.y + 68, player.z, `+${gained} ${label}`, life ? 'heal' : 'cold', false);
    vfx.spawnShockwave(player.x, player.y, player.z, 68, life ? 0xef4444 : 0x3b82f6, 0.32, 0.3);
    audio?.play('shop.buy', { volume: 0.55 });
    return true;
  }

  function triggerDodgeRoll() {
    if (!state || player.dead || player.rolling || player.rollCooldown > 0 || combat.isLeaping()) return false;
    const moveDir = input.getMoveDirection(camera);
    let rx = moveDir.dx;
    let rz = moveDir.dz;
    if (!moveDir.active) {
      const mouse = input.getMouse();
      if (mouse.validAim) {
        const dx = mouse.worldX - player.x;
        const dz = mouse.worldZ - player.z;
        const d = Math.hypot(dx, dz) || 1;
        rx = dx / d;
        rz = dz / d;
      } else {
        rx = Math.cos(player.facing);
        rz = Math.sin(player.facing);
      }
    }

    player.rolling = true;
    player.rollElapsed = 0;
    player.rollCooldown = player.rollCooldownTotal;
    player.invulnTimer = Math.max(player.invulnTimer, 0.38);
    player.rollDirX = rx;
    player.rollDirZ = rz;
    player.facing = Math.atan2(rz, rx);
    player.rollTrailAccum = 0;
    player.pendingLootId = null;

    audio?.play('blink', { volume: 0.65 });
    vfx.spawnDodgeTrail(player.x, player.y, player.z, 0x99e6ff);
    return true;
  }

  function quickInteract() {
    // Pick up closest ground loot within 220 units, or interact with portal
    let bestIdx = -1;
    let bestD = 220;
    for (let i = 0; i < lootDrops.length; i++) {
      const d = Math.hypot(lootDrops[i].x - player.x, lootDrops[i].z - player.z);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      collectLootDrop(bestIdx);
      return true;
    }
    const zStatus = enemyManager.getZoneStatus();
    if (zStatus.portalPos && Math.hypot(zStatus.portalPos.x - player.x, zStatus.portalPos.z - player.z) < 160) {
      ui.openPanel('map');
      return true;
    }
    return false;
  }

  const input = createInputManager(canvas, THREE, {
    onUserGesture: () => audio?.unlock(),
    onEscape: () => ui.handleEscape(),
    onTogglePanel: (panel) => {
      audio?.play('ui.click', { volume: 0.45 });
      if (panel === 'overlayMap') ui.toggleOverlayMap();
      else ui.togglePanel(panel);
    },
    onDodge: () => triggerDodgeRoll(),
    onUseFlask: (idx) => useFlask(idx),
    onQuickInteract: () => quickInteract(),
    onToggleLootLabels: () => {
      showLootLabels = !showLootLabels;
      ui.pushToast(showLootLabels ? '已显示地面战利品标签' : '已隐藏地面战利品标签', 'info', 1400);
    },
    onSkillPress: (slotIdx, isFresh) => {
      if (isFresh) castSkillSlot(slotIdx);
    },
  });

  function clearLoot() {
    for (const d of lootDrops) {
      d.visual.dispose();
    }
    lootDrops.length = 0;
  }

  function applyBiomeAtmosphere(waystone, mapMeta = null) {
    const biome = waystone?.biome;
    const atmo = mapMeta?.atmosphere || biome;
    if (!atmo) return;
    const fogCol = new THREE.Color(atmo.fogColor || '#141d2e');
    scene.background = fogCol;
    if (scene.fog) {
      scene.fog.color.copy(fogCol);
      scene.fog.density = Math.min(0.00042, (atmo.fogDensity || 0.006) * 0.045);
    } else {
      scene.fog = new THREE.FogExp2(fogCol, 0.00028);
    }
    if (world.lights?.sun && atmo.sunTint) {
      world.lights.sun.color.set(atmo.sunTint);
    }
    if (world.lights?.hemi && atmo.ambientTint) {
      world.lights.hemi.color.set(atmo.ambientTint);
    }
    if (world.lights) {
      const isIdx2 = activeMapId === 'index2';
      if (world.lights.sun) world.lights.sun.intensity = isIdx2 ? 1.08 : 2.05;
      if (world.lights.rim) world.lights.rim.intensity = isIdx2 ? 0.42 : 1.05;
      if (world.lights.hemi) world.lights.hemi.intensity = isIdx2 ? 0.68 : 1.18;
    }
  }

  function setupHeroRig(classId) {
    if (player.rig) {
      scene.remove(player.rig.root);
      player.rig.dispose?.();
      player.rig = null;
    }
    const cls = getClassById(classId);
    const rig = cls.pilotId === 'frostplume'
      ? createFrostArcher(THREE)
      : bridge.createHeroRig(cls.pilotId, { scale: 1.0, detail: 'mid' });
    scene.add(rig.root);
    player.rig = rig;
    player.heroRing = null;
  }

  function loadWaystoneMap(waystone, mapId = activeMapId) {
    activeWaystone = waystone || createWaystone(1, 'normal');
    activeMapId = mapId || activeMapId || 'index';
    const mapMeta = getMapById(activeMapId);

    if (activeMapId === 'index2') {
      if (!ashwake) {
        ashwake = buildAshwakeWorld();
        scene.add(ashwake.group);
      }
      if (world.root) world.root.visible = false;
      ashwake.group.visible = true;
      activeWalkability = ashwake;
    } else {
      if (world.root) world.root.visible = true;
      if (ashwake) ashwake.group.visible = false;
      activeWalkability = baseWalkability;
    }

    const spawn = (activeMapId === 'index2' && ashwake?.spawnPos) ? ashwake.spawnPos : (mapMeta.spawnPos || SPAWN_POS);
    clearLoot();
    combat.clear();
    vfx.clear();

    const safe = walkability.findNearestWalkable(spawn.x, spawn.z, 24);
    player.x = safe.x;
    player.z = safe.z;
    player.y = walkability.getHeight(player.x, player.z);
    player.facing = mapMeta.spawnFacing ?? (-Math.PI * 0.25);
    player.dead = false;
    player.rolling = false;
    player.attackTimer = player.castTimer = 0;
    player.invulnTimer = 2.0;
    player.pendingLootId = null;

    camTarget.set(player.x, player.y + 30, player.z);
    camPos.set(player.x, player.y + 460 * zoomFactor, player.z + 370 * zoomFactor);

    if (state && playerStats) {
      state.life = playerStats.maxLife;
      state.mana = playerStats.maxMana;
      state.es = playerStats.maxEs;
      for (const fl of (state.flasks || [])) fl.charges = fl.maxCharges || 60;
    }

    applyBiomeAtmosphere(activeWaystone, mapMeta);
    const summary = enemyManager.populateMap(
      activeWaystone,
      world.arenaData || baseWalkability.arenaData,
      activeMapId,
      activeMapId === 'index2' ? ashwake : null
    );

    vfx.spawnShockwave(player.x, player.y, player.z, 190, 0x5be8ff, 0.6, 0.45);
    audio?.setBgm('combat');
    ui.pushToast(
      `已踏入【${mapMeta.name}】· T${activeWaystone.tier} ${activeWaystone.zoneName} · 魔物 ${summary.totalMonsters} 只 · 稀有 ${summary.rareCount} · 首领 ${summary.bossCount}`,
      'levelup',
      4200
    );
    return summary;
  }

  function startSession(charState, waystone = null, mapId = 'index') {
    state = charState;
    activeMapId = mapId || 'index';
    recomputeStats();
    setupHeroRig(state.classId);
    loadWaystoneMap(waystone || state.waystones?.[0] || createWaystone(1, 'normal'), activeMapId);
    input.setEnabled(true);
    running = true;
    lastTs = performance.now();
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function respawnPlayer() {
    if (!state || !playerStats) return;
    const spawn = (activeMapId === 'index2' && ashwake?.spawnPos) ? ashwake.spawnPos : SPAWN_POS;
    const safe = walkability.findNearestWalkable(spawn.x, spawn.z, 24);
    player.x = safe.x;
    player.z = safe.z;
    player.y = walkability.getHeight(player.x, player.z);
    player.dead = false;
    player.deathTime = 0;
    player.invulnTimer = 2.5;
    state.life = playerStats.maxLife;
    state.mana = playerStats.maxMana;
    state.es = playerStats.maxEs;
    vfx.spawnShockwave(player.x, player.y, player.z, 150, 0x38bdf8, 0.45, 0.4);
    ui.pushToast('已在传送阵复活，继续清理异界魔物！', 'info', 2500);
  }

  function requestPickupLoot(lootId) {
    const idx = lootDrops.findIndex((d) => d.id === lootId);
    if (idx < 0) return;
    const drop = lootDrops[idx];
    const dist = Math.hypot(drop.x - player.x, drop.z - player.z);
    if (dist <= 155) {
      collectLootDrop(idx);
    } else {
      player.pendingLootId = lootId;
      input.setClickMoveTarget(drop.x, drop.z);
    }
  }

  function updatePlayer(dt, t) {
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    if (player.rollCooldown > 0) player.rollCooldown = Math.max(0, player.rollCooldown - dt);
    if (player.attackTimer > 0) player.attackTimer = Math.max(0, player.attackTimer - dt);
    if (player.castTimer > 0) player.castTimer = Math.max(0, player.castTimer - dt);

    // Tick temporary buffs
    if (state.buffs && state.buffs.length > 0) {
      let expired = false;
      for (let i = state.buffs.length - 1; i >= 0; i--) {
        state.buffs[i].remaining -= dt;
        if (state.buffs[i].remaining <= 0) {
          state.buffs.splice(i, 1);
          expired = true;
        }
      }
      if (expired) recomputeStats();
    }

    if (player.dead) {
      player.deathTime += dt;
      player.rig?.update(dt, { dead: true, deathTime: player.deathTime, facing: player.facing });
      return;
    }

    // Regen Life, Mana, and Energy Shield recharge
    state.life = Math.min(playerStats.maxLife, state.life + (playerStats.lifeRegen || 3.5) * dt);
    state.mana = Math.min(playerStats.maxMana, state.mana + (playerStats.manaRegen || 7.5) * dt);
    if (player.esDelayTimer > 0) {
      player.esDelayTimer -= dt;
    } else if (playerStats.maxEs > 0 && state.es < playerStats.maxEs) {
      state.es = Math.min(playerStats.maxEs, state.es + (playerStats.esRechargeRate || 30) * dt);
    }

    // Corrupted Blood DoT on player
    if (player.corruptedBloodTimer > 0) {
      player.corruptedBloodTimer -= dt;
      player.corruptedBloodTick += dt;
      if (player.corruptedBloodTick >= 0.6) {
        player.corruptedBloodTick = 0;
        handleDamagePlayer({ direct: true, damage: Math.max(4, Math.round(playerStats.maxLife * 0.03)), damageType: 'chaos', sourceName: '腐化之血' });
      }
    }

    // Check buffered dodge roll
    if (input.consumeDodgeBuffer()) {
      triggerDodgeRoll();
    }

    const baseSpeed = (playerStats.moveSpeed || 6.2) * UNIT_SCALE;
    const prevX = player.x, prevZ = player.z;
    player.moving = false;

    if (combat.isLeaping()) {
      // Position driven by combat leap arc
      player.moving = true;
    } else if (player.rolling) {
      player.rollElapsed += dt;
      const rollSpeed = baseSpeed * 2.35;
      const clamped = walkability.clampWalkable(
        player.x + player.rollDirX * rollSpeed * dt,
        player.z + player.rollDirZ * rollSpeed * dt,
        player.x,
        player.z,
        16
      );
      player.x = clamped.x;
      player.z = clamped.z;
      player.y = walkability.getHeight(player.x, player.z);
      player.moving = true;

      player.rollTrailAccum += dt;
      if (player.rollTrailAccum >= 0.11) {
        player.rollTrailAccum = 0;
        vfx.spawnDodgeTrail(player.x, player.y, player.z, 0x99e6ff);
      }

      if (player.rollElapsed >= player.rollDuration) {
        player.rolling = false;
      }
    } else {
      // WASD dual-stick movement OR click-to-move
      const move = input.getMoveDirection(camera);
      if (move.active) {
        player.pendingLootId = null;
        const clamped = walkability.clampWalkable(
          player.x + move.dx * baseSpeed * dt,
          player.z + move.dz * baseSpeed * dt,
          player.x,
          player.z,
          16
        );
        player.x = clamped.x;
        player.z = clamped.z;
        player.y = walkability.getHeight(player.x, player.z);
        player.moving = true;

        if (player.attackTimer <= 0 && player.castTimer <= 0) {
          player.facing = Math.atan2(move.dz, move.dx);
        }
      } else {
        const cm = input.getClickMoveTarget();
        if (cm) {
          const dx = cm.x - player.x;
          const dz = cm.z - player.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 42) {
            input.clearClickMoveTarget();
            if (player.pendingLootId) {
              const idx = lootDrops.findIndex((d) => d.id === player.pendingLootId);
              if (idx >= 0) collectLootDrop(idx);
              player.pendingLootId = null;
            }
          } else {
            const clamped = walkability.clampWalkable(
              player.x + (dx / dist) * baseSpeed * dt,
              player.z + (dz / dist) * baseSpeed * dt,
              player.x,
              player.z,
              16
            );
            player.x = clamped.x;
            player.z = clamped.z;
            player.y = walkability.getHeight(player.x, player.z);
            if (!player.rig?.strafe || player.attackTimer <= 0) player.facing = Math.atan2(dz, dx);
            player.moving = true;
          }
        }
      }

      // Keep the upper body on target while the legs follow the actual movement.
      if (player.rig?.strafe && player.attackTimer <= 0 && player.castTimer <= 0) {
        const mouse = input.getMouse();
        const dx = mouse.worldX - player.x, dz = mouse.worldZ - player.z;
        if (mouse.inside && mouse.validAim && Math.hypot(dx, dz) > 12) {
          player.facing = Math.atan2(dz, dx);
        }
      }

      // Continuous hold-to-cast for held skills (LMB/RMB/Q/T/E/R)
      const heldSlot = input.getHeldSkillSlot();
      if (heldSlot >= 0) {
        castSkillSlot(heldSlot);
      }
    }

    // Water wake ripples when wading through the central Aster Reach river
    if (player.moving && walkability.isWater?.(player.x, player.z)) {
      world.addWaterWake?.('hero', player.x, player.z, t, 1.0);
    }

    // Update Hero 3D rig
    if (player.rig) {
      const dx = player.x - prevX, dz = player.z - prevZ;
      const distance = Math.hypot(dx, dz);
      player.rig.root.position.set(player.x, player.y, player.z);
      player.rig.update(dt, {
        moving: player.moving && distance > 0.001,
        moveX: distance ? dx / distance : 0,
        moveZ: distance ? dz / distance : 0,
        shotStyle: player.shotStyle,
        speed: baseSpeed / 150,
        attacking: player.attackTimer > 0,
        attackPhase: player.attackTimer > 0 ? 1 - player.attackTimer / player.attackTotal : 0,
        casting: player.castTimer > 0,
        castPhase: player.castTimer > 0 ? 1 - player.castTimer / player.castTotal : 0,
        castKey: player.castKey,
        rolling: player.rolling,
        rollPhase: player.rolling ? player.rollElapsed / player.rollDuration : 0,
        dead: false,
        hurt: player.hurtTimer > 0,
        facing: player.facing,
        lowHp: state.life / Math.max(1, playerStats.maxLife) < 0.25,
      });
    }
  }

  function updateLoot(dt, t) {
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      const d = lootDrops[i];
      d.age = (d.age || 0) + dt;

      // Auto-pickup gold (brief drop settle, then magnet-pull within 380 units)
      if (d.kind === 'gold' && !player.dead && d.age > 0.14) {
        const dx = player.x - d.x;
        const dz = player.z - d.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 95) {
          if (player.pendingLootId === d.id) player.pendingLootId = null;
          collectLootDrop(i);
          continue;
        }
        if (dist <= 380) {
          const pull = Math.min(dist, 820 * dt);
          d.x += (dx / dist) * pull;
          d.z += (dz / dist) * pull;
          d.y = walkability.getHeight(d.x, d.z) + Math.min(26, (1 - dist / 380) * 26);
        }
      }

      d.visual.group.position.set(d.x, d.y, d.z);
      if (d.visual.model) {
        const { mesh, shadow, phase, lean, height } = d.visual.model;
        let flight = 0;
        if (d.arcElapsed < d.arcDuration) {
          d.arcElapsed = Math.min(d.arcDuration, d.arcElapsed + dt);
          flight = 1 - d.arcElapsed / d.arcDuration;
          d.visual.group.visible = true;
          if (!flight) applyLootBeamVisibility(d);
        }
        const lift = 1.8 * (1 + Math.sin(t * 2.3 + phase));
        const arc = 175 * flight * (1 - flight);
        mesh.position.set((d.startX - d.x) * flight,
          height + lift + (d.startY - d.y - height) * flight + arc,
          (d.startZ - d.z) * flight);
        mesh.rotation.set(-0.52 + 0.08 * Math.cos(t * 1.7 + phase) + flight * 3.8,
          Math.sin(t * 1.18 + phase) * 0.66 + flight * 2.5, lean + 0.09 * Math.cos(t + phase), 'XYZ');
        shadow.position.set(mesh.position.x, 1.5, mesh.position.z);
        shadow.material.opacity = 0.93 - lift * 0.04 - arc * 0.014;
      }
      d.visual.core.position.y = 10;

      const yaw = Math.atan2(
        camera.position.x - d.visual.group.position.x,
        camera.position.z - d.visual.group.position.z
      );

      if (d.visual.beam?.visible) {
        d.visual.beam.rotation.y = yaw;

        const meta = d.visual.beamMeta;
        if (meta) {
          const wWave = 1 + Math.sin(t * 3.2 + i * 1.7) * 0.07;
          const hWave = 1 + Math.sin(t * 2.5 + i * 1.1) * 0.035;
          const curH = meta.beamHeight * hWave;
          d.visual.beam.scale.set(meta.baseWidth * wWave, curH, 1);
          // Start the shaft just behind the top of the solid drop, keeping the
          // blade, sockets and gem faces unobscured at the gameplay camera angle.
          const raised = d.visual.model ? d.visual.model.height + 8 : 0;
          const back = d.visual.model ? -5 : 0;
          d.visual.beam.position.set(0, curH * 0.46 + raised, back);

          if (meta.beamPulse) {
            meta.beamPulse.rotation.y = yaw;
            const pWave = 1 + Math.sin(t * 4.5 + i) * 0.18;
            meta.beamPulse.scale.set(meta.baseWidth * 0.42 * pWave, curH * 0.96, 1);
            meta.beamPulse.position.copy(d.visual.beam.position);
            meta.pulseMat.opacity = 0.36 + Math.sin(t * 5.2 + i * 1.3) * 0.22;
          }

          if (meta.baseGlow) {
            const gScale = meta.glowSize * (1 + Math.sin(t * 3.8 + i) * 0.08);
            meta.baseGlow.scale.set(gScale, gScale, 1);
            meta.baseGlowMat.opacity = 0.55 + Math.sin(t * 3.8 + i) * 0.1;
          }

          if (meta.motes) {
            for (const m of meta.motes) {
              const phase = ((t * 0.62 + m.phaseOffset + i * 0.13) % 1 + 1) % 1;
              const sway = Math.sin(t * 3.4 + m.swayPhase) * 6;
              m.mesh.position.set(
                Math.cos(yaw) * sway,
                raised + 12 + phase * (meta.beamHeight * 0.82),
                back - Math.sin(yaw) * sway
              );
              const s = Math.sin(phase * Math.PI) * 2.2 + 0.25;
              m.mesh.scale.set(s, s * 1.65, s);
              m.mesh.rotation.z = Math.PI / 4;
              m.mesh.rotation.y = t * 2.5 + m.swayPhase;
              m.mat.opacity = Math.sin(phase * Math.PI) * 0.92;
            }
          }
        }
      }
    }
  }

  function updateCamera(dt) {
    // Mouse wheel zoom
    const wDelta = input.consumeWheelDelta();
    if (wDelta !== 0) {
      zoomFactor = Math.max(0.62, Math.min(1.58, zoomFactor + wDelta * 0.1));
    }

    const desiredTargetX = player.x;
    const desiredTargetY = player.y + 28;
    const desiredTargetZ = player.z;

    const lerpRate = 1 - Math.exp(-9.5 * dt);
    camTarget.x += (desiredTargetX - camTarget.x) * lerpRate;
    camTarget.y += (desiredTargetY - camTarget.y) * lerpRate;
    camTarget.z += (desiredTargetZ - camTarget.z) * lerpRate;

    const offY = 470 * zoomFactor;
    const offZ = 375 * zoomFactor;

    let shakeX = 0;
    let shakeY = 0;
    let shakeZ = 0;
    if (gmNoShake) shakeTrauma = 0;
    if (shakeTrauma > 0) {
      const s = shakeTrauma * shakeTrauma * 22;
      shakeX = (Math.random() - 0.5) * 2 * s;
      shakeY = (Math.random() - 0.5) * 1.4 * s;
      shakeZ = (Math.random() - 0.5) * 2 * s;
      shakeTrauma = Math.max(0, shakeTrauma - dt * 2.1);
    }

    camPos.set(camTarget.x + shakeX, camTarget.y + offY + shakeY, camTarget.z + offZ + shakeZ);
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
  }

  function buildSnapshot() {
    const cds = combat.getSlotCooldowns();
    const skillSlotsSnap = state.skillSlots.map((slot, idx) => {
      const computed = slot.skillId
        ? computeEffectiveSkill(slot.skillId, slot.level || 1, slot.supports || [], playerStats)
        : null;
      return {
        ...slot,
        computed,
        cooldownRemaining: cds.remaining[idx] || 0,
        cooldownTotal: cds.total[idx] || 0.5,
      };
    });

    const zStatus = enemyManager.getZoneStatus();
    const boss = enemyManager.getActiveBoss(player.x, player.z);
    const activeTarget = hoveredMonster && !hoveredMonster.dead
      ? hoveredMonster
      : (lastTargetMonster && !lastTargetMonster.dead && lastTargetTimer > 0 ? lastTargetMonster : null);

    // Project nearby ground loot labels
    const lootSnap = [];
    if (showLootLabels) {
      for (const d of lootDrops) {
        if (Math.hypot(d.x - player.x, d.z - player.z) > 950) continue;
        if (d.arcElapsed < d.arcDuration) continue;
        const proj = projectToScreen(d.x, d.y + (d.visual.model ? 0 : 12), d.z);
        if (!proj.onScreen) continue;
        lootSnap.push({
          id: d.id,
          kind: d.kind,
          label: d.label,
          rarity: d.rarity,
          x: d.x,
          z: d.z,
          screenX: proj.screenX,
          screenY: proj.screenY,
          onScreen: proj.onScreen,
          item: d.item,
          currencyId: d.currencyId,
          amount: d.amount,
          gemId: d.gemId,
          waystone: d.waystone,
        });
      }
    }

    const minimapMonsters = enemyManager.monsters
      .filter((m) => !m.dead)
      .map((m) => ({ x: m.x, z: m.z, rarity: m.isBoss ? 'unique' : m.rarity, hp: m.hp, dead: false }));

    const minimapShrines = enemyManager.shrines.map((s) => ({
      x: s.x,
      z: s.z,
      active: s.active,
      completed: s.completed,
    }));

    const cls = getClassById(state.classId);

    return {
      player: {
        x: player.x,
        z: player.z,
        facing: player.facing,
        hp: Math.round(state.life),
        maxHp: playerStats.maxLife,
        mp: Math.round(state.mana),
        maxMp: playerStats.maxMana,
        es: Math.round(state.es),
        maxEs: playerStats.maxEs,
        level: state.level,
        xp: state.xp,
        xpToNext: xpForLevel(state.level),
        gold: state.gold,
        passivePoints: state.passivePoints,
        classId: state.classId,
        className: cls.name,
        rollCooldown: player.rollCooldown,
        rollCooldownTotal: player.rollCooldownTotal,
        dead: player.dead,
      },
      stats: playerStats,
      flasks: state.flasks,
      skillSlots: skillSlotsSnap,
      equipment: state.equipment,
      inventory: state.inventory,
      stash: state.stash,
      currencies: state.currencies,
      ownedActiveSkills: state.ownedActiveSkills,
      ownedSupportGems: state.ownedSupportGems,
      allocatedPassives: state.allocatedPassives,
      waystones: state.waystones,
      buffs: state.buffs || [],
      zone: {
        mapId: activeMapId,
        tier: activeWaystone?.tier || 1,
        name: activeMapId === 'index2' ? '烬醒古港 · Index2' : (activeWaystone?.zoneName || '裂星外苑'),
        monsterLevel: activeWaystone?.monsterLevel || 1,
        raresRemaining: zStatus.raresRemaining,
        bossesRemaining: zStatus.bossesRemaining,
        cleared: zStatus.cleared,
        escalationStage: zStatus.escalationStage || 1,
      },
      mapWidth: activeMapId === 'index2' && ashwake ? ashwake.mapWidth : 3840,
      mapDepth: activeMapId === 'index2' && ashwake ? ashwake.mapDepth : 3840,
      minimapImage: activeMapId === 'index2' && ashwake ? ashwake.minimapCanvas : null,
      gmGodMode,
      gmNoShake,
      boss: boss
        ? {
            id: boss.id,
            name: boss.name,
            subtitle: boss.subtitle || '异界首领',
            hp: Math.round(boss.hp),
            maxHp: boss.maxHp,
            stagger: Math.round(boss.stagger),
            maxStagger: boss.maxStagger,
            staggered: boss.staggered,
            mods: boss.mods,
          }
        : null,
      targetEnemy: activeTarget && !activeTarget.isBoss
        ? {
            id: activeTarget.id,
            name: activeTarget.name,
            rarity: activeTarget.rarity,
            hp: Math.round(activeTarget.hp),
            maxHp: activeTarget.maxHp,
            stagger: Math.round(activeTarget.stagger),
            maxStagger: activeTarget.maxStagger,
            staggered: activeTarget.staggered,
            mods: activeTarget.mods,
          }
        : null,
      loot: lootSnap,
      minimapMonsters,
      minimapShrines,
      worldSize: bridge.WORLD_SIZE || 3840,
      muted: audio?.isMuted?.() || false,
    };
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    elapsedTime += dt;

    if (!running || !state) {
      // Gentle atmospheric flyover camera on title screen!
      const angle = elapsedTime * 0.08;
      const cx = 1920 + Math.cos(angle) * 520;
      const cz = 1920 + Math.sin(angle) * 520;
      camera.position.set(cx, 620, cz + 460);
      camera.lookAt(1920, 40, 1920);
      world.update?.(dt, elapsedTime, camera, { x: 1920, y: 0, z: 1920 });
      renderer.render(scene, camera);
      return;
    }

    input.setModalBlocking(ui.isAnyModalOpen?.() || false);
    input.updateAimRaycast(camera, player.y, bridge.sceneToWorld);

    // Track hovered monster under cursor for nameplate
    const mouse = input.getMouse();
    hoveredMonster = mouse.validAim ? enemyManager.findHoveredMonster(mouse.worldX, mouse.worldZ, 85) : null;
    if (hoveredMonster) {
      lastTargetMonster = hoveredMonster;
      lastTargetTimer = 3.0;
    } else if (lastTargetTimer > 0) {
      lastTargetTimer -= dt;
    }

    updatePlayer(dt, elapsedTime);
    combat.update(dt, elapsedTime, player);
    enemyManager.update(dt, elapsedTime, player, combat.minions);
    updateLoot(dt, elapsedTime);
    if (gmGodMode && state && !player.dead) {
      state.life = playerStats.maxLife;
      state.mana = playerStats.maxMana;
      state.es = playerStats.maxEs;
    }
    vfx.update(dt);
    updateCamera(dt);

    if (activeMapId === 'index2' && ashwake) {
      ashwake.update(elapsedTime);
    } else {
      world.update?.(dt, elapsedTime, camera, { x: player.x, y: player.y, z: player.z });
    }
    renderer.render(scene, camera);

    const snapshot = buildSnapshot();
    ui.update(snapshot, dt);

    // Periodic autosave every 15s
    saveTimer += dt;
    if (saveTimer >= 15) {
      saveTimer = 0;
      onSaveRequested?.();
    }
  }

  function onResize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', onResize);

  // Start rendering the 3D Aster Reach background immediately so title screen sits over live 3D world!
  lastTs = performance.now();
  rafId = requestAnimationFrame(tick);

  return {
    startSession,
    loadWaystoneMap,
    setBeamSettings,
    respawnPlayer,
    recomputeStats,
    castSkillSlot,
    useFlask,
    triggerDodgeRoll,
    requestPickupLoot,
    buildSnapshot,
    spawnTestLootNearPlayer() {
      if (!state) return 0;
      const drops = rollMonsterLoot({ rarity: 'rare', level: Math.max(3, state.level + 2) }, activeWaystone?.tier || 1, 150);
      for (const d of drops) spawnLootDrop(d, player.x + 70, player.z - 50);
      return drops.length;
    },
    teleportToBoss() {
      const boss = enemyManager.getFirstLivingBoss();
      if (!boss) return null;
      const safe = walkability.findNearestWalkable(boss.x - 190, boss.z + 190, 22);
      player.x = safe.x;
      player.z = safe.z;
      player.y = walkability.getHeight(player.x, player.z);
      boss.aggroed = true;
      vfx.spawnShockwave(player.x, player.y, player.z, 130, 0x38bdf8, 0.4, 0.35);
      return { bossId: boss.id, bossName: boss.name, x: boss.x, z: boss.z };
    },
    teleportToNearestPack() {
      let best = null;
      let bestD = Infinity;
      for (const m of enemyManager.monsters) {
        if (m.dead) continue;
        const d = Math.hypot(m.x - player.x, m.z - player.z);
        if (d < bestD) {
          bestD = d;
          best = m;
        }
      }
      if (!best) return null;
      const safe = walkability.findNearestWalkable(best.x - 140, best.z + 120, 20);
      player.x = safe.x;
      player.z = safe.z;
      player.y = walkability.getHeight(player.x, player.z);
      return { monsterId: best.id, name: best.name, x: best.x, z: best.z };
    },
    getDebugInfo() {
      const z = enemyManager.getZoneStatus();
      return {
        running,
        player: { x: Math.round(player.x), y: Math.round(player.y), z: Math.round(player.z), dead: player.dead, hp: state?.life, maxHp: playerStats?.maxLife, mp: state?.mana, maxMp: playerStats?.maxMana, level: state?.level, gold: state?.gold, passivePoints: state?.passivePoints },
        waystone: activeWaystone ? { tier: activeWaystone.tier, name: activeWaystone.zoneName, monsterLevel: activeWaystone.monsterLevel } : null,
        zone: z,
        lootCount: lootDrops.length,
        minionCount: combat.minions.length,
        stats: playerStats,
      };
    },
    gmAction(action, payload = {}) {
      if (!state) return false;
      switch (action) {
        case 'fullRestore': {
          player.dead = false;
          state.life = playerStats.maxLife;
          state.mana = playerStats.maxMana;
          state.es = playerStats.maxEs;
          for (const f of state.flasks || []) f.charges = f.maxCharges;
          ui.pushToast('GM：生命 / 魔力 / 护盾 / 药剂已回满', 'info', 1800);
          break;
        }
        case 'levelUp': {
          const steps = Math.max(1, Math.min(20, Number(payload.levels) || 1));
          for (let i = 0; i < steps; i++) {
            grantXp(xpForLevel(state.level));
          }
          ui.pushToast(`GM：角色提升 ${steps} 级 (当前 Lv.${state.level})`, 'unique', 2000);
          break;
        }
        case 'addGold': {
          const amt = Number(payload.amount) || 10000;
          state.gold = (state.gold || 0) + amt;
          ui.pushToast(`GM：获得 +${amt} 星币`, 'info', 1800);
          break;
        }
        case 'addCurrencies': {
          const amt = Number(payload.amount) || 20;
          state.currencies = state.currencies || {};
          for (const k of Object.keys(CURRENCY_BY_ID)) {
            state.currencies[k] = (state.currencies[k] || 0) + amt;
          }
          ui.pushToast(`GM：全通货 +${amt}`, 'rare', 2000);
          break;
        }
        case 'spawnLoot': {
          const drops = rollMonsterLoot({ isBoss: true, level: (activeWaystone?.monsterLevel || 1) + 5 }, activeWaystone, 200);
          for (const drop of drops) spawnLootDrop(drop, player.x, player.z);
          ui.pushToast(`GM：已在脚下生成 ${drops.length} 件战利品`, 'unique', 2000);
          break;
        }
        case 'gearShowcase': {
          gearShowcase().forEach((item, i) => {
            const col = i % 6, row = Math.floor(i / 6);
            spawnLootDrop(makeEquipmentDrop(item), player.x, player.z, {
              x: player.x + (col - 2.5) * 84,
              z: player.z + [-174, -68, 51, 142][row],
            });
          });
          break;
        }
        case 'spawnWaystone': {
          const tier = Math.max(1, Math.min(10, Number(payload.tier) || (activeWaystone?.tier || 1) + 1));
          const ws = createWaystone(tier, 'rare');
          state.waystones = state.waystones || [];
          state.waystones.push(ws);
          if (tier > (state.highestWaystoneTier || 1)) state.highestWaystoneTier = tier;
          ui.pushToast(`GM：已获得 ${ws.name}`, 'rare', 2000);
          break;
        }
        case 'spawnPack': {
          enemyManager.spawnGmPack(player.x, player.z, payload.rarity || 'rare');
          ui.pushToast('GM：已在附近刷出精英怪群', 'warning', 1800);
          break;
        }
        case 'spawnBoss': {
          enemyManager.spawnGmBoss(player.x, player.z);
          ui.pushToast('GM：已召唤异界首领！', 'unique', 2200);
          break;
        }
        case 'killAll': {
          const n = enemyManager.killAllMonsters();
          ui.pushToast(`GM：已清场 ${n} 只怪物`, 'info', 1800);
          break;
        }
        case 'bumpEscalation': {
          const stage = enemyManager.bumpEscalation(1);
          enemyManager.spawnGmPack(player.x, player.z, 'rare');
          ui.pushToast(`GM：怪物侵蚀等级提升至 Lv.${stage}`, 'warning', 2000);
          break;
        }
        case 'toggleGodMode': {
          gmGodMode = !gmGodMode;
          if (gmGodMode) {
            state.life = playerStats.maxLife;
            state.mana = playerStats.maxMana;
            state.es = playerStats.maxEs;
          }
          ui.pushToast(`GM：无敌 & 无限魔力 ${gmGodMode ? '已开启' : '已关闭'}`, gmGodMode ? 'unique' : 'info', 2000);
          break;
        }
        case 'toggleNoShake': {
          gmNoShake = !gmNoShake;
          if (gmNoShake) shakeTrauma = 0;
          ui.pushToast(`GM：画面抖动已${gmNoShake ? '关闭' : '开启'}`, 'info', 1800);
          break;
        }
        case 'dropGodlikeGear': {
          const weaponByClass = {
            vesk: 'uniq_starfall_axe',
            sola: 'uniq_firestorm_staff',
            kiri: 'uniq_windripper_bow',
            nix: 'uniq_void_scepter',
          };
          const helmByClass = {
            vesk: 'uniq_abyssus_helm',
            sola: 'uniq_crown_of_eyes',
            kiri: 'uniq_crown_of_eyes',
            nix: 'uniq_crown_of_eyes',
          };
          const bodyByClass = {
            vesk: 'uniq_kaom_heart',
            sola: 'uniq_shavronne_robe',
            kiri: 'uniq_kaom_heart',
            nix: 'uniq_shavronne_robe',
          };
          const clsId = state.classId || 'vesk';
          const items = [
            generateItem({ ilvl: 85, uniqueId: weaponByClass[clsId] || 'uniq_starfall_axe' }),
            generateItem({ ilvl: 85, uniqueId: helmByClass[clsId] || 'uniq_crown_of_eyes' }),
            generateItem({ ilvl: 85, uniqueId: bodyByClass[clsId] || 'uniq_kaom_heart' }),
            generateItem({ ilvl: 85, uniqueId: 'uniq_seven_league' }),
            generateItem({ ilvl: 85, uniqueId: 'uniq_headhunter_ring' }),
            generateItem({ ilvl: 85, uniqueId: 'uniq_chaos_heart' }),
          ];
          for (const it of items) {
            spawnLootDrop(makeEquipmentDrop(it), player.x, player.z);
          }
          ui.pushToast(`GM：已在脚下掉落 ${items.length} 件极品暗金装备！`, 'unique', 2200);
          break;
        }
        case 'equipGmOneShot': {
          const gmWpn = generateItem({ ilvl: 85, pinkId: 'pink_gm_oneshot' });
          state.equipment.weapon = gmWpn;
          recomputeStats();
          audio?.play('champion.levelup', { volume: 0.9 });
          ui.pushToast('⚡ 已穿戴【GM裁决·一念灭世神器】— 命中即秒杀！', 'mythic', 3200);
          break;
        }
        case 'giveGmOneShot': {
          const gmWpn = generateItem({ ilvl: 85, pinkId: 'pink_gm_oneshot' });
          if (canStore(state.inventory, gmWpn)) {
            state.inventory.push(gmWpn);
            ui.pushToast('⚡ 已将【GM裁决·一念灭世神器】放入背包！', 'mythic', 2800);
          } else {
            spawnLootDrop(makeEquipmentDrop(gmWpn), player.x, player.z);
            ui.pushToast('⚡ 背包已满，已将 GM 秒杀神器掉落在脚下！', 'mythic', 2800);
          }
          audio?.play('champion.levelup', { volume: 0.85 });
          break;
        }
        case 'dropMythicGear': {
          const weaponByClass = {
            vesk: 'myth_thunder_god_blade',
            sola: 'myth_bloodmoon_staff',
            kiri: 'myth_scarlet_tempest_bow',
            nix: 'myth_void_oblivion_scepter',
          };
          const clsId = state.classId || 'vesk';
          const items = [
            generateItem({ ilvl: 85, mythicId: weaponByClass[clsId] || 'myth_thunder_god_blade' }),
            generateItem({ ilvl: 85, mythicId: clsId === 'nix' ? 'myth_void_abyss_crown' : 'myth_storm_eye_helm' }),
            generateItem({ ilvl: 85, mythicId: clsId === 'nix' ? 'myth_void_shroud_robe' : 'myth_tempest_warplate' }),
            generateItem({ ilvl: 85, mythicId: clsId === 'nix' ? 'myth_void_stride_boots' : 'myth_flash_step_greaves' }),
            generateItem({ ilvl: 85, mythicId: clsId === 'nix' ? 'myth_void_eternal_ring' : 'myth_overload_band' }),
            generateItem({ ilvl: 85, mythicId: clsId === 'nix' ? 'myth_void_nexus_amulet' : 'myth_astral_core_amulet' }),
          ];
          for (const it of items) {
            spawnLootDrop(makeEquipmentDrop(it), player.x, player.z);
          }
          ui.pushToast(`GM：已在脚下掉落 ${items.length} 件顶级赤红神话装备！`, 'mythic', 2400);
          break;
        }
        case 'equipMythicGear': {
          const clsId = state.classId || 'vesk';
          const setByClass = {
            vesk: {
              weapon: 'myth_thunder_god_blade',
              helmet: 'myth_storm_eye_helm',
              body: 'myth_tempest_warplate',
              boots: 'myth_flash_step_greaves',
              ring: 'myth_overload_band',
              amulet: 'myth_astral_core_amulet',
            },
            sola: {
              weapon: 'myth_bloodmoon_staff',
              helmet: 'myth_void_abyss_crown',
              body: 'myth_void_shroud_robe',
              boots: 'myth_flash_step_greaves',
              ring: 'myth_overload_band',
              amulet: 'myth_astral_core_amulet',
            },
            kiri: {
              weapon: 'myth_scarlet_tempest_bow',
              helmet: 'myth_storm_eye_helm',
              body: 'myth_tempest_warplate',
              boots: 'myth_flash_step_greaves',
              ring: 'myth_overload_band',
              amulet: 'myth_astral_core_amulet',
            },
            nix: {
              weapon: 'myth_void_oblivion_scepter',
              helmet: 'myth_void_abyss_crown',
              body: 'myth_void_shroud_robe',
              boots: 'myth_void_stride_boots',
              ring: 'myth_void_eternal_ring',
              amulet: 'myth_void_nexus_amulet',
            },
          };
          const chosen = setByClass[clsId] || setByClass.vesk;
          state.equipment = state.equipment || {};
          for (const [slot, mId] of Object.entries(chosen)) {
            state.equipment[slot] = generateItem({ ilvl: 85, mythicId: mId });
          }
          recomputeStats();
          state.life = playerStats.maxLife;
          state.mana = playerStats.maxMana;
          state.es = playerStats.maxEs;
          ui.pushToast('GM：已一键穿戴顶级赤红神话套装！', 'mythic', 2400);
          break;
        }
        case 'equipGodlikeGear': {
          const weaponByClass = {
            vesk: 'uniq_starfall_axe',
            sola: 'uniq_firestorm_staff',
            kiri: 'uniq_windripper_bow',
            nix: 'uniq_void_scepter',
          };
          const helmByClass = {
            vesk: 'uniq_abyssus_helm',
            sola: 'uniq_crown_of_eyes',
            kiri: 'uniq_crown_of_eyes',
            nix: 'uniq_crown_of_eyes',
          };
          const bodyByClass = {
            vesk: 'uniq_kaom_heart',
            sola: 'uniq_shavronne_robe',
            kiri: 'uniq_kaom_heart',
            nix: 'uniq_shavronne_robe',
          };
          const clsId = state.classId || 'vesk';
          state.equipment = state.equipment || {};
          state.equipment.weapon = generateItem({ ilvl: 85, uniqueId: weaponByClass[clsId] || 'uniq_starfall_axe' });
          state.equipment.helmet = generateItem({ ilvl: 85, uniqueId: helmByClass[clsId] || 'uniq_crown_of_eyes' });
          state.equipment.body = generateItem({ ilvl: 85, uniqueId: bodyByClass[clsId] || 'uniq_kaom_heart' });
          state.equipment.boots = generateItem({ ilvl: 85, uniqueId: 'uniq_seven_league' });
          state.equipment.ring = generateItem({ ilvl: 85, uniqueId: clsId === 'sola' ? 'uniq_astra_signet' : 'uniq_headhunter_ring' });
          state.equipment.amulet = generateItem({ ilvl: 85, uniqueId: 'uniq_chaos_heart' });
          recomputeStats();
          state.life = playerStats.maxLife;
          state.mana = playerStats.maxMana;
          state.es = playerStats.maxEs;
          audio?.play('champion.levelup', { volume: 0.6 });
          ui.pushToast('GM：已一键穿戴全套极品暗金神装！', 'unique', 2200);
          break;
        }
        default:
          return false;
      }
      ui.forcePanelRefresh?.(buildSnapshot());
      onSaveRequested?.();
      return true;
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      input.destroy();
      clearLoot();
      combat.clear();
      enemyManager.clearAll();
      player.rig?.dispose();
      vfx.dispose();
      renderer.dispose?.();
    },
  };
}
