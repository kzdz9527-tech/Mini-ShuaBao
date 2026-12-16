// ============================================================================
// poe2/ui/inventoryPanel.js — Equipment (6 Slots), Live Stat Sheet,
//                             6 PoE Currency Orbs Crafting & 5x6 Inventory Grid
// ============================================================================

import { escapeHtml } from './tooltips.js';
import { CURRENCIES, RARITIES, RARITY_ORDER } from '../data/items.js';
import { canApplyCurrency } from '../systems/crafting.js';
import { createHeroPreview3d } from './heroPreview3d.js';

const EQUIP_ORBIT_SLOTS = [
  // Left arc around character (top -> bottom)
  { key: 'helmet', label: '头盔', x: 14, y: 15 },
  { key: 'shoulder', label: '护肩', x: 8, y: 31 },
  { key: 'body', label: '胸甲', x: 7, y: 48 },
  { key: 'gloves', label: '护手', x: 9, y: 65 },
  { key: 'belt', label: '腰带', x: 16, y: 81 },
  { key: 'weapon', label: '武器', x: 31, y: 89 },
  // Right arc around character (top -> bottom)
  { key: 'amulet', label: '项链', x: 86, y: 15 },
  { key: 'ring', label: '左戒', x: 92, y: 31 },
  { key: 'ring2', label: '右戒', x: 93, y: 48 },
  { key: 'pants', label: '护腿', x: 91, y: 65 },
  { key: 'boots', label: '战靴', x: 84, y: 81 },
  { key: 'offhand', label: '副手', x: 69, y: 89 },
];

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

const BAG_SIZE = 30; // 5x6

