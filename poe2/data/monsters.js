// Path of Starglade (星穹流放) — Monsters, Archnemesis Rare Modifiers & Waystone Maps
// Mapped directly to Starglade 3D rigs: legion_*, wild_*, and rogue_exile (pilot rig).

export const MONSTER_ARCHETYPES = [
  {
    id: 'legion_melee',
    name: '星陨步兵',
    englishName: 'Starfall Vanguard',
    role: 'melee',
    isBoss: false,
    baseLife: 68,
    baseDamage: 12,
    armour: 20,
    moveSpeed: 3.7,
    attackRange: 2.3,
    attackCooldown: 1.25,
    aggroRange: 17,
    radius: 0.9,
    scale: 1.0,
    xpValue: 26,
    stunThreshold: 55,
    damageType: 'physical',
    sfxAttack: 'minion.attack.melee',
    sfxHit: 'minion.hit.melee',
    sfxDeath: 'minion.death',
  },
  {
    id: 'legion_caster',
    name: '虚空法徒',
    englishName: 'Void Acolyte',
    role: 'ranged',
    isBoss: false,
    baseLife: 52,
    baseDamage: 15,
    armour: 10,
    moveSpeed: 3.3,
    attackRange: 11.5,
    attackCooldown: 1.75,
    aggroRange: 19,
    radius: 0.85,
    scale: 1.0,
    projectileSpeed: 15,
    projectileColor: '#a855f7',
    xpValue: 30,
    stunThreshold: 40,
    damageType: 'chaos',
    sfxAttack: 'minion.attack.caster',
    sfxHit: 'minion.hit.caster',
    sfxDeath: 'minion.death',
  },
  {
    id: 'legion_siege',
    name: '攻城构装体',
    englishName: 'Siege Construct',
    role: 'ranged',
    isBoss: false,
    baseLife: 135,
    baseDamage: 22,
    armour: 55,
    moveSpeed: 2.5,
    attackRange: 13.0,
    attackCooldown: 2.2,
    aggroRange: 20,
    radius: 1.25,
    scale: 1.15,
    projectileSpeed: 13,
    projectileColor: '#f97316',
    xpValue: 55,
    stunThreshold: 105,
    damageType: 'fire',
    sfxAttack: 'minion.attack.siege',
    sfxHit: 'minion.hit.siege',
    sfxDeath: 'minion.death',
  },
  {
    id: 'legion_guardian',
    name: '重甲卫士',
    englishName: 'Astral Guardian',
    role: 'tank',
    isBoss: false,
    baseLife: 160,
    baseDamage: 20,
    armour: 75,
    moveSpeed: 3.1,
    attackRange: 2.8,
    attackCooldown: 1.55,
    aggroRange: 17,
    radius: 1.2,
    scale: 1.18,
    xpValue: 60,
    stunThreshold: 120,
    damageType: 'physical',
    sfxAttack: 'minion.attack.guardian',
    sfxHit: 'minion.hit.guardian',
    sfxDeath: 'minion.death',
  },
  {
    id: 'wild_fox',
    name: '苍炎灵狐',
    englishName: 'Ember Spirit Fox',
    role: 'charger',
    isBoss: false,
    baseLife: 95,
    baseDamage: 18,
    armour: 20,
    moveSpeed: 5.2,
    attackRange: 2.6,
    attackCooldown: 1.05,
    aggroRange: 20,
    radius: 1.05,
    scale: 1.05,
    xpValue: 48,
    stunThreshold: 70,
    damageType: 'fire',
    sfxAttack: 'wild.speed',
    sfxHit: 'wild.hit',
    sfxDeath: 'wild.defeat',
  },
  {
    id: 'wild_shell',
    name: '玄晶巨龟',
    englishName: 'Crystal Shellback',
    role: 'tank',
    isBoss: false,
    baseLife: 240,
    baseDamage: 28,
    armour: 120,
    moveSpeed: 2.4,
    attackRange: 3.5,
    attackCooldown: 2.1,
    aggroRange: 18,
    radius: 1.5,
    scale: 1.2,
    slamRadius: 4.5,
    xpValue: 85,
    stunThreshold: 170,
    damageType: 'physical',
    sfxAttack: 'wild.siegebreak',
    sfxHit: 'wild.hit',
    sfxDeath: 'wild.defeat',
  },
  {
    id: 'wild_crown',
    name: '星冠领主',
    englishName: 'Crown Sovereign',
    role: 'boss',
    isBoss: true,
    bossTitle: '异界星穹古兽',
    baseLife: 1150,
    baseDamage: 38,
    armour: 140,
    moveSpeed: 3.8,
    attackRange: 4.0,
    attackCooldown: 1.6,
    aggroRange: 26,
    radius: 2.1,
    scale: 1.45,
    xpValue: 420,
    stunThreshold: 420,
    damageType: 'lightning',
    sfxAttack: 'wild.siegebreak',
    sfxHit: 'wild.hit',
    sfxDeath: 'wild.defeat',
    bossSkills: [
      { id: 'crown_slam', name: '星陨重踏', kind: 'telegraph_slam', radius: 6.5, windup: 1.15, cooldown: 5.5, dmgMult: 1.85, color: '#ef4444' },
      { id: 'crown_nova', name: '星环弹幕', kind: 'bullet_nova', projectileCount: 12, windup: 0.9, cooldown: 7.0, dmgMult: 1.2, color: '#38bdf8' },
      { id: 'crown_charge', name: '裂穹冲锋', kind: 'charge', distance: 14, windup: 0.85, cooldown: 8.5, dmgMult: 1.65, color: '#f59e0b' },
    ],
  },
  {
    id: 'rogue_exile',
    name: '堕落流放者',
    englishName: 'Corrupted Rogue Exile',
    role: 'boss',
    isBoss: true,
    bossTitle: '虚空侵蚀的叛逃猎手',
    pilotPool: ['rook', 'luma', 'orro', 'ossa', 'vela', 'pip'],
    exileNames: ['堕落铁卫·鲁克', '蚀星秘使·露玛', '裂魂剑圣·奥罗', '霜骸领主·奥萨', '雷霆叛影·薇拉', '诡焰狂徒·皮普'],
    baseLife: 920,
    baseDamage: 34,
    armour: 100,
    moveSpeed: 4.5,
    attackRange: 8.5,
    attackCooldown: 1.35,
    aggroRange: 25,
    radius: 1.3,
    scale: 1.25,
    xpValue: 360,
    stunThreshold: 340,
    damageType: 'chaos',
    sfxAttack: 'fire.rook.r',
    sfxHit: 'hit.rook.r',
    sfxDeath: 'pilot.takedown',
    bossSkills: [
      { id: 'exile_slam', name: '虚空裂斩', kind: 'telegraph_slam', radius: 5.6, windup: 0.95, cooldown: 5.0, dmgMult: 1.7, color: '#c084fc' },
      { id: 'exile_barrage', name: '暗星弹雨', kind: 'bullet_nova', projectileCount: 10, windup: 0.8, cooldown: 6.0, dmgMult: 1.15, color: '#e879f9' },
      { id: 'exile_blink', name: '影步突袭', kind: 'charge', distance: 12, windup: 0.75, cooldown: 7.5, dmgMult: 1.5, color: '#f43f5e' },
    ],
  },
];

