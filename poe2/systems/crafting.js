// Path of Starglade (星穹流放) — PoE 2 Currency Crafting Engine
// Supports all 6 Currency Orbs on Equipment items & Waystone maps.

import { CURRENCY_BY_ID } from '../data/items.js';
import { createWaystone, addWaystoneMods } from '../data/monsters.js';
import { rollAffixForSlot, rollRareItemName } from './loot.js';

function cloneItem(item) {
  return {
    ...item,
    implicit: item.implicit ? { ...item.implicit } : null,
    mods: (item.mods || []).map((m) => ({ ...m })),
  };
}

/**
 * Checks whether a currency orb can legally be applied to an equipment item or waystone.
 */
export function canApplyCurrency(currencyId, target) {
  if (!target || !CURRENCY_BY_ID[currencyId]) return false;

  if (target.kind === 'waystone') {
    if (currencyId === 'transmute') return target.rarity === 'normal';
    if (currencyId === 'alchemy') return target.rarity === 'normal';
    if (currencyId === 'regal') return target.rarity === 'magic';
    if (currencyId === 'chaos') return target.rarity === 'rare';
    if (currencyId === 'augment') return target.rarity === 'magic' && (target.mods?.length || 0) < 2;
    if (currencyId === 'exalted') return target.rarity === 'rare' && (target.mods?.length || 0) < 6;
    return false;
  }

  if (target.rarity === 'unique' || target.rarity === 'mythic' || target.rarity === 'pink') return false;
  const modCount = (target.mods || []).length;

  switch (currencyId) {
    case 'transmute':
      return target.rarity === 'normal';
    case 'augment':
      return target.rarity === 'magic' && modCount < 2;
    case 'alchemy':
      return target.rarity === 'normal';
    case 'regal':
      return target.rarity === 'magic';
    case 'chaos':
      return target.rarity === 'rare';
    case 'exalted':
      return target.rarity === 'rare' && modCount < 6;
    default:
      return false;
  }
}

/**
 * Applies a PoE crafting currency orb to a Waystone map.
 */
export function applyCurrencyToWaystone(currencyId, waystone) {
  const cur = CURRENCY_BY_ID[currencyId];
  if (!cur) return { ok: false, message: '未知的通货类型', item: waystone };
  if (!waystone || waystone.kind !== 'waystone') {
    return { ok: false, message: '目标不是异界引路石', item: waystone };
  }

  if (currencyId === 'transmute') {
    if (waystone.rarity !== 'normal') {
      return { ok: false, message: '蜕变石只能用于普通(白色)引路石', item: waystone };
    }
    const next = createWaystone(waystone.tier, 'magic');
    next.uid = waystone.uid;
    return { ok: true, message: `蜕变成功！${next.name} 升级为魔法引路石 (+${next.mods.length}条词缀)`, item: next };
  }

  if (currencyId === 'alchemy') {
    if (waystone.rarity !== 'normal') {
      return { ok: false, message: '点金石只能用于普通(白色)引路石', item: waystone };
    }
    const next = createWaystone(waystone.tier, 'rare');
    next.uid = waystone.uid;
    return { ok: true, message: `点金成功！${next.name} 升华为稀有异界地图 (+${next.iirPct}%稀有度)`, item: next };
  }

  if (currencyId === 'chaos') {
    if (waystone.rarity !== 'rare') {
      return { ok: false, message: '混沌石只能重铸稀有(黄色)引路石', item: waystone };
    }
    const next = createWaystone(waystone.tier, 'rare');
    next.uid = waystone.uid;
    return { ok: true, message: `混沌重铸完成！${next.name} 已刷新地图词缀 (+${next.iirPct}%稀有度)`, item: next };
  }

  if (currencyId === 'augment') {
    if (waystone.rarity !== 'magic' || (waystone.mods?.length || 0) >= 2) {
      return { ok: false, message: '增幅石只能用于词缀少于2条的魔法引路石', item: waystone };
    }
    const next = { ...waystone, mods: waystone.mods.map((m) => ({ ...m })) };
    addWaystoneMods(next, 1);
    return { ok: true, message: `增幅成功！引路石新增 1 条地图词缀`, item: next };
  }

  if (currencyId === 'regal') {
    if (waystone.rarity !== 'magic') {
      return { ok: false, message: '富豪石只能用于魔法(蓝色)引路石', item: waystone };
    }
    const next = { ...waystone, rarity: 'rare', mods: waystone.mods.map((m) => ({ ...m })) };
    addWaystoneMods(next, 1);
    return { ok: true, message: `富豪升华成功！引路石升级为稀有地图`, item: next };
  }

  if (currencyId === 'exalted') {
    if (waystone.rarity !== 'rare' || (waystone.mods?.length || 0) >= 6) {
      return { ok: false, message: '崇高石只能用于未满6条词缀的稀有引路石', item: waystone };
    }
    const next = { ...waystone, mods: waystone.mods.map((m) => ({ ...m })) };
    addWaystoneMods(next, 1);
    return { ok: true, message: `崇高注入成功！地图收益进一步飙升`, item: next };
  }

  return { ok: false, message: '该通货无法作用于此引路石', item: waystone };
}

