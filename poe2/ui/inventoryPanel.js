// ============================================================================
// Character equipment, crafting and multi-cell inventory
// ============================================================================

import { armoryHeader, emblem, inventoryStats } from './armoryArt.js';
import { escapeHtml } from './tooltips.js';
import { CURRENCIES, RARITIES, RARITY_ORDER } from '../data/items.js';
import { canApplyCurrency } from '../systems/crafting.js';
import { createHeroPreview3d } from './heroPreview3d.js';

const LEFT_EQUIP_SLOTS = [
  { key: 'helmet', label: '头盔' },
  { key: 'body', label: '胸甲' },
  { key: 'gloves', label: '护手' },
  { key: 'weapon', label: '武器' },
];

const RIGHT_EQUIP_SLOTS = [
  { key: 'amulet', label: '项链' },
  { key: 'ring', label: '戒指' },
  { key: 'belt', label: '腰带' },
  { key: 'boots', label: '战靴' },
];

const ALL_8_SLOTS = [...LEFT_EQUIP_SLOTS, ...RIGHT_EQUIP_SLOTS];

const CLASS_PORTRAIT_BY_ID = {
  vesk: './art/start/vesk.webp',
  sola: './art/start/sola.webp',
  kiri: './art/start/frostplume.webp',
  nix: './art/start/nix.webp',
};

const RARITY_SCORE_WEIGHT = {
  normal: 60,
  magic: 130,
  rare: 260,
  unique: 480,
  mythic: 820,
  pink: 1280,
};

const DEFAULT_ORBS = [
  { id: 'transmute', name: '蜕变石', color: '#5d8bff', desc: '将普通(白)装备升级为魔法(蓝)装备，赋予1-2条词缀。' },
  { id: 'augment', name: '增幅石', color: '#80bfff', desc: '为只有1条词缀的魔法(蓝)装备增加第2条词缀。' },
  { id: 'alchemy', name: '点金石', color: '#e6b84c', desc: '将普通(白)装备直接升级为拥有4条词缀的稀有(黄)装备。' },
  { id: 'regal', name: '富豪石', color: '#e6953e', desc: '将魔法(蓝)装备升级为稀有(黄)装备，并额外增加1条新词缀。' },
  { id: 'chaos', name: '混沌石', color: '#c8a675', desc: '重铸稀有(黄)装备的全部词缀，生成全新强力属性。' },
  { id: 'exalted', name: '崇高石', color: '#ffd86b', desc: '为稀有(黄)装备增加1条全新词缀（最多6条）。' },
];

import { gearInfo } from '../data/gear.js';
import { layoutBag, CAPACITY } from '../systems/bag.js';
import { itemGrid, bindGridMoves } from './itemGrid.js';