export const MONSTER_BY_ID = Object.fromEntries(MONSTER_ARCHETYPES.map((m) => [m.id, m]));

// 10 Archnemesis / Rare Monster Modifiers (also stealable by 猎首星戒 Headhunter!)
export const RARE_MODIFIERS = [
  {
    id: 'hasted',
    name: '迅捷',
    desc: '移动与攻击速度大幅提高',
    color: '#4ade80',
    badgeBg: 'rgba(34, 197, 94, 0.24)',
    stats: { moveSpeedMult: 1.38, attackSpeedMult: 1.35 },
    playerStealStats: { moveSpeedPct: 22, attackSpeedPct: 20, castSpeedPct: 20 },
    behavior: 'passive',
  },
  {
    id: 'molten',
    name: '熔岩新星',
    desc: '死亡时在原地引爆高伤熔岩火环',
    color: '#f97316',
    badgeBg: 'rgba(249, 115, 22, 0.24)',
    stats: { fireDmgPct: 35, lifeMult: 1.15 },
    playerStealStats: { increasedFireDamage: 35, maxLife: 60 },
    behavior: 'on_death_molten',
  },
  {
    id: 'frost_pulse',
    name: '寒冰脉冲',
    desc: '周期性向外释放冰霜新星，冰缓附近敌人',
    color: '#38bdf8',
    badgeBg: 'rgba(56, 189, 248, 0.24)',
    stats: { coldDmgPct: 30, lifeMult: 1.1 },
    playerStealStats: { increasedColdDamage: 35, maxEs: 60 },
    behavior: 'periodic_frost_nova',
  },
  {
    id: 'mana_siphoner',
    name: '吸魔光环',
    desc: '环绕闪电光环，汲取靠近目标的魔力并造成雷电持续伤',
    color: '#60a5fa',
    badgeBg: 'rgba(96, 165, 250, 0.24)',
    stats: { lightningDmgPct: 30, lifeMult: 1.15 },
    playerStealStats: { manaRegen: 14, increasedLightningDamage: 30 },
    behavior: 'mana_siphon_ring',
  },
  {
    id: 'extra_proj',
    name: '多重投射',
    desc: '释放额外 +2 枚投射物覆盖扇形区域',
    color: '#a3e635',
    badgeBg: 'rgba(163, 230, 53, 0.24)',
    stats: { extraProjectiles: 2 },
    playerStealStats: { extraProjectiles: 1, increasedProjectileDamage: 25 },
    behavior: 'extra_proj',
  },
  {
    id: 'vampiric',
    name: '吸血',
    desc: '攻击回复自身生命并提高最大生命',
    color: '#f43f5e',
    badgeBg: 'rgba(244, 63, 94, 0.24)',
    stats: { lifeMult: 1.25, lifeLeech: 0.15 },
    playerStealStats: { leechLife: 4, maxLife: 80 },
    behavior: 'vampiric',
  },
  {
    id: 'juggernaut',
    name: '霸体护甲',
    desc: '护甲与晕眩抗性大幅提高，难以被击退',
    color: '#eab308',
    badgeBg: 'rgba(234, 179, 8, 0.24)',
    stats: { lifeMult: 1.35, armourMult: 2.0, stunResistMult: 1.6 },
    playerStealStats: { armour: 180, increasedPhysDamage: 25 },
    behavior: 'juggernaut',
  },
  {
    id: 'storm_herald',
    name: '雷暴降临',
    desc: '周期性在玩家脚下召唤延迟落雷打击',
    color: '#facc15',
    badgeBg: 'rgba(250, 204, 21, 0.24)',
    stats: { lightningDmgPct: 35, damageMult: 1.15 },
    playerStealStats: { increasedLightningDamage: 35, critChance: 10 },
    behavior: 'periodic_storm_strike',
  },
  {
    id: 'berserker',
    name: '狂暴',
    desc: '生命越低攻击越凶猛，伤害显著提高',
    color: '#ef4444',
    badgeBg: 'rgba(239, 68, 68, 0.24)',
    stats: { damageMult: 1.32, attackSpeedMult: 1.18 },
    playerStealStats: { increasedDamage: 30, critMulti: 30 },
    behavior: 'berserker',
  },
  {
    id: 'corrupted_blood',
    name: '腐化之血',
    desc: '攻击附加流血与混沌侵蚀，强化生命与混沌伤害',
    color: '#c084fc',
    badgeBg: 'rgba(192, 132, 252, 0.24)',
    stats: { chaosDmgPct: 30, lifeMult: 1.2 },
    playerStealStats: { increasedChaosDamage: 35, increasedDamage: 18 },
    behavior: 'corrupted_blood',
  },
];

