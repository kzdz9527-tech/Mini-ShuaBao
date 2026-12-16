// Path of Starglade (星穹流放) — Character Stat Aggregation, XP Curve & Starter Factory

import { getClassById } from '../data/classes.js';
import { PASSIVE_BY_ID } from '../data/passives.js';
import { EQUIPMENT_SLOTS } from '../data/items.js';
import { computeEffectiveSkill } from '../data/skills.js';
import { RARE_MOD_BY_ID, createWaystone } from '../data/monsters.js';
import { generateItem } from './loot.js';

/**
 * Smooth ARPG experience curve: quick early level-ups, rewarding endgame climb.
 */
export function xpForLevel(level) {
  const lvl = Math.max(1, Math.floor(level || 1));
  return Math.round(120 * Math.pow(lvl, 1.55) + 45 * (lvl - 1));
}

function applyStatBag(bag, statsObj) {
  if (!statsObj) return;
  for (const [k, rawVal] of Object.entries(statsObj)) {
    const v = Number(rawVal) || 0;
    if (!v) continue;
    if (k === 'allAttributes') {
      bag.str += v;
      bag.dex += v;
      bag.int += v;
    } else if (k === 'allRes') {
      bag.fireRes += v;
      bag.coldRes += v;
      bag.lightningRes += v;
    } else if (k === 'flatAttackDamage') {
      bag.flatAttackMin += v * 0.85;
      bag.flatAttackMax += v * 1.15;
    } else if (k === 'flatSpellDamage') {
      bag.flatSpellMin += v * 0.85;
      bag.flatSpellMax += v * 1.15;
    } else if (k in bag) {
      bag[k] += v;
    }
  }
}

/**
 * Aggregates Class Base + Level Scaling + Equipped Gear + Passive Tree + Temporary Buffs
 * (War Cry, Headhunter stolen mods, Elemental Overload, Shrines) into final combat stats.
 */
