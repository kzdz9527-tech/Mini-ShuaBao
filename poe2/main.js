// Path of Starglade (星穹流放) — Main Bootstrapper & Systems-UI-Engine Coordinator

import * as bridge from './assetBridge.js';
import { getClassById } from './data/classes.js';
import { PASSIVE_NODES, PASSIVE_BY_ID, canAllocateNode, canRefundNode } from './data/passives.js';
import { createWaystone } from './data/monsters.js';
import { computeCharacterStats, createInitialCharacterState } from './systems/stats.js';
import { salvageItem } from './systems/loot.js';
import { canStore, moveInBag } from './systems/bag.js';
import { gearInfo } from './data/gear.js';
import { applyCurrencyToItem, applyCurrencyToWaystone } from './systems/crafting.js';
import { saveProgress, loadProgress, clearProgress } from './systems/save.js';
import { createUIManager } from './ui/uiManager.js';
import { createWorldLoop } from './engine/worldLoop.js';

function showBootError(err) {
  console.error('[PoE2 Boot Error]', err);
  const el = document.getElementById('poe2-boot-err');
  if (!el) return;
  el.hidden = false;
  el.innerHTML = `
    <h3 style="margin:0 0 10px;color:#f5c16c">疯狂刷刷刷初始化失败</h3>
    <p style="margin:0 0 12px;font-size:13px;opacity:0.9">${String(err?.message || err)}</p>
    <button type="button" onclick="location.reload()" style="background:#8a642c;color:#fff;border:1px solid #d4a759;padding:8px 18px;cursor:pointer">重新加载</button>
  `;
}

function hydrateLoadedState(saved) {
  const cls = getClassById(saved.classId || 'vesk');
  const fresh = createInitialCharacterState(cls.id);
  const state = {
    ...fresh,
    ...saved,
    currencies: { ...fresh.currencies, ...(saved.currencies || {}) },
    equipment: { ...fresh.equipment, ...(saved.equipment || {}) },
    buffs: [],
  };
  if (state.equipment.offhand) {
    state.inventory.push(state.equipment.offhand);
    delete state.equipment.offhand;
  }
  for (const item of [...state.inventory, ...Object.values(state.equipment),
    ...(saved.stash?.tabs || []).flatMap(tab => tab?.items || [])]) {
    if (!item?.slot) continue;
    if (item.slot === 'offhand') item.slot = item.baseId === 'offhand_quiver' ? 'belt' : 'weapon';
    Object.assign(item, gearInfo(item));
  }
  if (Array.isArray(state.allocatedPassives)) {
    state.allocatedPassives = state.allocatedPassives.filter((id) => Boolean(PASSIVE_BY_ID[id]));
  }
  if (!Array.isArray(state.allocatedPassives) || state.allocatedPassives.length === 0) {
    state.allocatedPassives = [cls.passiveStartNodeId];
  }
  if (!Array.isArray(state.waystones) || state.waystones.length === 0) {
    state.waystones = [createWaystone(1, 'normal')];
  }
  if (!Array.isArray(state.flasks) || state.flasks.length < 2) {
    state.flasks = fresh.flasks;
  }
  const rawTabs = Array.isArray(state.stash?.tabs) && state.stash.tabs.length
    ? state.stash.tabs.slice(0, 10)
    : [{ id: 'stash_1', name: '仓库 1', color: '#c8a25a', items: [] }];
  state.stash = {
    activeTab: Math.max(0, Math.min(rawTabs.length - 1, state.stash?.activeTab ?? 0)),
    tabs: rawTabs.map((t, i) => ({
      id: t?.id || `stash_${i + 1}`,
      name: t?.name || `仓库 ${i + 1}`,
      color: t?.color || '#c8a25a',
      items: Array.isArray(t?.items) ? t.items : [],
    })),
  };
  const stats = computeCharacterStats(state);
  state.life = stats.maxLife;
  state.mana = stats.maxMana;
  state.es = stats.maxEs;
  return state;
}