export const RARE_MOD_BY_ID = Object.fromEntries(RARE_MODIFIERS.map((m) => [m.id, m]));

export const RARE_NAME_PREFIXES = [
  '裂星', '蚀日', '血怒', '虚空', '烬灭', '霜噬', '雷鸣', '冥骨', '狂澜', '暗影', '灾厄', '天穹',
];
export const RARE_NAME_SUFFIXES = [
  '屠戮者', '吞噬者', '咆哮者', '毁灭者', '领航者', '收割者', '编织者', '践踏者', '行刑官', '狂徒',
];

export function rollRareMonsterName() {
  const p = RARE_NAME_PREFIXES[Math.floor(Math.random() * RARE_NAME_PREFIXES.length)];
  const s = RARE_NAME_SUFFIXES[Math.floor(Math.random() * RARE_NAME_SUFFIXES.length)];
  return `${p}·${s}`;
}

export function rollRareModifiers(count = 2) {
  const pool = [...RARE_MODIFIERS];
  const picked = [];
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(idx, 1)[0].id);
  }
  return picked;
}

// === Waystone Map System (T1 - T10 异界地图) ===
export const WAYSTONE_BIOMES = [
  { tier: 1, name: '裂星外苑', subtitle: 'Aster Outskirts', fogColor: '#1a2332', fogDensity: 0.0055, sunTint: '#ffe8c8', ambientTint: '#607898', bossArchetype: 'wild_crown' },
  { tier: 2, name: '暮光林道', subtitle: 'Duskwood Path', fogColor: '#1f1e33', fogDensity: 0.0062, sunTint: '#f8c39b', ambientTint: '#6a6594', bossArchetype: 'rogue_exile' },
  { tier: 3, name: '苍炎河谷', subtitle: 'Ember Creek', fogColor: '#281b1a', fogDensity: 0.0064, sunTint: '#ffad78', ambientTint: '#845952', bossArchetype: 'wild_crown' },
  { tier: 4, name: '霜晶圣坛', subtitle: 'Frost Altar', fogColor: '#132433', fogDensity: 0.0065, sunTint: '#cceeff', ambientTint: '#557d99', bossArchetype: 'rogue_exile' },
  { tier: 5, name: '虚空废都', subtitle: 'Void Ruins', fogColor: '#1d142c', fogDensity: 0.0068, sunTint: '#d8b4fe', ambientTint: '#6c5294', bossArchetype: 'wild_crown' },
  { tier: 6, name: '雷暴高地', subtitle: 'Storm Ridge', fogColor: '#141d2e', fogDensity: 0.0068, sunTint: '#fef08a', ambientTint: '#4f688a', bossArchetype: 'rogue_exile' },
  { tier: 7, name: '血月裂隙', subtitle: 'Bloodmoon Rift', fogColor: '#2c1218', fogDensity: 0.0072, sunTint: '#fca5a5', ambientTint: '#874552', bossArchetype: 'wild_crown' },
  { tier: 8, name: '蚀星堡垒', subtitle: 'Eclipse Bastion', fogColor: '#181422', fogDensity: 0.0072, sunTint: '#e2c2ff', ambientTint: '#5b5278', bossArchetype: 'rogue_exile' },
  { tier: 9, name: '终焉星核', subtitle: 'Astral Core', fogColor: '#221524', fogDensity: 0.0075, sunTint: '#ffbb88', ambientTint: '#7a527a', bossArchetype: 'wild_crown' },
  { tier: 10, name: '异界王座·终极试炼', subtitle: 'Pinnacle Citadel', fogColor: '#1d0d1c', fogDensity: 0.0078, sunTint: '#ffd27d', ambientTint: '#7d3f66', bossArchetype: 'wild_crown' },
];