export function computeCharacterStats(state = {}) {
  const cls = getClassById(state.classId);
  const level = Math.max(1, Math.floor(state.level || 1));
  const lvGain = level - 1;
  const base = cls.baseStats;
  const perLvl = cls.perLevelStats;

  const bag = {
    str: base.str + lvGain * (perLvl.str || 1),
    dex: base.dex + lvGain * (perLvl.dex || 1),
    int: base.int + lvGain * (perLvl.int || 1),

    maxLife: base.maxLife + lvGain * (perLvl.maxLife || 12),
    maxMana: base.maxMana + lvGain * (perLvl.maxMana || 6),
    maxEs: base.maxEs + lvGain * (perLvl.maxEs || 0),

    lifeRegen: 3.5 + lvGain * 0.35,
    manaRegen: 7.5 + lvGain * 0.45,
    esRechargeRate: 28,

    armour: base.armour || 0,
    evasion: base.evasion || 0,
    dodgeChance: 0,

    fireRes: 10,
    coldRes: 10,
    lightningRes: 10,
    chaosRes: 0,

    moveSpeedPct: 0,
    attackSpeedPct: 0,
    castSpeedPct: 0,
    cooldownRecoveryPct: 0,
    aoeRadiusPct: 0,

    critChance: base.critChance || 6,
    critMulti: base.critMulti || 150,

    flatAttackMin: 0,
    flatAttackMax: 0,
    flatSpellMin: 0,
    flatSpellMax: 0,
    flat_physical: 0,
    flat_fire: 0,
    flat_cold: 0,
    flat_lightning: 0,
    flat_chaos: 0,

    increasedDamage: 0,
    increasedAttackDamage: 0,
    increasedSpellDamage: 0,
    increasedMeleeDamage: 0,
    increasedProjectileDamage: 0,
    increasedAreaDamage: 0,
    increasedMinionDamage: 0,
    increasedDotDamage: 0,
    increasedPhysDamage: 0,
    increasedFireDamage: 0,
    increasedColdDamage: 0,
    increasedLightningDamage: 0,
    increasedChaosDamage: 0,
    increasedElementalDamage: 0,

    extraFirePct: 0,
    extraProjectiles: 0,
    maxMinionsBonus: 0,
    stunBuildupPct: 0,
    leechLife: 0,
    leechMana: 0,
    iir: 0,
    iiq: 0,
  };

  const uniqueEffects = {};
  const keystones = { ci: false, rt: false, bm: false, eo: false, acro: false };

  // 1. Equipped Items
  const equipment = state.equipment || {};
  for (const slot of EQUIPMENT_SLOTS) {
    const item = equipment[slot];
    if (!item) continue;
    if (item.implicit && item.implicit.stat) {
      applyStatBag(bag, { [item.implicit.stat]: item.implicit.value });
    }
    for (const mod of (item.mods || [])) {
      if (mod && mod.stat) {
        applyStatBag(bag, { [mod.stat]: mod.value });
      }
    }
    if (item.uniqueEffectId) {
      uniqueEffects[item.uniqueEffectId] = true;
    }
  }

  // 2. Passive Tree Nodes
  const allocatedRaw = state.allocatedPassives || [];
  const allocatedList = allocatedRaw instanceof Set ? Array.from(allocatedRaw) : allocatedRaw;
  for (const nodeId of allocatedList) {
    const node = PASSIVE_BY_ID[nodeId];
    if (!node) continue;
    if (node.stats) applyStatBag(bag, node.stats);
    if (node.type === 'keystone' && node.keystoneId) {
      keystones[node.keystoneId] = true;
    }
  }

  // 3. Active Temporary Buffs (War Cry, Headhunter stolen mods, Elemental Overload, Shrines)
  let moreDamageMult = 1.0;
  let moreElementalMult = 1.0;
  let armourMoreMult = 1.0;
  const buffs = state.buffs || [];
  for (const buff of buffs) {
    if (!buff) continue;
    if (buff.remaining !== undefined && buff.remaining <= 0) continue;

    if (buff.id === 'war_cry' || buff.kind === 'war_cry') {
      bag.increasedDamage += 30;
      bag.attackSpeedPct += 20;
      bag.castSpeedPct += 15;
      armourMoreMult *= 1.15;
    } else if (buff.id === 'elemental_overload' || buff.kind === 'elemental_overload') {
      moreElementalMult *= 1.35;
    } else if (buff.kind === 'headhunter_mod' && buff.modId) {
      const rm = RARE_MOD_BY_ID[buff.modId];
      if (rm && rm.playerStealStats) {
        applyStatBag(bag, rm.playerStealStats);
      }
    } else if (buff.kind === 'shrine') {
      if (buff.stats) applyStatBag(bag, buff.stats);
      if (buff.moreDamageMult) moreDamageMult *= buff.moreDamageMult;
    } else if (buff.stats) {
      applyStatBag(bag, buff.stats);
    }
  }

  // 4. Attribute Derived Scaling (PoE 2 style!)
  bag.maxLife += Math.round(bag.str * 2.0);
  bag.increasedMeleeDamage += Math.round(bag.str * 0.25);
  bag.increasedPhysDamage += Math.round(bag.str * 0.15);

  bag.evasion += Math.round(bag.dex * 2.2);
  bag.attackSpeedPct += Math.round(bag.dex * 0.12);
  bag.critChance += Number((bag.dex * 0.08).toFixed(1));

  bag.maxMana += Math.round(bag.int * 1.6);
  bag.manaRegen += Number((bag.int * 0.12).toFixed(1));
  bag.increasedSpellDamage += Math.round(bag.int * 0.25);
  const intEsBonusPct = bag.int * 0.45;
  bag.maxEs = Math.round(bag.maxEs * (1 + intEsBonusPct / 100));

  // 5. Keystones Final Transformations
  if (keystones.bm) {
    // 祭血术: +40% More Max Life, skills cost Life instead of Mana
    bag.maxLife = Math.round(bag.maxLife * 1.4);
  }
  if (keystones.ci) {
    // 异灵之体: Max Life = 1, +120% More ES, Chaos Immune
    bag.maxLife = 1;
    bag.maxEs = Math.max(120, Math.round(bag.maxEs * 2.2));
    bag.chaosRes = 100;
  }
  if (keystones.acro) {
    // 灵巧闪避: +25% Dodge Chance, +20% Move Speed, -30% Armour
    bag.dodgeChance += 25;
    bag.moveSpeedPct += 20;
    armourMoreMult *= 0.7;
  }

  bag.armour = Math.max(0, Math.round(bag.armour * armourMoreMult));
  bag.evasion = Math.max(0, Math.round(bag.evasion));

  // Cap resistances & dodge
  const maxRes = 75;
  const fireRes = Math.min(maxRes, Math.round(bag.fireRes));
  const coldRes = Math.min(maxRes, Math.round(bag.coldRes));
  const lightningRes = Math.min(maxRes, Math.round(bag.lightningRes));
  const chaosRes = keystones.ci ? 100 : Math.min(maxRes, Math.round(bag.chaosRes));

  // Estimated Physical Damage Reduction from Armour (vs typical hit)
  const refHit = 30 + level * 4;
  const physReductionEst = Math.min(80, Math.round((bag.armour / (bag.armour + refHit * 5)) * 100));
  const evasionDodge = Math.min(45, Math.round((bag.evasion / (bag.evasion + 350 + level * 25)) * 60));
  const totalDodgeChance = Math.min(75, Math.round(bag.dodgeChance + evasionDodge));

  const moveSpeed = Number((base.moveSpeed * (1 + bag.moveSpeedPct / 100)).toFixed(2));

  const computed = {
    classId: cls.id,
    className: cls.name,
    level,
    str: Math.round(bag.str),
    dex: Math.round(bag.dex),
    int: Math.round(bag.int),

    maxLife: Math.max(1, Math.round(bag.maxLife)),
    maxMana: Math.max(20, Math.round(bag.maxMana * 2)),
    maxEs: Math.max(0, Math.round(bag.maxEs)),
    lifeRegen: Number(bag.lifeRegen.toFixed(1)),
    manaRegen: Number(bag.manaRegen.toFixed(1)),
    esRechargeRate: Math.round(bag.maxEs * 0.28 + bag.esRechargeRate),

    armour: bag.armour,
    evasion: bag.evasion,
    physReductionEst,
    dodgeChance: totalDodgeChance,

    fireRes,
    coldRes,
    lightningRes,
    chaosRes,

    moveSpeed,
    moveSpeedPct: Math.round(bag.moveSpeedPct),
    attackSpeedPct: Math.round(bag.attackSpeedPct),
    castSpeedPct: Math.round(bag.castSpeedPct),
    cooldownRecoveryPct: Math.round(bag.cooldownRecoveryPct),
    aoeRadiusPct: Math.round(bag.aoeRadiusPct),

    critChance: keystones.rt ? 0 : Number(Math.min(95, Math.max(0, bag.critChance)).toFixed(1)),
    critMulti: keystones.eo ? 125 : Math.round(bag.critMulti),

    flatAttackMin: Math.round(bag.flatAttackMin),
    flatAttackMax: Math.round(bag.flatAttackMax),
    flatSpellMin: Math.round(bag.flatSpellMin),
    flatSpellMax: Math.round(bag.flatSpellMax),
    flat_physical: Math.round(bag.flat_physical),
    flat_fire: Math.round(bag.flat_fire),
    flat_cold: Math.round(bag.flat_cold),
    flat_lightning: Math.round(bag.flat_lightning),
    flat_chaos: Math.round(bag.flat_chaos),

    increasedDamage: Math.round(bag.increasedDamage),
    increasedAttackDamage: Math.round(bag.increasedAttackDamage),
    increasedSpellDamage: Math.round(bag.increasedSpellDamage),
    increasedMeleeDamage: Math.round(bag.increasedMeleeDamage),
    increasedProjectileDamage: Math.round(bag.increasedProjectileDamage),
    increasedAreaDamage: Math.round(bag.increasedAreaDamage),
    increasedMinionDamage: Math.round(bag.increasedMinionDamage),
    increasedDotDamage: Math.round(bag.increasedDotDamage),
    increasedPhysDamage: Math.round(bag.increasedPhysDamage),
    increasedFireDamage: Math.round(bag.increasedFireDamage),
    increasedColdDamage: Math.round(bag.increasedColdDamage),
    increasedLightningDamage: Math.round(bag.increasedLightningDamage),
    increasedChaosDamage: Math.round(bag.increasedChaosDamage),
    increasedElementalDamage: Math.round(bag.increasedElementalDamage),

    moreDamageMult: Number(moreDamageMult.toFixed(3)),
    moreElementalMult: Number(moreElementalMult.toFixed(3)),
    extraFirePct: Math.round(bag.extraFirePct),
    extraProjectiles: Math.round(bag.extraProjectiles),
    maxMinionsBonus: Math.round(bag.maxMinionsBonus),
    stunBuildupPct: Math.round(bag.stunBuildupPct),
    leechLife: Number(bag.leechLife.toFixed(1)),
    leechMana: Number(bag.leechMana.toFixed(1)),
    iir: Math.round(bag.iir),
    iiq: Math.round(bag.iiq),

    keystones,
    uniqueEffects,
    estimatedDps: 0,
  };

  // Compute primary skill DPS estimate for character sheet display
  const primarySlot = (state.skillSlots || [])[0];
  const primarySkillId = primarySlot?.skillId || cls.startingActiveSkills[0];
  const primaryLevel = primarySlot?.level || Math.min(20, 1 + Math.floor(level / 2));
  const primarySupports = primarySlot?.supports || [];
  const effSkill = computeEffectiveSkill(primarySkillId, primaryLevel, primarySupports, computed);
  computed.estimatedDps = effSkill.dpsEstimate;

  return computed;
}