export function createInventoryPanel(rootEl, { callbacks, tooltip, applyIconStyle, onClose }) {
  const panel = document.createElement('aside');
  panel.className = 'poe-panel armory poe-inv-panel poe-hidden';

  let open = false;
  let lastSnap = null;
  let armedCurrencyId = null;
  let salvageMode = false;
  let topTab = 'items';     // 'items' | 'stats' | 'craft'
  let bagTab = 'all';       // 'all' | 'equip' | 'currency' | 'high'
  let playUnfold = false;
  let unfoldTimer = null;
  let orbsCatalog = CURRENCIES.length ? CURRENCIES : DEFAULT_ORBS;
  let flashKey = null;
  let flashTimer = null;
  let lastRenderSig = '';
  let pointerDownInPanel = false;
  let pendingRender = false;

  panel.innerHTML = `
    ${armoryHeader(false)}
    <div class="poe-inv-body" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);
  const headerEl = panel.querySelector('.poe-panel-header');
  const bodyEl = panel.querySelector('[data-ref="body"]');
  const heroPreview = createHeroPreview3d();

  // Allow dragging the panel by its title bar
  if (headerEl) {
    headerEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      e.preventDefault();
      const rect = panel.getBoundingClientRect();
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      headerEl.classList.add('dragging');

      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = rect.left;
      const origTop = rect.top;

      const onMove = (ev) => {
        const maxLeft = Math.max(0, window.innerWidth - rect.width);
        const maxTop = Math.max(0, window.innerHeight - 44);
        const nextLeft = Math.min(maxLeft, Math.max(0, origLeft + (ev.clientX - startX)));
        const nextTop = Math.min(maxTop, Math.max(0, origTop + (ev.clientY - startY)));
        panel.style.left = `${nextLeft}px`;
        panel.style.top = `${nextTop}px`;
      };

      const onUp = () => {
        headerEl.classList.remove('dragging');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }

  function setArmedCurrency(id) {
    armedCurrencyId = id || null;
    if (armedCurrencyId) salvageMode = false;
    rootEl.classList.toggle('crafting-armed', Boolean(armedCurrencyId));
    render();
  }

  function triggerFlash(key) {
    flashKey = key;
    clearTimeout(flashTimer);
    render();
    flashTimer = setTimeout(() => {
      flashKey = null;
      const el = panel.querySelector('.craft-flash');
      if (el) el.classList.remove('craft-flash');
    }, 520);
  }

  function getOrbInfo(id) {
    return orbsCatalog.find(o => o.id === id) || DEFAULT_ORBS.find(o => o.id === id) || { id, name: id, color: '#c8a25a', desc: '' };
  }

  function getCurrencies(snap) {
    return snap?.currencies || snap?.currency || {};
  }

  function computeRenderSig(snap) {
    if (!snap) return '';
    const eq = snap.equipment || {};
    const inv = snap.inventory || [];
    const cur = getCurrencies(snap);
    const p = snap.player || {};
    const gold = Math.floor(p.gold ?? snap.gold ?? 0);
    const classId = p.classId || snap.classId || 'vesk';
    const eqSig = ALL_8_SLOTS.map(({ key }) => {
      const it = eq[key];
      return it ? `${it.id || it.name}:${it.rarity}:${it.score || 0}:${(it.affixes || []).length}` : '-';
    }).join('|');
    const invSig = inv.map(it => it ? `${it.uid || it.id || it.name}:${it.rarity}:${it.bagCell}:${it.mods?.length}` : '-').join('|');
    const curSig = Object.entries(cur).map(([k, v]) => `${k}:${v}`).join(',');
    const statsSig = topTab === 'stats' ? JSON.stringify(snap.stats || {}) : '';
    return `${topTab}|${bagTab}|${salvageMode}|${armedCurrencyId || ''}|${flashKey || ''}|${classId}|${gold}|${eqSig}|${invSig}|${curSig}|${statsSig}`;
  }

  function render() {
    if (!open || !lastSnap) return;
    lastRenderSig = computeRenderSig(lastSnap);
    const eq = lastSnap.equipment || {};
    const inv = lastSnap.inventory || [];
    const stats = lastSnap.stats || {};
    const currency = getCurrencies(lastSnap);
    const p = lastSnap.player || {};
    const gold = Math.floor(p.gold ?? lastSnap.gold ?? 0);

    // Compute Gear Score & Counts
    let gearScore = 0;
    let equippedCount = 0;
    for (const { key } of ALL_8_SLOTS) {
      const it = eq[key];
      if (!it) continue;
      equippedCount++;
      const rW = RARITY_SCORE_WEIGHT[it.rarity] || 60;
      gearScore += rW + (it.ilvl || 1) * 4 + (it.mods?.length || 0) * 35;
    }
    const dps = Math.round(stats.estimatedDps ?? stats.dps ?? lastSnap.skillSlots?.[0]?.computed?.dpsEstimate ?? 0);
    const critC = Number(stats.critChance ?? 5).toFixed(1);
    const critM = Math.round(stats.critMulti ?? 150);
    const mvSpd = Math.round(100 + (stats.moveSpeedPct ?? 0));
    const classId = p.classId || lastSnap.classId || 'kiri';

    const renderEquipSlot = ({ key, label }, idx) => {
      const item = eq[key];
      const rKey = item?.rarity || 'normal';
      const rMeta = RARITIES[rKey] || RARITIES.normal;
      const rCls = item ? `rarity-${rKey}` : 'empty';
      const fKey = `eq:${key}`;
      const fCls = flashKey === fKey ? 'craft-flash' : '';
      const tCls = armedCurrencyId && item && canApplyCurrency(armedCurrencyId, item) ? 'craft-target' : '';
      return `
        <div class="poe-dnf-slot ${rCls} ${fCls} ${tCls}" data-equip-slot="${key}" style="--slot-delay:${idx * 32}ms;--quality:${item ? rMeta.color : '#b68956'}" title="${escapeHtml(label)}">
          ${item
            ? `<div class="poe-icon" data-item-icon="eq:${key}" style="width:32px;height:32px;"></div>
               <span class="poe-dnf-slot-name">${escapeHtml(label)}</span>`
            : `<span class="poe-dnf-empty-label">${escapeHtml(label)}</span>`}
        </div>
      `;
    };

    const leftSlotsHtml = LEFT_EQUIP_SLOTS.map((s, i) => renderEquipSlot(s, i)).join('');
    const rightSlotsHtml = RIGHT_EQUIP_SLOTS.map((s, i) => renderEquipSlot(s, i + 4)).join('');

    const orbList = orbsCatalog.length ? orbsCatalog : DEFAULT_ORBS;
    const totalOrbs = orbList.reduce((acc, o) => acc + (currency[o.id] ?? 0), 0);

    const orbsHtml = orbList.map(orb => {
      const cnt = currency[orb.id] ?? 0;
      const armed = armedCurrencyId === orb.id ? 'armed' : '';
      const zero = cnt <= 0 ? 'zero' : '';
      return `
        <button type="button" class="poe-orb-btn ${armed} ${zero}" data-orb-id="${escapeHtml(orb.id)}">
          <span class="poe-orb-count">${cnt}</span>
          <span class="poe-orb-dot" style="background:radial-gradient(circle at 32% 30%, #fff, ${escapeHtml(orb.color || '#c8a25a')} 45%, #161310 100%)"></span>
          <span class="poe-orb-name">${escapeHtml(orb.name)}</span>
        </button>
      `;
    }).join('');

    const craftBanner = armedCurrencyId
      ? `<div class="poe-craft-banner">
           <span>✦ 已握持【${escapeHtml(getOrbInfo(armedCurrencyId).name)}】— 点击装备立即洗练</span>
           <button type="button" class="poe-btn poe-btn-sm" data-action="cancelCraft">取消</button>
         </div>`
      : '';

    const layout = layoutBag(inv, false, undefined, undefined, bagTab);

    let bagBodyHtml = '';
    if (topTab === 'stats') {
      bagBodyHtml = inventoryStats(stats, p, dps, gearScore, critC, critM, mvSpd);
    } else {
      bagBodyHtml = itemGrid(inv, layout, bagTab, false, (item, i) => {
        const flash = flashKey === 'inv:' + i ? 'craft-flash' : '';
        const craft = armedCurrencyId && canApplyCurrency(armedCurrencyId, item) ? 'craft-target' : '';
        return flash + ' ' + craft;
      });
    }

    const unfoldCls = playUnfold ? 'poe-orbit-unfold' : '';

    const oldWrap = bodyEl.querySelector('.poe-dnf-grid-wrap');
    const scroll = oldWrap?.dataset.tab === topTab ? oldWrap.scrollTop : 0;
    bodyEl.innerHTML = `
      <div class="poe-dnf-top-tabs">
        <button type="button" class="poe-dnf-top-tab ${topTab === 'items' ? 'active' : ''}" data-top-tab="items">${emblem('inventory')}物品栏</button>
        <button type="button" class="poe-dnf-top-tab ${topTab === 'stats' ? 'active' : ''}" data-top-tab="stats">${emblem('stats')}属性</button>
      </div>

      <!-- Upper Character & 8-Slot Equipment Stage (4 Left + 3D Hero + 4 Right) -->
      <div class="poe-dnf-stage ${unfoldCls}">
        <div class="poe-dnf-col left">${leftSlotsHtml}</div>
        <div class="poe-dnf-center">
          <div class="poe-dnf-score-pill">${emblem('gm')} 评分 <strong>${gearScore.toLocaleString()}</strong><em>${equippedCount}/8</em></div>
          <div class="poe-char-3d-mount" data-ref="hero3dMount" title="按住左右拖动可旋转角色视角"></div>
          <div class="poe-char-aura"></div>
        </div>
        <div class="poe-dnf-col right">${rightSlotsHtml}</div>

        <div class="poe-dnf-stage-tools left">
          <button type="button" class="poe-dnf-stage-btn" data-action="toggleStash" title="打开/关闭仓库">${emblem('chest')}仓库</button>
        </div>
        <div class="poe-dnf-stage-tools right">
          <button type="button" class="poe-dnf-mini-btn" data-action="sortBag" title="整理背包（按品质排序）">${emblem('sort')}整理</button>
        </div>
      </div>

      ${craftBanner}

      ${topTab === 'items' ? `
      <!-- Middle Bag Category Tabs -->
      <div class="poe-dnf-bag-tabs">
        <button type="button" class="poe-dnf-bag-tab ${bagTab === 'all' ? 'active' : ''}" data-bag-tab="all">${emblem('grid')}全部</button>
        <button type="button" class="poe-dnf-bag-tab ${bagTab === 'equip' ? 'active' : ''}" data-bag-tab="equip">${emblem('sword')}装备</button>
        <button type="button" class="poe-dnf-bag-tab ${bagTab === 'props' ? 'active' : ''}" data-bag-tab="props">${emblem('flask')}道具</button>
      </div>
      ` : ''}

      <!-- Backpack / Stats / Craft -->
      <div class="poe-dnf-grid-wrap" data-tab="${topTab}">
        ${bagBodyHtml}
      </div>

      <!-- Bottom Currency Footer -->
      <div class="poe-dnf-footer">
        <div class="poe-dnf-currency-bar">
          <div class="poe-dnf-cur-cell"><span>${emblem('inventory')}背包</span><strong>${bagTab === 'all' ? layout.used : layoutBag(inv).used}/${CAPACITY}</strong></div>
          <div class="poe-dnf-cur-cell"><span>${emblem('gems')}通货</span><strong>${totalOrbs} 个</strong></div>
          <div class="poe-dnf-cur-cell"><span>${emblem('gold')}金币</span><strong>${gold.toLocaleString()}</strong></div>
        </div>
      </div>
    `;

    bodyEl.querySelector('.poe-dnf-grid-wrap').scrollTop = scroll;
    // Mount & run live 3D idle character preview without recreating WebGL context
    const mountEl = bodyEl.querySelector('[data-ref="hero3dMount"]');
    if (mountEl) {
      mountEl.appendChild(heroPreview.canvas);
      heroPreview.start(classId);
    }

    // Apply real atlas icons to all rendered items
    bodyEl.querySelectorAll('[data-item-icon]').forEach(iconEl => {
      const ref = iconEl.dataset.itemIcon;
      let item = null;
      if (ref.startsWith('eq:')) item = eq[ref.slice(3)];
      else if (ref.startsWith('inv:')) item = inv[Number(ref.slice(4))];
      if (item) {
        const sz = ref.startsWith('eq:') ? 40 : 30;
        applyIconStyle(iconEl, 'equip', gearInfo(item).iconIndex, sz, null, (item.name || '?').slice(0, 1));
      }
    });
  }

  bindGridMoves(panel, () => lastSnap?.inventory || [], callbacks.onMoveItem, tooltip, () => {
    pointerDownInPanel = false;
    if (pendingRender && open) { pendingRender = false; render(); }
  }, {
    source: 'inv',
    cols: 10,
    rows: 12,
    onCrossDrop: (drag, cell) => callbacks.onStashWithdraw?.(drag.tabIdx, drag.index, cell),
  });

  panel.addEventListener('mousedown', (e) => {
    if (e.button === 0) pointerDownInPanel = true;
  });
  window.addEventListener('mouseup', () => {
    if (!pointerDownInPanel) return;
    pointerDownInPanel = false;
    if (pendingRender && open && !playUnfold) {
      pendingRender = false;
      setTimeout(() => {
        if (open && !playUnfold) render();
      }, 0);
    }
  });

  // Event delegation
  panel.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-action]');
    if (actBtn) {
      const act = actBtn.dataset.action;
      if (act === 'close') {
        setArmedCurrency(null);
        onClose?.();
      } else if (act === 'cancelCraft') {
        setArmedCurrency(null);
      } else if (act === 'toggleSalvage') {
        salvageMode = !salvageMode;
        if (salvageMode) setArmedCurrency(null);
        render();
      } else if (act === 'sortBag') {
        callbacks.onSortInventory?.();
      } else if (act === 'toggleStash') {
        callbacks.onToggleStash?.();
      } else if (act === 'salvageJunk') {
        const inv = lastSnap?.inventory || [];
        // Salvage from highest index down so index removal stays safe
        for (let i = inv.length - 1; i >= 0; i--) {
          const it = inv[i];
          if (it && (it.rarity === 'normal' || it.rarity === 'magic')) {
            callbacks.onSalvageItem?.(i);
          }
        }
      }
      return;
    }

    const topTabBtn = e.target.closest('[data-top-tab]');
    if (topTabBtn) {
      topTab = topTabBtn.dataset.topTab || 'items';
      render();
      return;
    }

    const bagTabBtn = e.target.closest('[data-bag-tab]');
    if (bagTabBtn) {
      topTab = 'items';
      bagTab = bagTabBtn.dataset.bagTab || 'all';
      render();
      return;
    }

    const orbBtn = e.target.closest('[data-orb-id]');
    if (orbBtn) {
      const id = orbBtn.dataset.orbId;
      const cnt = getCurrencies(lastSnap)[id] ?? 0;
      if (cnt <= 0) return;
      setArmedCurrency(armedCurrencyId === id ? null : id);
      return;
    }

    const eqBox = e.target.closest('[data-equip-slot]');
    if (eqBox) {
      const slot = eqBox.dataset.equipSlot;
      const item = lastSnap?.equipment?.[slot];
      if (!item) return;
      if (armedCurrencyId) {
        const res = callbacks.onCraftItem?.(armedCurrencyId, { location: 'equipped', slot, item });
        triggerFlash(`eq:${slot}`);
        if ((lastSnap?.currency?.[armedCurrencyId] ?? 0) <= 1 || res?.consumedAll) {
          // Keep armed if still > 0; check on next snapshot
        }
      }
      return;
    }

    const invBox = e.target.closest('[data-inv-idx]');
    if (invBox) {
      const idx = Number(invBox.dataset.invIdx);
      const item = lastSnap?.inventory?.[idx];
      if (!item) return;
      if (armedCurrencyId) {
        callbacks.onCraftItem?.(armedCurrencyId, { location: 'inventory', index: idx, item });
        triggerFlash(`inv:${idx}`);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) {
        callbacks.onStashDeposit?.(idx);
        tooltip.hide();
        return;
      }
      if (salvageMode || e.shiftKey) {
        callbacks.onSalvageItem?.(idx);
        tooltip.hide();
        return;
      }
      // Left-click when not crafting/salvaging: equip on double-click or show clear hint
      return;
    }
  });

  // Double-click inventory item to equip, equipped item to unequip
  panel.addEventListener('dblclick', (e) => {
    if (armedCurrencyId || salvageMode) return;
    const invBox = e.target.closest('[data-inv-idx]');
    if (invBox) {
      const idx = Number(invBox.dataset.invIdx);
      if (lastSnap?.inventory?.[idx]) {
        callbacks.onEquipItem?.(idx);
        tooltip.hide();
      }
      return;
    }
    const eqBox = e.target.closest('[data-equip-slot]');
    if (eqBox) {
      const slot = eqBox.dataset.equipSlot;
      if (lastSnap?.equipment?.[slot]) {
        callbacks.onUnequipSlot?.(slot);
        tooltip.hide();
      }
    }
  });

  // Right-click: cancel crafting OR equip/unequip
  panel.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (armedCurrencyId) {
      setArmedCurrency(null);
      return;
    }
    const invBox = e.target.closest('[data-inv-idx]');
    if (invBox) {
      const idx = Number(invBox.dataset.invIdx);
      if (lastSnap?.inventory?.[idx]) {
        callbacks.onEquipItem?.(idx);
        tooltip.hide();
      }
      return;
    }
    const eqBox = e.target.closest('[data-equip-slot]');
    if (eqBox) {
      const slot = eqBox.dataset.equipSlot;
      if (lastSnap?.equipment?.[slot]) {
        callbacks.onUnequipSlot?.(slot);
        tooltip.hide();
      }
    }
  });

  // Tooltips on hover
  panel.addEventListener('mousemove', (e) => {
    const orbBtn = e.target.closest('[data-orb-id]');
    if (orbBtn) {
      const id = orbBtn.dataset.orbId;
      tooltip.showCurrency(getOrbInfo(id), getCurrencies(lastSnap)[id] ?? 0, { x: e.clientX, y: e.clientY });
      return;
    }
    const eqBox = e.target.closest('[data-equip-slot]');
    if (eqBox) {
      const slot = eqBox.dataset.equipSlot;
      const item = lastSnap?.equipment?.[slot];
      if (item) {
        const hint = armedCurrencyId
          ? `左键使用【${getOrbInfo(armedCurrencyId).name}】制作此装备`
          : '右键或双击卸下此装备';
        tooltip.showItem(item, { x: e.clientX, y: e.clientY, hint });
      } else {
        tooltip.hide();
      }
      return;
    }
    const invBox = e.target.closest('[data-inv-idx]');
    if (invBox) {
      const idx = Number(invBox.dataset.invIdx);
      const item = lastSnap?.inventory?.[idx];
      if (item) {
        const equipped = lastSnap?.equipment?.[item.slot] || null;
        const hint = armedCurrencyId
          ? `左键使用【${getOrbInfo(armedCurrencyId).name}】制作此装备`
          : (salvageMode ? '左键立即分解为金币与通货碎片' : '右键/双击穿戴 · Ctrl+左键存仓库 · Shift+左键分解');
        tooltip.showItem(item, { x: e.clientX, y: e.clientY, equippedItem: equipped, hint });
      } else {
        tooltip.hide();
      }
      return;
    }
    tooltip.hide();
  });

  panel.addEventListener('mouseleave', () => tooltip.hide());

  return {
    configure({ currencyOrbs }) {
      if (Array.isArray(currencyOrbs) && currencyOrbs.length) {
        orbsCatalog = currencyOrbs;
      }
    },
    show(snap) {
      open = true;
      playUnfold = true;
      clearTimeout(unfoldTimer);
      unfoldTimer = setTimeout(() => {
        playUnfold = false;
      }, 850);
      if (snap) lastSnap = snap;
      panel.classList.remove('poe-hidden');
      render();
    },
    hide() {
      open = false;
      playUnfold = false;
      clearTimeout(unfoldTimer);
      salvageMode = false;
      setArmedCurrency(null);
      heroPreview.stop();
      panel.classList.add('poe-hidden');
      tooltip.hide();
    },
    isOpen: () => open,
    cancelCrafting() {
      if (armedCurrencyId) {
        setArmedCurrency(null);
        return true;
      }
      return false;
    },
    update(snap) {
      lastSnap = snap;
      if (armedCurrencyId && (getCurrencies(snap)[armedCurrencyId] ?? 0) <= 0) {
        setArmedCurrency(null);
      }
      // Keep DOM untouched while opening unfold animation or pointer click is active,
      // and skip redundant innerHTML rebuilds when displayed data has not changed.
      if (open && !playUnfold) {
        const nextSig = computeRenderSig(snap);
        if (nextSig !== lastRenderSig) {
          if (pointerDownInPanel) {
            pendingRender = true;
          } else {
            render();
          }
        }
      }
    },
    destroy() {
      clearTimeout(flashTimer);
      clearTimeout(unfoldTimer);
      heroPreview.dispose();
      panel.remove();
    },
  };
}