export const WAYSTONE_MOD_POOL = [
  { id: 'wm_pack_size', label: '怪物群规模 +{v}%', packSizePct: [15, 35], iirPct: [12, 25], monsterDmgPct: 0, monsterLifePct: 0, extraRares: 1 },
  { id: 'wm_rare_swarm', label: '稀有怪物数量 +{v}', rareCount: [2, 5], iirPct: [20, 40], packSizePct: [8, 15], monsterDmgPct: 5, monsterLifePct: 0 },
  { id: 'wm_monster_life', label: '怪物最大生命 +{v}%', monsterLifePct: [20, 45], iirPct: [18, 35], packSizePct: [10, 20], monsterDmgPct: 0 },
  { id: 'wm_monster_dmg', label: '怪物伤害提高 +{v}%', monsterDmgPct: [15, 35], iirPct: [22, 42], packSizePct: [10, 18], monsterLifePct: 0 },
  { id: 'wm_hasted_mobs', label: '怪物移速与攻速 +{v}%', monsterSpeedPct: [12, 25], iirPct: [18, 32], packSizePct: [10, 20], monsterDmgPct: 8 },
  { id: 'wm_twin_boss', label: '双生首领：地图额外出现 1 名堕落流放者', extraBosses: 1, iirPct: [35, 55], packSizePct: [12, 20], monsterDmgPct: 10 },
  { id: 'wm_bounty', label: '星穹宝藏：物品稀有度 +{v}%', iirPct: [35, 65], packSizePct: [10, 18], monsterLifePct: 10 },
  { id: 'wm_shrines', label: '腐化祭坛额外 +2 座', extraShrines: 2, iirPct: [20, 35], packSizePct: [12, 22] },
];