const STARTER_MYTHIC_WEAPON_BY_CLASS = {
  vesk: 'myth_crimson_reaver',
  sola: 'myth_bloodmoon_staff',
  kiri: 'myth_scarlet_tempest_bow',
  nix: 'myth_void_oblivion_scepter',
};

/**
 * Convenience factory creating a complete, ready-to-play new Exile state for a class.
 */
export function createInitialCharacterState(classId = 'vesk') {
  const cls = getClassById(classId);
  const starterWeaponMythicId = STARTER_MYTHIC_WEAPON_BY_CLASS[cls.id] || 'myth_thunder_god_blade';

  const starterWeapon = generateItem({ ilvl: 85, mythicId: starterWeaponMythicId });
  const starterOffhand = generateItem({ ilvl: 85, mythicId: 'myth_star_quiver' });
  const starterHelmet = generateItem({ ilvl: 85, mythicId: 'myth_storm_eye_helm' });
  const starterShoulder = generateItem({ ilvl: 85, mythicId: 'myth_sky_pauldrons' });
  const starterBody = generateItem({ ilvl: 85, mythicId: 'myth_tempest_warplate' });
  const starterGloves = generateItem({ ilvl: 85, mythicId: 'myth_shadow_grips' });
  const starterBelt = generateItem({ ilvl: 85, mythicId: 'myth_starfall_belt' });
  const starterPants = generateItem({ ilvl: 85, mythicId: 'myth_celestial_greaves_legs' });
  const starterBoots = generateItem({ ilvl: 85, mythicId: 'myth_flash_step_greaves' });
  const starterRing = generateItem({ ilvl: 85, mythicId: 'myth_overload_band' });
  const starterRing2 = generateItem({ ilvl: 85, mythicId: 'myth_twin_star_ring2' });
  const starterAmulet = generateItem({ ilvl: 85, mythicId: 'myth_astral_core_amulet' });

  // 6 skill slots: LMB, RMB, Q, W, E, R
  // Pre-populate first 4 slots with class starting skills + first support gem on slot 0 for instant fun!
  const [s0, s1, s2, s3] = cls.startingActiveSkills;
  const skillSlots = [
    { key: 'LMB', skillId: s0, level: 1, supports: [cls.startingSupportGems[0]].filter(Boolean) },
    { key: 'RMB', skillId: s1, level: 1, supports: [cls.startingSupportGems[1]].filter(Boolean) },
    { key: 'Q', skillId: s2, level: 1, supports: [] },
    { key: 'W', skillId: s3, level: 1, supports: [] },
    { key: 'E', skillId: null, level: 1, supports: [] },
    { key: 'R', skillId: null, level: 1, supports: [] },
  ];

  const state = {
    classId: cls.id,
    level: 100,
    xp: 0,
    gold: 120,
    passivePoints: 101,
    allocatedPassives: [cls.passiveStartNodeId],
    equipment: {
      weapon: starterWeapon,
      offhand: starterOffhand,
      helmet: starterHelmet,
      shoulder: starterShoulder,
      body: starterBody,
      gloves: starterGloves,
      belt: starterBelt,
      pants: starterPants,
      boots: starterBoots,
      ring: starterRing,
      ring2: starterRing2,
      amulet: starterAmulet,
    },
    inventory: [
      generateItem({ ilvl: 3, slot: 'ring', rarity: 'normal' }),
      generateItem({ ilvl: 3, slot: 'amulet', rarity: 'magic' }),
    ],
    currencies: {
      transmute: 4,
      augment: 3,
      alchemy: 2,
      regal: 1,
      chaos: 2,
      exalted: 1,
    },
    skillSlots,
    ownedActiveSkills: [...cls.startingActiveSkills],
    ownedSupportGems: [...cls.startingSupportGems],
    waystones: [
      createWaystone(1, 'normal'),
      createWaystone(1, 'magic'),
      createWaystone(2, 'normal'),
    ],
    highestWaystoneTier: 1,
    totalKills: 0,
    bossKills: 0,
    buffs: [],
    flasks: [
      { id: 'flask_life', name: '生命药剂', kind: 'life', charges: 60, maxCharges: 60, chargeCost: 20, healPct: 0.48 },
      { id: 'flask_mana', name: '魔力药剂', kind: 'mana', charges: 60, maxCharges: 60, chargeCost: 20, healPct: 0.55 },
    ],
  };

  const stats = computeCharacterStats(state);
  state.life = stats.maxLife;
  state.mana = stats.maxMana;
  state.es = stats.maxEs;

  return state;
}