/**
 * Applies one of the 6 crafting currency orbs to an equipment item (or waystone).
 * Returns { ok: boolean, message: string, item: object, addedMod?: object }.
 */
export function applyCurrencyToItem(currencyId, item) {
  const cur = CURRENCY_BY_ID[currencyId];
  if (!cur) {
    return { ok: false, message: '未知的通货类型', item };
  }
  if (!item) {
    return { ok: false, message: '请先选择一件目标装备', item };
  }
  if (item.kind === 'waystone') {
    return applyCurrencyToWaystone(currencyId, item);
  }
  if (item.rarity === 'unique' || item.rarity === 'mythic' || item.rarity === 'pink') {
    return { ok: false, message: '传奇、神话与至臻装备的词缀已由神力铸定，无法使用通货修改', item };
  }

  const next = cloneItem(item);
  const ilvl = next.ilvl || 1;
  const baseName = next.baseName || next.name;

  switch (currencyId) {
    case 'transmute': {
      if (next.rarity !== 'normal') {
        return { ok: false, message: '蜕变石只能用于普通(白色)装备', item };
      }
      next.rarity = 'magic';
      next.mods = [];
      const count = Math.random() < 0.55 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const mod = rollAffixForSlot(next.slot, ilvl, next.mods);
        if (mod) next.mods.push(mod);
      }
      next.name = `魔化·${baseName}`;
      return {
        ok: true,
        message: `蜕变成功！${next.name} 获得 ${next.mods.length} 条魔法词缀`,
        item: next,
        addedMod: next.mods[next.mods.length - 1] || null,
      };
    }

    case 'augment': {
      if (next.rarity !== 'magic') {
        return { ok: false, message: '增幅石只能用于魔法(蓝色)装备', item };
      }
      if (next.mods.length >= 2) {
        return { ok: false, message: '该魔法装备已拥有 2 条词缀上限', item };
      }
      const mod = rollAffixForSlot(next.slot, ilvl, next.mods);
      if (!mod) {
        return { ok: false, message: '该部位已无可用追加词缀', item };
      }
      next.mods.push(mod);
      return {
        ok: true,
        message: `增幅成功！新增词缀：${mod.text} (T${mod.tier})`,
        item: next,
        addedMod: mod,
      };
    }

    case 'alchemy': {
      if (next.rarity !== 'normal') {
        return { ok: false, message: '点金石只能用于普通(白色)装备', item };
      }
      next.rarity = 'rare';
      next.mods = [];
      for (let i = 0; i < 4; i++) {
        const mod = rollAffixForSlot(next.slot, ilvl, next.mods);
        if (mod) next.mods.push(mod);
      }
      next.name = rollRareItemName(baseName);
      return {
        ok: true,
        message: `点金成功！铸成稀有装备「${next.name}」(${next.mods.length}词缀)`,
        item: next,
        addedMod: next.mods[next.mods.length - 1] || null,
      };
    }

    case 'regal': {
      if (next.rarity !== 'magic') {
        return { ok: false, message: '富豪石只能用于魔法(蓝色)装备', item };
      }
      next.rarity = 'rare';
      const mod = rollAffixForSlot(next.slot, ilvl, next.mods);
      if (mod) next.mods.push(mod);
      next.name = rollRareItemName(baseName);
      return {
        ok: true,
        message: `富豪升华成功！「${next.name}」新增：${mod ? mod.text : '稀有词缀'}`,
        item: next,
        addedMod: mod || null,
      };
    }

    case 'chaos': {
      if (next.rarity !== 'rare') {
        return { ok: false, message: '混沌石只能重铸稀有(黄色)装备', item };
      }
      next.mods = [];
      const count = Math.random() < 0.45 ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const mod = rollAffixForSlot(next.slot, ilvl, next.mods);
        if (mod) next.mods.push(mod);
      }
      next.name = rollRareItemName(baseName);
      return {
        ok: true,
        message: `混沌重铸完成！「${next.name}」焕新 ${next.mods.length} 条强力词缀`,
        item: next,
        addedMod: next.mods[0] || null,
      };
    }

    case 'exalted': {
      if (next.rarity !== 'rare') {
        return { ok: false, message: '崇高石只能用于稀有(黄色)装备', item };
      }
      if (next.mods.length >= 6) {
        return { ok: false, message: '该稀有装备已达 6 条词缀上限！', item };
      }
      const mod = rollAffixForSlot(next.slot, ilvl, next.mods);
      if (!mod) {
        return { ok: false, message: '该部位已无更多可追加词缀', item };
      }
      next.mods.push(mod);
      return {
        ok: true,
        message: `崇高神力注入！新增词缀：${mod.text} (T${mod.tier})`,
        item: next,
        addedMod: mod,
      };
    }

    default:
      return { ok: false, message: '无法使用该通货', item };
  }
}