let waystoneSeq = 1;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function createWaystone(tier = 1, rarity = 'normal') {
  const clampedTier = Math.max(1, Math.min(10, Math.floor(tier || 1)));
  const biome = WAYSTONE_BIOMES[clampedTier - 1];
  const monsterLevel = 1 + (clampedTier - 1) * 5;

  const ws = {
    uid: `ws_${Date.now().toString(36)}_${waystoneSeq++}`,
    kind: 'waystone',
    tier: clampedTier,
    rarity,
    name: `T${clampedTier} ${biome.name}引路石`,
    zoneName: biome.name,
    biome,
    monsterLevel,
    mods: [],
    packSizePct: (clampedTier - 1) * 18,
    rareCount: 4 + clampedTier,
    monsterLifePct: (clampedTier - 1) * 28,
    monsterDmgPct: (clampedTier - 1) * 18,
    monsterSpeedPct: Math.min(40, (clampedTier - 1) * 4),
    iirPct: (clampedTier - 1) * 15,
    bossCount: clampedTier >= 7 ? 2 : 1,
    shrineCount: 2 + Math.floor(clampedTier / 3),
    iconIndex: Math.min(35, 25 + clampedTier),
  };

  if (rarity === 'magic') {
    addWaystoneMods(ws, randInt(1, 2));
  } else if (rarity === 'rare') {
    addWaystoneMods(ws, randInt(3, 4));
  }
  return ws;
}

export function addWaystoneMods(ws, count) {
  const existing = new Set(ws.mods.map((m) => m.id));
  const pool = WAYSTONE_MOD_POOL.filter((m) => !existing.has(m.id));
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const tpl = pool.splice(idx, 1)[0];
    let primaryVal = 1;
    const mod = { id: tpl.id, text: tpl.label };

    if (Array.isArray(tpl.packSizePct)) {
      const v = randInt(tpl.packSizePct[0], tpl.packSizePct[1]);
      ws.packSizePct += v;
      if (tpl.id === 'wm_pack_size') primaryVal = v;
    }
    if (Array.isArray(tpl.rareCount)) {
      const v = randInt(tpl.rareCount[0], tpl.rareCount[1]);
      ws.rareCount += v;
      primaryVal = v;
    }
    if (tpl.extraRares) ws.rareCount += tpl.extraRares;
    if (Array.isArray(tpl.monsterLifePct)) {
      const v = randInt(tpl.monsterLifePct[0], tpl.monsterLifePct[1]);
      ws.monsterLifePct += v;
      primaryVal = v;
    } else if (tpl.monsterLifePct) {
      ws.monsterLifePct += tpl.monsterLifePct;
    }
    if (Array.isArray(tpl.monsterDmgPct)) {
      const v = randInt(tpl.monsterDmgPct[0], tpl.monsterDmgPct[1]);
      ws.monsterDmgPct += v;
      primaryVal = v;
    } else if (tpl.monsterDmgPct) {
      ws.monsterDmgPct += tpl.monsterDmgPct;
    }
    if (Array.isArray(tpl.monsterSpeedPct)) {
      const v = randInt(tpl.monsterSpeedPct[0], tpl.monsterSpeedPct[1]);
      ws.monsterSpeedPct += v;
      primaryVal = v;
    }
    if (Array.isArray(tpl.iirPct)) {
      const v = randInt(tpl.iirPct[0], tpl.iirPct[1]);
      ws.iirPct += v;
      if (tpl.id === 'wm_bounty') primaryVal = v;
    }
    if (tpl.extraBosses) ws.bossCount += tpl.extraBosses;
    if (tpl.extraShrines) ws.shrineCount += tpl.extraShrines;

    mod.value = primaryVal;
    mod.text = tpl.label.replace('{v}', String(primaryVal));
    ws.mods.push(mod);
  }
  return ws;
}

