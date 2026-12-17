// ============================================================================
// poe2/ui/uiManager.js — Unified PoE 2 UI Facade
//   Coordinates Title Screen, Action HUD, Tooltips, Inventory/Crafting,
//   Skill Gems, Constellation Passive Tree, and Waystone Map Device.
// ============================================================================

import { CLASSES, CLASS_BY_ID } from '../data/classes.js';
import { ACTIVE_SKILL_BY_ID, SUPPORT_GEM_BY_ID, computeEffectiveSkill } from '../data/skills.js';
import { CURRENCIES } from '../data/items.js';
import { gearUrl } from '../data/gear.js';
import { getSaveSummary } from '../systems/save.js';
import { ICON_ATLAS as BRIDGE_ICON_ATLAS } from '../assetBridge.js';

import { createTooltipController } from './tooltips.js';
import { createTitleScreen } from './titleScreen.js';
import { createHud } from './hud.js';
import { createInventoryPanel } from './inventoryPanel.js';
import { createStashPanel } from './stashPanel.js';
import { createGemsPanel } from './gemsPanel.js';
import { createPassiveTreePanel } from './passiveTreePanel.js';
import { createMapDevicePanel } from './mapDevicePanel.js';
import { createGmPanel } from './gmPanel.js';
import { createSettingsPanel } from './settingsPanel.js';

const skillIcons = new Map(Object.values(ACTIVE_SKILL_BY_ID)
  .filter(skill => skill.iconUrl)
  .map(skill => [skill.iconIndex, { url: skill.iconUrl, cols: 1, rows: 1 }]));

const FALLBACK_ICON_ATLAS = {
  spells: { url: './art/deck/spells.webp', cols: 3, rows: 3, tileW: 168, tileH: 168, imgW: 504, imgH: 504 },
  skills: { url: './art/start/moves.webp', cols: 4, rows: 10, tileW: 106, tileH: 106, imgW: 424, imgH: 1060 },
};

function formatSaveSummary(summary) {
  if (!summary) return '';
  const cls = CLASS_BY_ID[summary.classId];
  const clsName = cls?.name || summary.classId;
  return `${clsName} Lv.${summary.level ?? 1} · T${summary.highestWaystoneTier ?? 1}`;
}