export function createInventoryPanel(rootEl, { callbacks, tooltip, applyIconStyle, onClose }) {
  const panel = document.createElement('aside');
  panel.className = 'poe-panel poe-inv-panel poe-hidden';

  let open = false;
  let lastSnap = null;
  let armedCurrencyId = null;
  let salvageMode = false;
  let bagFilter = 'all';
  let rightTab = 'bag'; // 'bag' | 'craft'
  let playUnfold = false;
  let unfoldTimer = null;
  let orbsCatalog = CURRENCIES.length ? CURRENCIES : DEFAULT_ORBS;
  let flashKey = null;
  let flashTimer = null;

  panel.innerHTML = `
    <div class="poe-panel-header">
      <div class="poe-panel-title">⚔ 角色装备 · 十二星位 · 行囊 <span style="font-size:11px;color:#d2d6de">[I]</span></div>
      <button type="button" class="poe-close-btn" data-action="close" title="关闭 [I / Esc]">✕</button>
    </div>
    <div class="poe-inv-body" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);
  const bodyEl = panel.querySelector('[data-ref="body"]');
  const heroPreview = createHeroPreview3d();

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

  function render() {
    if (!open || !lastSnap) return;
    const eq = lastSnap.equipment || {};
    const inv = lastSnap.inventory || [];
    const stats = lastSnap.stats || {};
    const currency = getCurrencies(lastSnap);
    const p = lastSnap.player || {};
    const gold = Math.floor(p.gold ?? lastSnap.gold ?? 0);

    // Compute Gear Score & Combat Power
    let gearScore = 0;
    let equippedCount = 0;
    for (const { key } of EQUIP_ORBIT_SLOTS) {
      const it = eq[key];
      if (!it) continue;
      equippedCount++;
      const rW = RARITY_SCORE_WEIGHT[it.rarity] || 60;
      gearScore += rW + (it.ilvl || 1) * 4 + (it.mods?.length || 0) * 35;
    }
    const dps = Math.round(stats.estimatedDps ?? stats.dps ?? lastSnap.skillSlots?.[0]?.computed?.dpsEstimate ?? 0);
    const combatPower = Math.max(gearScore, Math.round(dps * 0.45 + (stats.maxLife ?? 100) * 0.6 + gearScore));

    const classId = p.classId || lastSnap.classId || 'kiri';
    const portraitSrc = CLASS_PORTRAIT_BY_ID[classId] || './art/start/frostplume.webp';

    // 1. Left Stage: 12 Equipment Slots Orbiting Around Character
    const orbitHtml = EQUIP_ORBIT_SLOTS.map(({ key, label, x, y }, idx) => {
      const item = eq[key];
      const rKey = item?.rarity || 'normal';
      const rMeta = RARITIES[rKey] || RARITIES.normal;
      const rCls = item ? `rarity-${rKey}` : 'empty';
      const fKey = `eq:${key}`;
      const fCls = flashKey === fKey ? 'craft-flash' : '';
      const tCls = armedCurrencyId && item && canApplyCurrency(armedCurrencyId, item) ? 'craft-target' : '';
      return `
        <div class="poe-orbit-slot ${rCls} ${fCls} ${tCls}" data-equip-slot="${key}" style="left:${x}%;top:${y}%;--orbit-x:${x}%;--orbit-y:${y}%;--orbit-delay:${idx * 26}ms;">
          ${item
            ? `<div class="poe-icon" data-item-icon="eq:${key}" style="width:32px;height:32px;"></div>
               <span class="poe-orbit-badge" style="color:${rMeta.color}">${rMeta.name.slice(0, 1)}</span>`
            : `<span class="poe-orbit-plus">+</span>`}
          <span class="poe-orbit-label" style="color:${item ? rMeta.color : '#c4c9d2'}">${label}</span>
        </div>
      `;
    }).join('');

    // Compact stat bar under character
    const critC = Number(stats.critChance ?? 5).toFixed(1);
    const critM = Math.round(stats.critMulti ?? 150);
    const mvSpd = Math.round(100 + (stats.moveSpeedPct ?? 0));

    // 2. Right Stage: Filter Tabs + 6x5 Bag Grid (or Craft Orbs Tab) + Vertical Right Tabs + Bottom Melt/Sort Buttons
    const filterButtonsHtml = [
      `<button type="button" class="poe-ref-tab ${bagFilter === 'all' ? 'active' : ''}" data-bag-filter="all">全部</button>`,
      ...RARITY_ORDER.map((rKey) => {
        const meta = RARITIES[rKey];
        const active = bagFilter === rKey ? 'active' : '';
        return `<button type="button" class="poe-ref-tab ${active}" data-bag-filter="${rKey}" style="color:${meta.color}">${meta.name}</button>`;
      }),
    ].join('');

    const bagCells = [];
    for (let i = 0; i < BAG_SIZE; i++) {
      const rawItem = inv[i] || null;
      const item = rawItem && (bagFilter === 'all' || (rawItem.rarity || 'normal') === bagFilter) ? rawItem : null;
      const rKey = item?.rarity || 'normal';
      const rMeta = RARITIES[rKey] || RARITIES.normal;
      const rCls = item ? `rarity-${rKey}` : '';
      const fKey = `inv:${i}`;
      const fCls = flashKey === fKey ? 'craft-flash' : '';
      const tCls = armedCurrencyId && item && canApplyCurrency(armedCurrencyId, item) ? 'craft-target' : '';
      bagCells.push(`
        <div class="poe-slot-box poe-bag-cell ${rCls} ${fCls} ${tCls}" data-inv-idx="${i}">
          ${item
            ? `<div class="poe-icon" data-item-icon="inv:${i}" style="width:30px;height:30px;"></div>
               <div class="poe-slot-item-name" style="color:${rMeta.color}">${escapeHtml(item.name || item.baseName)}</div>`
            : ''}
        </div>
      `);
    }

    const orbList = orbsCatalog.length ? orbsCatalog : DEFAULT_ORBS;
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
           <span>✦ 已握持【${escapeHtml(getOrbInfo(armedCurrencyId).name)}】— 点击左侧任意装备或行囊物品制作</span>
           <button type="button" class="poe-btn poe-btn-sm" data-action="cancelCraft">取消</button>
         </div>`
      : '';

    const rightMainHtml = rightTab === 'craft'
      ? `<div class="poe-craft-panel-body">
           <div class="poe-craft-tip">点击下方通货石后，再点击左侧环绕的穿戴装备或切回背包点击装备即可洗练词缀：</div>
           <div class="poe-currency-tray">${orbsHtml}</div>
           ${craftBanner}
           <div class="poe-stat-strip" style="margin-top:auto;">
             <div class="poe-stat-row"><span class="poe-stat-k">DPS</span><span class="poe-stat-v gold">${dps}</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">生命</span><span class="poe-stat-v">${Math.round(stats.maxLife ?? p.maxHp ?? 100)}</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">护盾</span><span class="poe-stat-v cold">${Math.round(stats.maxEs ?? p.maxEs ?? 0)}</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">暴击/爆伤</span><span class="poe-stat-v gold">${critC}%/${critM}%</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">移速</span><span class="poe-stat-v">${mvSpd}%</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">三抗</span><span class="poe-stat-v fire">${Math.round(stats.fireRes ?? 0)}/${Math.round(stats.coldRes ?? 0)}/${Math.round(stats.lightningRes ?? 0)}%</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">IIR</span><span class="poe-stat-v gold">+${Math.round(stats.iir ?? 0)}%</span></div>
             <div class="poe-stat-row"><span class="poe-stat-k">星币</span><span class="poe-stat-v gold">${gold}</span></div>
           </div>
         </div>`
      : `<div class="poe-bag-grid">${bagCells.join('')}</div>`;

    const unfoldCls = playUnfold ? 'poe-orbit-unfold' : '';

    bodyEl.innerHTML = `
      <div class="poe-ref-layout">
        <!-- Left Half: Character + 12 Orbiting Equipment Slots -->
        <div class="poe-char-stage ${unfoldCls}">
          <div class="poe-gear-score-crest">
            <span class="poe-crest-title">装备总评分</span>
            <strong class="poe-crest-val">${gearScore}</strong>
            <span class="poe-crest-sub">${equippedCount}/12 已穿戴</span>
          </div>

          <div class="poe-char-pedestal">
            <div class="poe-char-3d-mount" data-ref="hero3dMount" title="按住左右拖动可旋转角色视角"></div>
            <div class="poe-char-aura"></div>
          </div>

          ${orbitHtml}

          <div class="poe-combat-power-bar">
            <span class="poe-cp-badge">战</span>
            <strong class="poe-cp-num">${combatPower}</strong>
          </div>

          <div class="poe-stage-mini-stats">
            <span>Lv.${p.level ?? 1}</span>
            <span>DPS ${dps}</span>
            <span>暴击 ${critC}%/${critM}%</span>
            <span>星币 ${gold}</span>
          </div>
        </div>

        <!-- Right Half: Filter Bar + 5x6 Grid + Bottom Actions + Side Tabs -->
        <div class="poe-bag-stage">
          <div class="poe-bag-main">
            <div class="poe-ref-tabs">${filterButtonsHtml}</div>
            ${craftBanner && rightTab === 'bag' ? craftBanner : ''}
            ${rightMainHtml}
            <div class="poe-ref-bottom-actions">
              <button type="button" class="poe-btn-melt ${salvageMode ? 'active' : ''}" data-action="toggleSalvage" title="点击开启分解模式，再次点击背包装备即可熔炼；双击或Shift+左键也可分解">
                ${salvageMode ? '熔炼中 (点击装备分解)' : '装备熔炼'}
              </button>
              <button type="button" class="poe-btn-sort" data-action="sortBag">整理</button>
            </div>
          </div>

          <div class="poe-side-tabs">
            <button type="button" class="poe-side-tab ${rightTab === 'bag' ? 'active' : ''}" data-right-tab="bag">背包</button>
            <button type="button" class="poe-side-tab ${rightTab === 'craft' ? 'active' : ''}" data-right-tab="craft">制作</button>
          </div>
        </div>
      </div>
    `;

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
        const sz = ref.startsWith('eq:') ? 32 : 30;
        applyIconStyle(iconEl, 'equip', item.iconIndex ?? 0, sz, null, (item.name || '?').slice(0, 1));
      }
    });
  }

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

    const rightTabBtn = e.target.closest('[data-right-tab]');
    if (rightTabBtn) {
      rightTab = rightTabBtn.dataset.rightTab || 'bag';
      render();
      return;
    }

    const filterBtn = e.target.closest('[data-bag-filter]');
    if (filterBtn) {
      bagFilter = filterBtn.dataset.bagFilter || 'all';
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
    const rightTabBtn = e.target.closest('[data-right-tab]');
    if (rightTabBtn) {
      rightTab = rightTabBtn.dataset.rightTab || 'bag';
      render();
      return;
    }

    const filterBtn = e.target.closest('[data-bag-filter]');
    if (filterBtn) {
      bagFilter = filterBtn.dataset.bagFilter || 'all';
      render();
      return;
    }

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
          : (salvageMode ? '左键立即分解为金币与通货碎片' : '右键/双击穿戴 · Shift+左键分解');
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
      // Keep DOM untouched while opening unfold animation is playing
      if (open && !playUnfold) render();
    },
    destroy() {
      clearTimeout(flashTimer);
      clearTimeout(unfoldTimer);
      heroPreview.dispose();
      panel.remove();
    },
  };
}