/**
 * Computes scaled monster combat stats for spawning in 3D combat.
 */
export function computeMonsterStats(archetypeId, monsterLevel = 1, rarity = 'normal', rareModIds = [], waystone = null) {
  const arch = MONSTER_BY_ID[archetypeId] || MONSTER_ARCHETYPES[0];
  const lvl = Math.max(1, monsterLevel);
  const lvlLifeMult = Math.pow(1.11, lvl - 1);
  const lvlDmgMult = Math.pow(1.075, lvl - 1);

  let lifeMult = 1.0;
  let dmgMult = 1.0;
  let speedMult = 1.0;
  let atkSpeedMult = 1.0;
  let armourMult = 1.0;
  let stunResistMult = 1.0;
  let scaleMult = 1.0;
  let xpMult = 1.0;
  let extraProjectiles = 0;

  if (rarity === 'magic') {
    lifeMult *= 1.65;
    dmgMult *= 1.2;
    scaleMult *= 1.1;
    xpMult *= 1.8;
  } else if (rarity === 'rare') {
    lifeMult *= 3.2;
    dmgMult *= 1.45;
    scaleMult *= 1.24;
    stunResistMult *= 1.5;
    xpMult *= 3.5;
  } else if (rarity === 'unique' || arch.isBoss) {
    lifeMult *= 1.25;
    dmgMult *= 1.15;
    xpMult *= 1.5;
  }

  if (waystone) {
    lifeMult *= 1 + (waystone.monsterLifePct || 0) / 100;
    dmgMult *= 1 + (waystone.monsterDmgPct || 0) / 100;
    speedMult *= 1 + (waystone.monsterSpeedPct || 0) / 100;
    atkSpeedMult *= 1 + (waystone.monsterSpeedPct || 0) / 100;
  }

  const activeMods = [];
  for (const mid of (rareModIds || [])) {
    const m = RARE_MOD_BY_ID[mid];
    if (!m) continue;
    activeMods.push(m);
    const s = m.stats || {};
    if (s.lifeMult) lifeMult *= s.lifeMult;
    if (s.damageMult) dmgMult *= s.damageMult;
    if (s.moveSpeedMult) speedMult *= s.moveSpeedMult;
    if (s.attackSpeedMult) atkSpeedMult *= s.attackSpeedMult;
    if (s.armourMult) armourMult *= s.armourMult;
    if (s.stunResistMult) stunResistMult *= s.stunResistMult;
    if (s.extraProjectiles) extraProjectiles += s.extraProjectiles;
  }

  return {
    archetypeId: arch.id,
    name: arch.name,
    role: arch.role,
    isBoss: arch.isBoss || rarity === 'unique',
    rarity,
    level: lvl,
    maxLife: Math.round(arch.baseLife * lvlLifeMult * lifeMult),
    damage: Math.round(arch.baseDamage * lvlDmgMult * dmgMult),
    armour: Math.round(arch.armour * (1 + (lvl - 1) * 0.08) * armourMult),
    moveSpeed: Number((arch.moveSpeed * speedMult).toFixed(2)),
    attackRange: arch.attackRange,
    attackCooldown: Number(Math.max(0.45, arch.attackCooldown / atkSpeedMult).toFixed(2)),
    aggroRange: arch.aggroRange,
    radius: Number((arch.radius * scaleMult).toFixed(2)),
    scale: Number((arch.scale * scaleMult).toFixed(2)),
    xpValue: Math.round(arch.xpValue * (1 + (lvl - 1) * 0.14) * xpMult),
    stunThreshold: Math.round(arch.stunThreshold * (1 + (lvl - 1) * 0.1) * stunResistMult),
    damageType: arch.damageType,
    extraProjectiles,
    mods: activeMods,
  };
}