export function createUIManager(containerEl, callbacks = {}, options = {}) {
  const host = containerEl || document.body;
  const rootEl = document.createElement('div');
  rootEl.className = 'poe-ui-root';
  host.appendChild(rootEl);

  let iconAtlas = options.iconAtlas || BRIDGE_ICON_ATLAS || FALLBACK_ICON_ATLAS;

  function applyIconStyle(el, atlasName, index = 0, sizePx = 32, fallbackColor = null, fallbackLabel = '') {
    if (!el) return;
    if (atlasName === 'equip') {
      el.textContent = '';
      el.style.background = `url("${gearUrl(index)}") center / contain no-repeat`;
      if (!el.closest('.poe-dnf-cell')) {
        el.style.width = el.style.height = sizePx + 'px';
      }
      return;
    }
    // Map 'spells' requests to the 4x10 (40-icon) 'skills' atlas so all 18 active skills get unique icons!
    const resolvedName = (atlasName === 'spells' && (iconAtlas?.skills || FALLBACK_ICON_ATLAS.skills))
      ? 'skills'
      : atlasName;
    const custom = atlasName === 'spells' && skillIcons.get(index);
    const meta = custom || iconAtlas?.[resolvedName] || FALLBACK_ICON_ATLAS[resolvedName];
    if (meta && meta.url && meta.cols > 0 && meta.rows > 0) {
      const total = meta.cols * meta.rows;
      const safeIdx = (((Math.floor(index) || 0) % total) + total) % total;
      const col = safeIdx % meta.cols;
      const row = Math.floor(safeIdx / meta.cols);
      const posX = meta.cols > 1 ? (col / (meta.cols - 1)) * 100 : 0;
      const posY = meta.rows > 1 ? (row / (meta.rows - 1)) * 100 : 0;
      const url = meta.url.replace(/^\.\.\//, './');

      el.style.backgroundImage = `url("${url}")`;
      el.style.backgroundSize = `${meta.cols * 100}% ${meta.rows * 100}%`;
      el.style.backgroundPosition = `${posX.toFixed(4)}% ${posY.toFixed(4)}%`;
      el.style.backgroundColor = '#0c0e14';
      el.textContent = '';
      if (fallbackColor) {
        el.style.boxShadow = `inset 0 0 0 1px ${fallbackColor}55`;
      }
      return;
    }

    // Pure CSS fallback if atlas missing
    el.style.backgroundImage = '';
    el.style.backgroundColor = fallbackColor || '#262320';
    el.style.display = 'grid';
    el.style.placeItems = 'center';
    el.style.fontSize = `${Math.max(11, Math.round(sizePx * 0.42))}px`;
    el.style.fontWeight = '700';
    el.style.color = '#fff4da';
    el.textContent = fallbackLabel || '?';
  }

  const tooltip = createTooltipController(rootEl, { applyIconStyle });

  const titleScreen = createTitleScreen(rootEl, {
    onStartGame: (classId, resumeSave, mapId) => {
      callbacks.onStartGame?.(classId, resumeSave, mapId);
    },
    applyIconStyle,
    tooltip,
    onOpenSettings: () => openPanel('settings'),
  });

  // Configure Title Screen immediately with canonical class & save data
  const initialSave = getSaveSummary();
  titleScreen.configure({
    classes: CLASSES,
    skillsById: ACTIVE_SKILL_BY_ID,
    hasSavedGame: Boolean(initialSave),
    savedSummary: formatSaveSummary(initialSave),
  });

  const hud = createHud(rootEl, {
    callbacks,
    tooltip,
    applyIconStyle,
  });

  let activePanelName = null;
  let lastSnapshot = null;
  let lastPanelRenderAt = 0;
  let lastPanelDigest = '';

  const panels = {
    inventory: createInventoryPanel(rootEl, {
      callbacks,
      tooltip,
      applyIconStyle,
      onClose: () => closePanel('inventory'),
    }),
    stash: createStashPanel(rootEl, {
      callbacks,
      tooltip,
      applyIconStyle,
      onClose: () => closePanel('stash'),
    }),
    gems: createGemsPanel(rootEl, {
      callbacks,
      tooltip,
      applyIconStyle,
      onClose: () => closePanel('gems'),
    }),
    passive: createPassiveTreePanel(rootEl, {
      callbacks,
      tooltip,
      onClose: () => closePanel('passive'),
    }),
    map: createMapDevicePanel(rootEl, {
      callbacks,
      tooltip,
      onClose: () => closePanel('map'),
    }),
    gm: createGmPanel(rootEl, {
      callbacks,
      onClose: () => closePanel('gm'),
    }),
    settings: createSettingsPanel(rootEl, {
      callbacks,
      onClose: () => closePanel('settings'),
    }),
  };

  panels.inventory.configure({ currencyOrbs: CURRENCIES });

  function closeAllPanels() {
    for (const p of Object.values(panels)) p.hide();
    activePanelName = null;
    hud.setActivePanelButton(null);
    tooltip.hide();
  }

  function closePanel(name) {
    const p = panels[name];
    if (!p) return;
    p.hide();
    if (activePanelName === name) {
      if (name === 'stash' && panels.inventory.isOpen()) activePanelName = 'inventory';
      else if (name === 'inventory' && panels.stash.isOpen()) activePanelName = 'stash';
      else activePanelName = null;
      hud.setActivePanelButton(activePanelName);
    }
    tooltip.hide();
  }

  function openPanel(name) {
    const target = panels[name];
    if (!target) return;
    const isInvStashPair = (a, b) =>
      (a === 'inventory' && b === 'stash') || (a === 'stash' && b === 'inventory');
    for (const [key, p] of Object.entries(panels)) {
      if (key !== name && !isInvStashPair(key, name) && p.isOpen()) p.hide();
    }
    activePanelName = name;
    target.show(lastSnapshot);
    hud.setActivePanelButton(name === 'stash' && panels.inventory.isOpen() ? 'inventory' : name);
  }

  function togglePanel(name) {
    const target = panels[name];
    if (!target) return false;
    if (target.isOpen()) {
      closePanel(name);
      return false;
    }
    openPanel(name);
    return true;
  }

  hud.setPanelToggleHandler((name) => togglePanel(name));

  // Normalize snapshot so engine can pass either enriched objects or raw system state fields
  function normalizeSnapshot(raw) {
    if (!raw) return null;
    const stats = raw.stats || {};
    const player = raw.player || {};
    const pLvl = player.level ?? raw.level ?? 1;

    // Ensure skillSlots always carry .skill, .supports (objects), and .computed
    let skillSlots = raw.skillSlots;
    if (Array.isArray(skillSlots)) {
      skillSlots = skillSlots.map((slot) => {
        if (!slot) return null;
        if (slot.skill && slot.computed && Array.isArray(slot.supports) && (!slot.supports.length || typeof slot.supports[0] === 'object')) {
          return slot;
        }
        const skill = slot.skill || (slot.skillId ? ACTIVE_SKILL_BY_ID[slot.skillId] : null);
        const rawSups = slot.supports || slot.supportIds || [];
        const supports = rawSups.map(s => (typeof s === 'string' ? SUPPORT_GEM_BY_ID[s] : s)).filter(Boolean);
        const supportIds = supports.map(s => s.id);
        const level = slot.level ?? pLvl;
        const computed = slot.computed || (skill ? computeEffectiveSkill(skill.id, level, supportIds, stats) : null);
        return {
          ...slot,
          skill,
          supports,
          supportIds,
          level,
          computed,
        };
      });
    }

    return {
      ...raw,
      player: {
        ...player,
        hp: player.hp ?? player.life ?? raw.life ?? 0,
        maxHp: player.maxHp ?? stats.maxLife ?? 100,
        mp: player.mp ?? player.mana ?? raw.mana ?? 0,
        maxMp: player.maxMp ?? stats.maxMana ?? 100,
        es: player.es ?? raw.es ?? 0,
        maxEs: player.maxEs ?? stats.maxEs ?? 0,
        gold: player.gold ?? raw.gold ?? 0,
        level: pLvl,
        xp: player.xp ?? raw.xp ?? 0,
        passivePoints: player.passivePoints ?? raw.passivePoints ?? 0,
        className: player.className ?? stats.className ?? CLASS_BY_ID[player.classId || raw.classId]?.name ?? '',
        passiveStartNodeId: player.passiveStartNodeId ?? CLASS_BY_ID[player.classId || raw.classId]?.passiveStartNodeId,
      },
      stats,
      skillSlots,
      currencies: raw.currencies || raw.currency || {},
    };
  }

  function computePanelDigest(snap) {
    if (!snap) return '';
    const c = snap.currencies || {};
    const cStr = `${c.transmute || 0},${c.augment || 0},${c.alchemy || 0},${c.regal || 0},${c.chaos || 0},${c.exalted || 0}`;
    const eq = snap.equipment || {};
    const eqStr = Object.values(eq).map(i => i ? `${i.uid || i.id}:${i.rarity}:${i.mods?.length || 0}` : '-').join('|');
    const inv = snap.inventory || [];
    const invStr = inv.map(i => i ? `${i.uid || i.id}:${i.rarity}:${i.mods?.length || 0}:${i.bagCell}` : '-').join('|');
    const skStr = (snap.skillSlots || []).map(s => s ? `${s.skill?.id || ''}:${(s.supportIds || []).join(',')}` : '-').join('|');
    const pt = snap.passiveTree?.allocated || snap.allocatedPassives || [];
    const ptLen = pt instanceof Set ? pt.size : pt.length;
    const ws = snap.waystones || [];
    const wsStr = ws.map(w => `${w.uid || w.tier}:${w.rarity}:${w.mods?.length || 0}`).join('|');
    const st = snap.stash;
    const stStr = st ? `${st.activeTab}:${(st.tabs || []).map(t => `${t.name}:${t.color}:${(t.items || []).map(i => i ? `${i.uid || i.id}:${i.bagCell ?? ''}` : '-').join(';')}`).join(',')}` : '';
    return `${snap.player.level}|${Math.floor(snap.player.gold)}|${snap.player.passivePoints}|${ptLen}|${cStr}|${eqStr}|${invStr}|${skStr}|${wsStr}|${stStr}|${snap.gmGodMode ? 1 : 0}|${snap.gmNoShake ? 1 : 0}|${snap.zone?.escalationStage || 1}`;
  }

  function update(snapshot, dt = 0.016) {
    const norm = normalizeSnapshot(snapshot);
    lastSnapshot = norm;
    hud.update(norm, dt);

    const anyOpen = Object.values(panels).some(p => p.isOpen());
    if (anyOpen) {
      const now = performance.now();
      const digest = computePanelDigest(norm);
      // Re-render open modal immediately on structural/crafting changes, or throttled every 220ms for live stat updates
      if (digest !== lastPanelDigest || now - lastPanelRenderAt > 220) {
        lastPanelDigest = digest;
        lastPanelRenderAt = now;
        for (const p of Object.values(panels)) {
          if (p.isOpen()) p.update(norm);
        }
      }
    }
  }

  function forcePanelRefresh(snapshot) {
    if (snapshot) lastSnapshot = normalizeSnapshot(snapshot);
    lastPanelDigest = '';
    if (lastSnapshot) {
      for (const p of Object.values(panels)) {
        if (p.isOpen()) p.update(lastSnapshot);
      }
    }
  }

  function handleEscape() {
    if (panels.inventory.cancelCrafting()) return true;
    if (activePanelName) {
      closeAllPanels();
      return true;
    }
    if (hud.isOverlayMapOpen()) {
      hud.toggleOverlayMap(false);
      return true;
    }
    return false;
  }

  function showTitle(opts = {}) {
    closeAllPanels();
    hud.hide();
    const save = getSaveSummary();
    titleScreen.configure({
      classes: opts.classes || CLASSES,
      skillsById: opts.skillsById || ACTIVE_SKILL_BY_ID,
      hasSavedGame: typeof opts.hasSavedGame === 'boolean' ? opts.hasSavedGame : Boolean(save),
      savedSummary: typeof opts.savedSummary === 'string' ? opts.savedSummary : formatSaveSummary(save),
    });
    titleScreen.show();
  }

  function showGame() {
    titleScreen.hide();
    hud.show();
  }

  return {
    rootEl,
    showTitle,
    showGame,
    update,
    forcePanelRefresh,
    openPanel,
    closePanel,
    togglePanel,
    closeAllPanels,
    getOpenPanel: () => activePanelName,
    isAnyModalOpen: () => Boolean(activePanelName),
    toggleOverlayMap: (force) => hud.toggleOverlayMap(force),
    isOverlayMapOpen: () => hud.isOverlayMapOpen(),
    handleEscape,
    spawnDamageNumber: (opts) => hud.spawnDamageNumber(opts),
    pushToast: (text, kind, durationMs) => hud.pushToast(text, kind, durationMs),
    pushLootLog: (entry) => hud.pushLootLog(entry),
    setIconAtlas: (atlas) => {
      if (atlas) iconAtlas = atlas;
    },
    destroy() {
      titleScreen.destroy();
      hud.destroy();
      for (const p of Object.values(panels)) p.destroy();
      tooltip.destroy();
      rootEl.remove();
    },
  };
}