async function boot() {
  const canvas = document.getElementById('poe2-canvas');
  const uiContainer = document.getElementById('poe2-ui');
  if (!canvas || !uiContainer) {
    throw new Error('缺少必要的页面容器 (#poe2-canvas 或 #poe2-ui)');
  }

  const audio = bridge.createAudioEngine();

  let charState = null;
  let worldLoop = null;
  let pendingStart = null;

  function refreshUI() {
    if (!worldLoop || !charState) return;
    worldLoop.recomputeStats();
    ui.forcePanelRefresh(worldLoop.buildSnapshot());
  }

  function persistState() {
    if (charState) saveProgress(charState);
  }

  function launchPreparedGame(classId, resumeSave, mapId = 'index') {
    if (resumeSave) {
      const loaded = loadProgress();
      charState = loaded ? hydrateLoadedState(loaded) : createInitialCharacterState(classId || 'vesk');
    } else {
      charState = createInitialCharacterState(classId || 'vesk');
    }

    ui.showGame();
    worldLoop.startSession(charState, charState.waystones[0], mapId);
    persistState();
  }

  const callbacks = {
    onStartGame(classId, resumeSave, mapId = 'index') {
      audio.unlock();
      audio.play('ui.click', { volume: 0.55 });

      if (!worldLoop) {
        pendingStart = { classId, resumeSave, mapId };
        ui.pushToast('正在加载星穹异界 3D 战场，请稍候...', 'info', 2500);
        return;
      }
      launchPreparedGame(classId, resumeSave, mapId);
    },

    onDodge() {
      if (ui.isAnyModalOpen()) return;
      audio.unlock();
      worldLoop?.triggerDodgeRoll();
    },

    onCastSlot(slotIdx) {
      audio.unlock();
      worldLoop?.castSkillSlot(slotIdx);
    },

    onUseFlask(idx) {
      audio.unlock();
      worldLoop?.useFlask(idx);
    },

    onEquipItem(invIdx) {
      if (!charState) return;
      const item = charState.inventory[invIdx];
      if (!item || !item.slot) return;
      const targetSlot = item.slot;
      const prevEquipped = charState.equipment[targetSlot] || null;
      if (prevEquipped && !canStore(charState.inventory, prevEquipped, invIdx)) {
        ui.pushToast('换下的装备放不进背包，请先整理空间', 'error', 2300);
        return;
      }
      if (prevEquipped) prevEquipped.bagCell = item.bagCell;
      delete item.bagCell;
      charState.equipment[targetSlot] = item;
      if (prevEquipped) {
        charState.inventory[invIdx] = prevEquipped;
      } else {
        charState.inventory.splice(invIdx, 1);
      }
      audio.play('shop.buy', { volume: 0.6 });
      refreshUI();
      persistState();
    },

    onMoveItem(index, cell) {
      if (!charState || !moveInBag(charState.inventory, index, cell)) return;
      refreshUI();
      persistState();
    },

    onSortInventory() {
      if (!charState || !Array.isArray(charState.inventory)) return;
      for (const it of charState.inventory) if (it) delete it.bagCell;
      const rank = { pink: 6, mythic: 5, unique: 4, rare: 3, magic: 2, normal: 1 };
      charState.inventory.sort((a, b) => {
        const ra = rank[a?.rarity] || 0;
        const rb = rank[b?.rarity] || 0;
        if (rb !== ra) return rb - ra;
        return (b?.ilvl || 0) - (a?.ilvl || 0);
      });
      audio.play('ui.click', { volume: 0.5 });
      refreshUI();
      persistState();
    },

    onUnequipSlot(slotName) {
      if (!charState) return;
      const item = charState.equipment[slotName];
      if (!item) return;
      if (!canStore(charState.inventory, item)) {
        ui.pushToast('背包已满，无法卸下装备！', 'error', 2000);
        return;
      }
      charState.equipment[slotName] = null;
      charState.inventory.push(item);
      audio.play('ui.click', { volume: 0.5 });
      refreshUI();
      persistState();
    },

    onCraftItem(currencyId, target) {
      if (!charState || !target || !target.item) return;
      const owned = charState.currencies[currencyId] || 0;
      if (owned <= 0) {
        ui.pushToast('通货数量不足！', 'error', 1800);
        return;
      }
      const res = applyCurrencyToItem(currencyId, target.item);
      if (!res.ok) {
        ui.pushToast(res.message || '无法对此物品使用该通货', 'error', 2200);
        return;
      }
      charState.currencies[currencyId] = owned - 1;
      if (target.location === 'equipped' && target.slot) {
        charState.equipment[target.slot] = res.item;
      } else if (target.location === 'inventory' && typeof target.index === 'number') {
        charState.inventory[target.index] = res.item;
      }
      audio.play('champion.levelup', { volume: 0.6 });
      ui.pushToast(res.message || '通货打造成功！', 'unique', 2400);
      refreshUI();
      persistState();
    },

    onSalvageItem(invIdx) {
      if (!charState) return;
      const item = charState.inventory[invIdx];
      if (!item) return;
      const res = salvageItem(item);
      charState.inventory.splice(invIdx, 1);
      charState.gold += res.gold || 0;
      if (res.currencyId) {
        charState.currencies[res.currencyId] = (charState.currencies[res.currencyId] || 0) + 1;
      }
      audio.play('gold.gain', { volume: 0.6 });
      ui.pushToast(res.message, 'info', 2200);
      refreshUI();
      persistState();
    },

    onToggleStash() {
      ui.togglePanel?.('stash');
    },

    onStashSelectTab(tabIdx) {
      if (!charState?.stash?.tabs?.length) return;
      charState.stash.activeTab = Math.max(0, Math.min(charState.stash.tabs.length - 1, tabIdx));
      audio.play('ui.click', { volume: 0.45 });
      refreshUI();
      persistState();
    },

    onStashBuyTab() {
      if (!charState?.stash) return;
      const tabs = charState.stash.tabs;
      if (tabs.length >= 10) {
        ui.pushToast('已达到仓库页签上限（最多购买 9 个额外页签）！', 'error', 2200);
        return;
      }
      const cost = Math.max(500, tabs.length * 500);
      if ((charState.gold || 0) < cost) {
        ui.pushToast(`金币不足！购买新页签需要 ${cost} 金币`, 'error', 2200);
        return;
      }
      const palette = ['#4ade80', '#60a5fa', '#c084fc', '#fb923c', '#f87171', '#f472b6', '#38bdf8', '#c8a25a'];
      charState.gold -= cost;
      tabs.push({
        id: `stash_${Date.now()}_${tabs.length + 1}`,
        name: `仓库 ${tabs.length + 1}`,
        color: palette[(tabs.length - 1) % palette.length],
        items: [],
      });
      charState.stash.activeTab = tabs.length - 1;
      audio.play('shop.buy', { volume: 0.65 });
      ui.pushToast(`消耗 ${cost} 金币解锁新仓库页签（已购 ${tabs.length - 1}/9）！`, 'unique', 2400);
      refreshUI();
      persistState();
    },

    onStashRenameTab(tabIdx, name, color) {
      const tab = charState?.stash?.tabs?.[tabIdx];
      if (!tab) return;
      const cleanName = String(name || '').trim().slice(0, 12);
      tab.name = cleanName || `仓库 ${tabIdx + 1}`;
      if (typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color)) {
        tab.color = color;
      }
      audio.play('ui.click', { volume: 0.45 });
      refreshUI();
      persistState();
    },

    onStashDeposit(invIdx, targetTabIdx, targetCell) {
      if (!charState?.stash?.tabs?.length) return;
      const item = charState.inventory[invIdx];
      if (!item) return;
      const idx = typeof targetTabIdx === 'number' ? targetTabIdx : (charState.stash.activeTab ?? 0);
      const tab = charState.stash.tabs[idx] || charState.stash.tabs[0];
      const candidate = typeof targetCell === 'number' ? { ...item, bagCell: targetCell } : item;
      if (!canStore(tab.items, candidate, tab.items.length, 20, 18)) {
        ui.pushToast(`【${tab.name}】没有足够的连续空格`, 'error', 2200);
        return;
      }
      charState.inventory.splice(invIdx, 1);
      if (typeof targetCell === 'number') item.bagCell = targetCell;
      else delete item.bagCell;
      tab.items.push(item);
      audio.play('ui.click', { volume: 0.5 });
      refreshUI();
      persistState();
    },

    onStashMove(tabIdx, itemIdx, cell) {
      const tab = charState?.stash?.tabs?.[tabIdx];
      if (!tab?.items || !moveInBag(tab.items, itemIdx, cell, 20, 18)) return;
      audio.play('ui.click', { volume: 0.35 });
      refreshUI();
      persistState();
    },

    onStashWithdraw(tabIdx, itemIdx, targetCell) {
      if (!charState?.stash?.tabs?.length) return;
      const tab = charState.stash.tabs[tabIdx];
      const item = tab?.items?.[itemIdx];
      if (!item) return;
      const candidate = typeof targetCell === 'number' ? { ...item, bagCell: targetCell } : item;
      if (!canStore(charState.inventory, candidate)) {
        ui.pushToast('背包没有足够的连续空格，无法取出！', 'error', 2200);
        return;
      }
      tab.items.splice(itemIdx, 1);
      if (typeof targetCell === 'number') item.bagCell = targetCell;
      else delete item.bagCell;
      charState.inventory.push(item);
      audio.play('ui.click', { volume: 0.5 });
      refreshUI();
      persistState();
    },

    onStashDepositAll(kind, targetTabIdx) {
      if (!charState?.stash?.tabs?.length) return;
      const idx = typeof targetTabIdx === 'number' ? targetTabIdx : (charState.stash.activeTab ?? 0);
      const tab = charState.stash.tabs[idx] || charState.stash.tabs[0];
      let moved = 0, blocked = false;
      for (let i = charState.inventory.length - 1; i >= 0; i--) {
        const it = charState.inventory[i];
        if (!it) continue;
        const isProp = it.kind === 'prop' || it.kind === 'consumable' || !it.slot;
        if (kind === 'equip' && isProp) continue;
        if (kind === 'props' && !isProp) continue;
        if (!canStore(tab.items, it, tab.items.length, 20, 18)) { blocked = true; continue; }
        charState.inventory.splice(i, 1);
        delete it.bagCell;
        tab.items.push(it);
        moved++;
      }
      if (moved > 0) {
        audio.play('ui.click', { volume: 0.55 });
        ui.pushToast(`已将 ${moved} 件物品存入【${tab.name}】`, 'info', 2000);
        refreshUI();
        persistState();
      } else {
        ui.pushToast(blocked ? `【${tab.name}】空间不足！` : '背包中没有可存入的对应物品', 'info', 1800);
      }
    },

    onStashSort(tabIdx) {
      const tab = charState?.stash?.tabs?.[tabIdx];
      if (!tab?.items) return;
      for (const it of tab.items) if (it) delete it.bagCell;
      const rank = { pink: 6, mythic: 5, unique: 4, rare: 3, magic: 2, normal: 1 };
      tab.items.sort((a, b) => {
        const ra = rank[a?.rarity] || 0;
        const rb = rank[b?.rarity] || 0;
        if (rb !== ra) return rb - ra;
        return (b?.ilvl || 0) - (a?.ilvl || 0);
      });
      audio.play('ui.click', { volume: 0.5 });
      refreshUI();
      persistState();
    },

    onAssignSkill(slotIdx, skillId) {
      if (!charState || slotIdx < 0 || slotIdx >= charState.skillSlots.length) return;
      const slot = charState.skillSlots[slotIdx];
      slot.skillId = skillId || null;
      if (slot.skillId) {
        slot.level = Math.max(1, 1 + Math.floor((charState.level - 1) / 2));
      }
      audio.play('ui.click', { volume: 0.55 });
      refreshUI();
      persistState();
    },

    onToggleSupport(slotIdx, supportId) {
      if (!charState || slotIdx < 0 || slotIdx >= charState.skillSlots.length) return;
      const slot = charState.skillSlots[slotIdx];
      if (!slot.supports) slot.supports = [];
      const existingIdx = slot.supports.indexOf(supportId);
      if (existingIdx >= 0) {
        slot.supports.splice(existingIdx, 1);
      } else {
        if (slot.supports.length >= 3) {
          ui.pushToast('每个技能最多镶嵌 3 颗辅助宝石，请先卸下一颗', 'error', 2200);
          return;
        }
        slot.supports.push(supportId);
      }
      audio.play('shop.buy', { volume: 0.55 });
      refreshUI();
      persistState();
    },

    onAllocatePassive(nodeId) {
      if (!charState) return;
      if ((charState.passivePoints || 0) <= 0) {
        ui.pushToast('没有可用的星轨天赋点！升级即可获得', 'error', 1800);
        return;
      }
      const cls = getClassById(charState.classId);
      const set = new Set(charState.allocatedPassives || []);
      if (!canAllocateNode(set, nodeId, cls.passiveStartNodeId)) {
        ui.pushToast('该节点尚未与已激活的星轨相连！', 'error', 1800);
        return;
      }
      set.add(nodeId);
      charState.allocatedPassives = Array.from(set);
      charState.passivePoints -= 1;
      audio.play('champion.levelup', { volume: 0.5 });
      refreshUI();
      persistState();
    },
    onAutoAllocatePassives() {
      if (!charState) return;
      if ((charState.passivePoints || 0) <= 0) {
        ui.pushToast('没有可用的星轨天赋点！升级即可获得', 'error', 1800);
        return;
      }
      const cls = getClassById(charState.classId);
      const startId = cls.passiveStartNodeId;
      const startNode = PASSIVE_NODES.find((n) => n.id === startId) || { x: 0, y: 0 };
      const set = new Set(charState.allocatedPassives || []);
      let allocatedCount = 0;

      const typeWeight = { notable: 0, minor: 1, start: 2, keystone: 3 };
      while ((charState.passivePoints || 0) > 0) {
        const candidates = PASSIVE_NODES.filter(
          (n) => !set.has(n.id) && canAllocateNode(set, n.id, startId)
        );
        if (candidates.length === 0) break;
        candidates.sort((a, b) => {
          const wa = typeWeight[a.type] ?? 1;
          const wb = typeWeight[b.type] ?? 1;
          if (wa !== wb) return wa - wb;
          const da = Math.hypot(a.x - startNode.x, a.y - startNode.y);
          const db = Math.hypot(b.x - startNode.x, b.y - startNode.y);
          return da - db;
        });
        set.add(candidates[0].id);
        charState.passivePoints -= 1;
        allocatedCount += 1;
      }

      if (allocatedCount > 0) {
        charState.allocatedPassives = Array.from(set);
        audio.play('champion.levelup', { volume: 0.6 });
        refreshUI();
        persistState();
        ui.pushToast(`一键加点完成：已点亮 ${allocatedCount} 个星轨节点！`, 'unique', 2200);
      } else {
        ui.pushToast('已点亮全部可用星轨节点！', 'info', 1800);
      }
    },

    onRefundPassive(nodeId) {
      if (!charState) return;
      const cls = getClassById(charState.classId);
      const set = new Set(charState.allocatedPassives || []);
      if (!canRefundNode(set, nodeId, cls.passiveStartNodeId)) {
        ui.pushToast('无法退回起点或会断开星轨连通性的节点', 'error', 2000);
        return;
      }
      set.delete(nodeId);
      charState.allocatedPassives = Array.from(set);
      charState.passivePoints += 1;
      audio.play('ui.click', { volume: 0.5 });
      refreshUI();
      persistState();
    },

    onOpenWaystone(waystone, waystoneIdx) {
      if (!charState || !waystone) return;
      // Consume waystone if player has > 1; always ensure at least 1 waystone remains
      if (typeof waystoneIdx === 'number' && charState.waystones.length > 1) {
        charState.waystones.splice(waystoneIdx, 1);
      }
      if (charState.waystones.length === 0) {
        charState.waystones.push(createWaystone(1, 'normal'));
      }
      ui.closeAllPanels();
      audio.play('blink', { volume: 0.75 });
      worldLoop.loadWaystoneMap(waystone);
      persistState();
    },

    onCraftWaystone(currencyId, waystoneIdx) {
      if (!charState || typeof waystoneIdx !== 'number') return;
      const ws = charState.waystones[waystoneIdx];
      if (!ws) return;
      const owned = charState.currencies[currencyId] || 0;
      if (owned <= 0) {
        ui.pushToast('通货数量不足！', 'error', 1800);
        return;
      }
      const res = applyCurrencyToWaystone(currencyId, ws);
      if (!res.ok) {
        ui.pushToast(res.message || '无法对该引路石使用此通货', 'error', 2200);
        return;
      }
      charState.currencies[currencyId] = owned - 1;
      charState.waystones[waystoneIdx] = res.item;
      audio.play('champion.levelup', { volume: 0.6 });
      ui.pushToast(res.message || '引路石强化成功！', 'unique', 2400);
      refreshUI();
      persistState();
    },

    onPickupLoot(lootId) {
      worldLoop?.requestPickupLoot(lootId);
    },

    onToggleMute() {
      audio.unlock();
      const next = !audio.isMuted();
      audio.setMuted(next);
      ui.pushToast(next ? '已静音' : '已开启音效', 'info', 1200);
    },

    onReturnToTown() {
      worldLoop?.respawnPlayer?.();
      ui.openPanel('map');
    },

    onRespawn() {
      worldLoop?.respawnPlayer();
    },
    onGmAction(action, payload) {
      if (action === 'autoAllocate') {
        callbacks.onAutoAllocatePassives();
        return;
      }
      worldLoop?.gmAction?.(action, payload);
    },
    onSettingsChanged(settings) {
      if (settings) {
        worldLoop?.setBeamSettings?.(settings);
      }
    },
  };

  const ui = createUIManager(uiContainer, callbacks, { iconAtlas: bridge.ICON_ATLAS });
  ui.showTitle();

  worldLoop = await createWorldLoop({
    canvas,
    bridge,
    audio,
    ui,
    onSaveRequested: persistState,
  });

  if (pendingStart) {
    const { classId, resumeSave, mapId } = pendingStart;
    pendingStart = null;
    launchPreparedGame(classId, resumeSave, mapId);
  }

  // Expose debug & automated QA playtest hooks
  window.__POE2_DEBUG__ = {
    getState() {
      return worldLoop?.getDebugInfo?.() || null;
    },
    getCharState() {
      return charState;
    },
    teleportToBoss() {
      return worldLoop?.teleportToBoss?.() || null;
    },
    teleportToNearestPack() {
      return worldLoop?.teleportToNearestPack?.() || null;
    },
    spawnLootTest() {
      return worldLoop?.spawnTestLootNearPlayer?.() || 0;
    },
    castSlot(idx) {
      return worldLoop?.castSkillSlot?.(idx) || false;
    },
    useFlask(idx) {
      return worldLoop?.useFlask?.(idx) || false;
    },
    dodgeRoll() {
      return worldLoop?.triggerDodgeRoll?.() || false;
    },
    openPanel(name) {
      ui.openPanel(name);
    },
    closeAllPanels() {
      ui.closeAllPanels();
    },
    toggleOverlayMap(force) {
      ui.toggleOverlayMap(force);
    },
    clearSave() {
      clearProgress();
    },
  };
}

boot().catch(showBootError);
