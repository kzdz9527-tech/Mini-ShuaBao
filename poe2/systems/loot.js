// Path of Starglade (星穹流放) — Loot Generation, Affix Rolling & Salvage Engine

import { gearInfo } from '../data/gear.js';
import {
  EQUIPMENT_SLOTS,
  BASE_ITEMS,
  BASE_ITEM_BY_ID,
  AFFIX_POOL,
  UNIQUE_ITEMS,
  UNIQUE_ITEM_BY_ID,
  MYTHIC_ITEMS,
  MYTHIC_ITEM_BY_ID,
  PINK_ITEMS,
  PINK_ITEM_BY_ID,
  CURRENCIES,
  CURRENCY_BY_ID,
  RARITIES,
  RARE_ITEM_PREFIX_NAMES,
  RARE_ITEM_SUFFIX_NAMES,
} from '../data/items.js';
import { ACTIVE_SKILLS, SUPPORT_GEMS } from '../data/skills.js';
import { createWaystone } from '../data/monsters.js';

let uidSeq = 1;

function nextUid(prefix = 'it') {
  return `${prefix}_${Date.now().toString(36)}_${uidSeq++}`;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickWeighted(list, weightFn) {
  let total = 0;
  for (const item of list) total += Math.max(0, weightFn(item));
  if (total <= 0) return list[0] || null;
  let roll = Math.random() * total;
  for (const item of list) {
    roll -= Math.max(0, weightFn(item));
    if (roll <= 0) return item;
  }
  return list[list.length - 1] || null;
}

export function rollRareItemName(baseName) {
  const pre = RARE_ITEM_PREFIX_NAMES[randInt(0, RARE_ITEM_PREFIX_NAMES.length - 1)];
  const suf = RARE_ITEM_SUFFIX_NAMES[randInt(0, RARE_ITEM_SUFFIX_NAMES.length - 1)];
  return `${pre}${suf}·${baseName}`;
}

/**
 * Rolls one valid prefix or suffix for the given slot & ilvl, avoiding duplicate affix ids.
 */
const AFFIX_SLOT_FALLBACK = {
  ring2: 'ring',
  offhand: 'weapon',
  shoulder: 'body',
  gloves: 'weapon',
  belt: 'body',
  pants: 'boots',
};

export function rollAffixForSlot(slot, ilvl = 1, existingMods = [], preferredKind = null) {
  const affixSlot = AFFIX_SLOT_FALLBACK[slot] || slot;
  const usedIds = new Set(existingMods.map((m) => m.id));
  const usedStats = new Set(existingMods.map((m) => m.stat));
  const prefixCount = existingMods.filter((m) => m.kind === 'prefix').length;
  const suffixCount = existingMods.filter((m) => m.kind === 'suffix').length;

  let candidates = AFFIX_POOL.filter((a) => {
    if (!a.slots.includes(slot) && !a.slots.includes(affixSlot)) return false;
    if (usedIds.has(a.id) || usedStats.has(a.stat)) return false;
    if (preferredKind && a.kind !== preferredKind) return false;
    if (!preferredKind) {
      if (a.kind === 'prefix' && prefixCount >= 3) return false;
      if (a.kind === 'suffix' && suffixCount >= 3) return false;
    }
    return true;
  });

  if (candidates.length === 0) {
    // Fallback without strict prefix/suffix cap if slot pool is small
    candidates = AFFIX_POOL.filter(
      (a) => (a.slots.includes(slot) || a.slots.includes(affixSlot)) && !usedIds.has(a.id) && !usedStats.has(a.stat)
    );
  }
  if (candidates.length === 0) return null;

  const chosen = pickWeighted(candidates, (a) => a.weight || 10);
  if (!chosen) return null;

  // Choose tier based on ilvl (higher ilvl favors stronger tiers)
  const unlockedTiers = chosen.tiers.filter((t) => ilvl >= t.minIlvl);
  const poolTiers = unlockedTiers.length > 0 ? unlockedTiers : [chosen.tiers[0]];
  // Weight slightly toward top 2 unlocked tiers so high ilvl drops feel exciting
  const tierObj = pickWeighted(poolTiers, (t, ) => {
    const idx = poolTiers.indexOf(t);
    return 1 + idx * 0.85;
  });

  const value = randInt(tierObj.min, tierObj.max);
  return {
    id: chosen.id,
    kind: chosen.kind,
    stat: chosen.stat,
    value,
    tier: tierObj.tier,
    text: chosen.label.replace('{v}', String(value)),
  };
}

/**
 * Generates a concrete equipment item instance (normal, magic, rare, or unique).
 */
export function generateItem(options) {
  const item = rollItem(options);
  return Object.assign(item, gearInfo(item));
}

function rollItem({
  ilvl = 1,
  slot = null,
  rarity = null,
  baseId = null,
  uniqueId = null,
  mythicId = null,
  pinkId = null,
} = {}) {
  const clampedIlvl = Math.max(1, Math.min(85, Math.floor(ilvl || 1)));

  // Handle explicit or rolled Pink (至臻粉) item
  if (rarity === 'pink' || pinkId) {
    let tpl = pinkId ? PINK_ITEM_BY_ID[pinkId] : null;
    if (!tpl) {
      const pool = slot ? PINK_ITEMS.filter((u) => u.slot === slot) : PINK_ITEMS;
      const list = pool.length > 0 ? pool : PINK_ITEMS;
      tpl = list[randInt(0, list.length - 1)];
    }
    return {
      uid: nextUid('eq'),
      id: tpl.id,
      uniqueId: tpl.id,
      pinkId: tpl.id,
      name: tpl.name,
      baseId: tpl.baseId,
      baseName: tpl.baseName,
      slot: tpl.slot,
      rarity: 'pink',
      ilvl: clampedIlvl,
      iconIndex: tpl.iconIndex,
      implicit: tpl.implicit ? { ...tpl.implicit } : null,
      mods: tpl.mods.map((m) => ({ ...m })),
      uniqueEffectId: tpl.uniqueEffectId,
      uniqueEffectDesc: tpl.uniqueEffectDesc,
      flavorText: tpl.flavorText,
    };
  }

  // Handle explicit or rolled Mythic (Red) item
  if (rarity === 'mythic' || mythicId) {
    let tpl = mythicId ? MYTHIC_ITEM_BY_ID[mythicId] : null;
    if (!tpl) {
      const active = MYTHIC_ITEMS.filter(t => EQUIPMENT_SLOTS.includes(t.slot));
      const pool = slot ? active.filter(u => u.slot === slot) : active;
      const list = pool.length > 0 ? pool : active;
      tpl = list[randInt(0, list.length - 1)];
    }
    return {
      uid: nextUid('eq'),
      id: tpl.id,
      uniqueId: tpl.id,
      mythicId: tpl.id,
      name: tpl.name,
      baseId: tpl.baseId,
      baseName: tpl.baseName,
      slot: tpl.slot,
      rarity: 'mythic',
      ilvl: clampedIlvl,
      iconIndex: tpl.iconIndex,
      implicit: tpl.implicit ? { ...tpl.implicit } : null,
      mods: tpl.mods.map((m) => ({ ...m })),
      uniqueEffectId: tpl.uniqueEffectId,
      uniqueEffectDesc: tpl.uniqueEffectDesc,
      flavorText: tpl.flavorText,
    };
  }

  // Handle explicit or rolled Unique item
  if (rarity === 'unique' || uniqueId) {
    let tpl = uniqueId ? UNIQUE_ITEM_BY_ID[uniqueId] : null;
    if (!tpl) {
      const pool = slot ? UNIQUE_ITEMS.filter((u) => u.slot === slot) : UNIQUE_ITEMS;
      const list = pool.length > 0 ? pool : UNIQUE_ITEMS;
      tpl = list[randInt(0, list.length - 1)];
    }
    return {
      uid: nextUid('eq'),
      id: tpl.id,
      uniqueId: tpl.id,
      name: tpl.name,
      baseId: tpl.baseId,
      baseName: tpl.baseName,
      slot: tpl.slot,
      rarity: 'unique',
      ilvl: clampedIlvl,
      iconIndex: tpl.iconIndex,
      implicit: tpl.implicit ? { ...tpl.implicit } : null,
      mods: tpl.mods.map((m) => ({ ...m })),
      uniqueEffectId: tpl.uniqueEffectId,
      uniqueEffectDesc: tpl.uniqueEffectDesc,
      flavorText: tpl.flavorText,
    };
  }

  let base = baseId ? BASE_ITEM_BY_ID[baseId] : null;
  const effectiveSlot = slot || EQUIPMENT_SLOTS[randInt(0, EQUIPMENT_SLOTS.length - 1)];
  if (!base) {
    const baseLookupSlot = effectiveSlot === 'ring2' ? 'ring' : effectiveSlot;
    const slotBases = BASE_ITEMS.filter((b) => b.slot === baseLookupSlot && clampedIlvl >= b.minIlvl);
    const pool = slotBases.length > 0 ? slotBases : BASE_ITEMS.filter((b) => b.slot === baseLookupSlot);
    base = pool[randInt(0, pool.length - 1)] || BASE_ITEMS[0];
  }

  const finalSlot = slot || base.slot;
  const finalRarity = rarity || 'normal';
  const mods = [];
  let modCount = 0;
  if (finalRarity === 'normal') modCount = 1;
  if (finalRarity === 'magic') modCount = randInt(1, 2);
  if (finalRarity === 'rare') modCount = randInt(3, 5);

  for (let i = 0; i < modCount; i++) {
    const m = rollAffixForSlot(finalSlot, clampedIlvl, mods);
    if (m) mods.push(m);
  }

  let name = base.name;
  if (finalRarity === 'magic' && mods.length > 0) {
    name = `魔化·${base.name}`;
  } else if (finalRarity === 'rare') {
    name = rollRareItemName(base.name);
  }

  return {
    uid: nextUid('eq'),
    id: base.id,
    name,
    baseId: base.id,
    baseName: base.name,
    slot: finalSlot,
    rarity: finalRarity,
    ilvl: clampedIlvl,
    iconIndex: base.iconIndex,
    implicit: base.implicit ? { ...base.implicit } : null,
    mods,
  };
}

function rollCurrency(waystoneTier = 1, bonusHighTier = 0) {
  return pickWeighted(CURRENCIES, (c) => {
    let w = c.dropWeight;
    if (bonusHighTier > 0 && (c.id === 'alchemy' || c.id === 'regal' || c.id === 'chaos' || c.id === 'exalted')) {
      w *= 1 + bonusHighTier + (waystoneTier - 1) * 0.12;
    }
    return w;
  });
}

// One playable base per illustration, without changing regular drop weights.
export function gearShowcase() {
  const seen = new Set();
  const result = [];
  for (const base of BASE_ITEMS) {
    const { iconIndex } = gearInfo(base);
    if (!EQUIPMENT_SLOTS.includes(base.slot) || seen.has(iconIndex)) continue;
    seen.add(iconIndex);
    const options = { ilvl: 85, baseId: base.id, rarity: ['normal', 'magic', 'rare'][iconIndex % 3] };
    const match = list => list.find(t => t.baseId === base.id && t.slot === base.slot);
    if (iconIndex % 6 === 4) options.pinkId = match(PINK_ITEMS)?.id;
    if (iconIndex % 4 === 1) options.mythicId = match(MYTHIC_ITEMS)?.id;
    if (iconIndex % 4 === 3) options.uniqueId = match(UNIQUE_ITEMS)?.id;
    result.push(generateItem(options));
  }
  return result.sort((a, b) => b.gridH - a.gridH || b.gridW - a.gridW);
}

export function makeEquipmentDrop(item) {
  const meta = RARITIES[item.rarity] || RARITIES.normal;
  return {
    id: nextUid('drop'),
    kind: 'item',
    label: item.name,
    rarity: item.rarity,
    color: meta.color,
    border: meta.border,
    beamColor: meta.beamColor,
    beamTier: meta.beamTier,
    item,
  };
}

function makeCurrencyDrop(currencyId, amount = 1) {
  const cur = CURRENCY_BY_ID[currencyId] || CURRENCIES[0];
  return {
    id: nextUid('drop'),
    kind: 'currency',
    currencyId: cur.id,
    amount,
    label: amount > 1 ? `${cur.name} ×${amount}` : cur.name,
    rarity: cur.beamTier >= 3 ? 'unique' : cur.beamTier === 2 ? 'rare' : 'magic',
    color: cur.color,
    border: cur.color,
    beamColor: cur.beamColor,
    beamTier: cur.beamTier,
  };
}

function makeGoldDrop(amount) {
  return {
    id: nextUid('drop'),
    kind: 'gold',
    amount,
    label: `${amount} 星币`,
    rarity: 'normal',
    color: '#fbbf24',
    border: '#b45309',
    beamColor: null,
    beamTier: 0,
  };
}

function makeGemDrop(forceSupport = null) {
  const isSupport = forceSupport !== null ? forceSupport : Math.random() < 0.55;
  if (isSupport) {
    const gem = SUPPORT_GEMS[randInt(0, SUPPORT_GEMS.length - 1)];
    return {
      id: nextUid('drop'),
      kind: 'support_gem',
      gemId: gem.id,
      label: `辅助宝石：${gem.name}`,
      rarity: 'gem',
      color: '#34d399',
      border: '#10b981',
      beamColor: '#059669',
      beamTier: 2,
    };
  }
  const skill = ACTIVE_SKILLS[randInt(0, ACTIVE_SKILLS.length - 1)];
  return {
    id: nextUid('drop'),
    kind: 'skill_gem',
    gemId: skill.id,
    label: `技能宝石：${skill.name}`,
    rarity: 'gem',
    color: '#2dd4bf',
    border: '#14b8a6',
    beamColor: '#0d9488',
    beamTier: 2,
  };
}

function makeWaystoneDrop(tier, rarity = 'normal') {
  const ws = createWaystone(tier, rarity);
  const meta = RARITIES[ws.rarity] || RARITIES.rare;
  return {
    id: nextUid('drop'),
    kind: 'waystone',
    label: ws.name,
    rarity: ws.rarity,
    color: '#f59e0b',
    border: meta.border,
    beamColor: '#b45309',
    beamTier: 3,
    waystone: ws,
  };
}

/**
 * Rolls all loot drops for a defeated monster.
 * @param {object} monster - { rarity: 'normal'|'magic'|'rare'|'unique', isBoss?: boolean, level?: number }
 * @param {number} waystoneTier - current map tier (1..10)
 * @param {number} playerIIR - total Increased Item Rarity % (e.g. 0..250)
 */
export function rollMonsterLoot(monster = {}, waystoneTier = 1, playerIIR = 0) {
  const drops = [];
  const tier = Math.max(1, Math.min(10, Math.floor(waystoneTier || 1)));
  const isBoss = Boolean(monster.isBoss || monster.rarity === 'unique');
  const rarity = isBoss ? 'unique' : (monster.rarity || 'normal');
  const ilvl = Math.min(85, Math.max(1, (monster.level || (1 + (tier - 1) * 5)) + (isBoss ? 3 : rarity === 'rare' ? 2 : 0)));
  const iirMult = 1 + Math.max(0, playerIIR || 0) / 100;

  // Always drop gold scaled by monster rarity & tier
  const baseGold = isBoss ? randInt(160, 260) : rarity === 'rare' ? randInt(55, 95) : rarity === 'magic' ? randInt(22, 40) : randInt(8, 18);
  const goldAmount = Math.round(baseGold * (1 + (tier - 1) * 0.28));
  if (isBoss || rarity !== 'normal' || Math.random() < 0.72) {
    drops.push(makeGoldDrop(goldAmount));
  }

  const rollEquipRarity = (rareBias = 0, uniqueBias = 0, mythicBias = 0, pinkBias = 0) => {
    const pinkChance = Math.min(0.14, (0.001 + pinkBias) * iirMult);
    const mythicChance = Math.min(0.28, (0.004 + mythicBias) * iirMult);
    const uniqueChance = Math.min(0.45, (0.012 + uniqueBias) * iirMult);
    const rareChance = Math.min(0.75, (0.14 + rareBias) * iirMult);
    const magicChance = Math.min(0.95, 0.52 * iirMult);
    const r = Math.random();
    if (r < pinkChance) return 'pink';
    if (r < pinkChance + mythicChance) return 'mythic';
    if (r < pinkChance + mythicChance + uniqueChance) return 'unique';
    if (r < pinkChance + mythicChance + uniqueChance + rareChance) return 'rare';
    if (r < pinkChance + mythicChance + uniqueChance + rareChance + magicChance) return 'magic';
    return 'normal';
  };

  if (rarity === 'normal') {
    if (Math.random() < 0.14 * Math.min(1.8, iirMult)) {
      const cur = rollCurrency(tier, 0);
      drops.push(makeCurrencyDrop(cur.id, 1));
    }
    if (Math.random() < 0.16 * Math.min(1.6, iirMult)) {
      drops.push(makeEquipmentDrop(generateItem({ ilvl, rarity: rollEquipRarity(0, 0) })));
    }
    if (Math.random() < 0.025) {
      drops.push(makeGemDrop());
    }
  } else if (rarity === 'magic') {
    if (Math.random() < 0.45) {
      const cur = rollCurrency(tier, 0.25);
      drops.push(makeCurrencyDrop(cur.id, 1));
    }
    if (Math.random() < 0.55) {
      drops.push(makeEquipmentDrop(generateItem({ ilvl, rarity: rollEquipRarity(0.12, 0.01) })));
    }
    if (Math.random() < 0.08) {
      drops.push(makeGemDrop());
    }
  } else if (rarity === 'rare') {
    // Guaranteed currency orb + guaranteed Magic/Rare/Unique item!
    const cur = rollCurrency(tier, 0.65);
    drops.push(makeCurrencyDrop(cur.id, 1));
    if (Math.random() < 0.35) {
      const cur2 = rollCurrency(tier, 0.8);
      drops.push(makeCurrencyDrop(cur2.id, 1));
    }

    const equipCount = randInt(1, 2);
    for (let i = 0; i < equipCount; i++) {
      let er = rollEquipRarity(0.45, 0.07, 0.025, 0.006);
      if (i === 0 && er === 'normal') er = 'rare';
      drops.push(makeEquipmentDrop(generateItem({ ilvl, rarity: er })));
    }

    if (Math.random() < 0.28) {
      drops.push(makeGemDrop());
    }
    if (Math.random() < 0.22) {
      drops.push(makeWaystoneDrop(tier, Math.random() < 0.4 ? 'magic' : 'normal'));
    }
  } else if (isBoss) {
    // Boss Loot Fountain! 2-3 orbs, 2-3 high-rarity equipment (high Unique chance), 1 gem, and guaranteed next-tier Waystone!
    const orbCount = randInt(2, 3);
    for (let i = 0; i < orbCount; i++) {
      const cur = rollCurrency(tier, 1.4);
      drops.push(makeCurrencyDrop(cur.id, 1));
    }

    const equipCount = randInt(2, 3);
    let droppedUnique = false;
    let droppedMythic = false;
    let droppedPink = false;
    for (let i = 0; i < equipCount; i++) {
      let er = rollEquipRarity(0.65, droppedUnique ? 0.05 : 0.28, droppedMythic ? 0.02 : 0.14, droppedPink ? 0.01 : 0.05);
      if (er === 'normal' || er === 'magic') er = 'rare';
      if (er === 'unique') droppedUnique = true;
      if (er === 'mythic') droppedMythic = true;
      if (er === 'pink') droppedPink = true;
      drops.push(makeEquipmentDrop(generateItem({ ilvl, rarity: er })));
    }

    drops.push(makeGemDrop());

    // Guaranteed Waystone progression drop (next tier, up to T10)
    const nextTier = Math.min(10, tier + 1);
    const wsRarity = Math.random() < 0.45 ? 'rare' : Math.random() < 0.75 ? 'magic' : 'normal';
    drops.push(makeWaystoneDrop(nextTier, wsRarity));
  }

  return drops;
}

/**
 * Dismantles an unwanted item into Gold and optional crafting Currency Orbs.
 */
export function salvageItem(item) {
  if (!item) return { gold: 0, currencyId: null, message: '无可分解物品' };
  const ilvl = item.ilvl || 1;
  if (item.rarity === 'pink') {
    const gold = 320 + ilvl * 8;
    return { gold, currencyId: 'exalted', message: `分解至臻粉色装备获得 ${gold} 星币与 1 枚崇高石` };
  }
  if (item.rarity === 'mythic') {
    const gold = 160 + ilvl * 5;
    return { gold, currencyId: 'exalted', message: `分解神话红色装备获得 ${gold} 星币与 1 枚崇高石` };
  }
  if (item.rarity === 'unique') {
    const gold = 80 + ilvl * 3;
    const cur = Math.random() < 0.45 ? 'exalted' : 'chaos';
    return { gold, currencyId: cur, message: `分解传奇橙色装备获得 ${gold} 星币与 1 枚${CURRENCY_BY_ID[cur].name}` };
  }
  if (item.rarity === 'rare') {
    const gold = 30 + ilvl * 2;
    const cur = Math.random() < 0.35 ? 'chaos' : Math.random() < 0.7 ? 'alchemy' : 'regal';
    return { gold, currencyId: cur, message: `分解史诗紫色装备获得 ${gold} 星币与 1 枚${CURRENCY_BY_ID[cur].name}` };
  }
  if (item.rarity === 'magic') {
    const gold = 14 + ilvl;
    const cur = Math.random() < 0.5 ? 'augment' : 'transmute';
    return { gold, currencyId: cur, message: `分解魔法蓝色装备获得 ${gold} 星币与 1 枚${CURRENCY_BY_ID[cur].name}` };
  }
  const gold = 6 + Math.floor(ilvl * 0.5);
  return { gold, currencyId: null, message: `分解精良绿色装备获得 ${gold} 星币` };
}
