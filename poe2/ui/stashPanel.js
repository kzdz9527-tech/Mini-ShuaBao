// ============================================================================
// poe2/ui/stashPanel.js — Multi-tab Stash Panel (1 Free + up to 9 Bought Tabs)
// Supports Gold Tab Purchase, Custom Tab Color & Name, and Equip/Prop Filtering
// ============================================================================

import { armoryHeader, emblem } from './armoryArt.js';
import { escapeHtml } from './tooltips.js';

import { layoutBag } from '../systems/bag.js';
import { gearInfo } from '../data/gear.js';
import { itemGrid, bindGridMoves } from './itemGrid.js';
const STASH_COLS = 20;
const STASH_ROWS = 18;
const STASH_TAB_CAPACITY = STASH_COLS * STASH_ROWS; // 360
const MAX_BOUGHT_TABS = 9;      // 1 initial free + max 9 bought = 10 total
const MAX_TOTAL_TABS = 1 + MAX_BOUGHT_TABS;

const PRESET_COLORS = [
  '#c8a25a', // 金
  '#4ade80', // 绿
  '#60a5fa', // 蓝
  '#c084fc', // 紫
  '#fb923c', // 橙
  '#f87171', // 红
  '#f472b6', // 粉
  '#38bdf8', // 青
];

export function getNextStashTabCost(currentTabCount) {
  // 1st bought tab (index 1) = 500, 2nd = 1000, ..., 9th = 4500
  return Math.max(500, currentTabCount * 500);
}

export function createStashPanel(rootEl, { callbacks, tooltip, applyIconStyle, onClose }) {
  const panel = document.createElement('aside');
  panel.className = 'poe-panel armory poe-stash-panel poe-hidden';

  let open = false;
  let lastSnap = null;
  let filterTab = 'all'; // 'all' | 'equip' | 'props'
  let editingTabIdx = null;
  let draftName = '';
  let draftColor = '#c8a25a';
  let lastRenderSig = '';
  let pointerDownInPanel = false;
  let pendingRender = false;

  panel.innerHTML = `
    ${armoryHeader(true)}
    <div class="poe-stash-body" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);

  const headerEl = panel.querySelector('.poe-panel-header');
  const bodyEl = panel.querySelector('[data-ref="body"]');

  // Allow dragging the stash panel by its title bar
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

  function getStashState(snap) {
    const raw = snap?.stash;
    const tabs = Array.isArray(raw?.tabs) && raw.tabs.length
      ? raw.tabs
      : [{ id: 'stash_1', name: '仓库 1', color: '#c8a25a', items: [] }];
    const activeTab = Math.max(0, Math.min(tabs.length - 1, raw?.activeTab ?? 0));
    return { tabs, activeTab };
  }

  function computeRenderSig(snap) {
    if (!snap) return '';
    const { tabs, activeTab } = getStashState(snap);
    const gold = Math.floor(snap.player?.gold ?? snap.gold ?? 0);
    const tabSig = tabs.map((t) => {
      const itemSig = (t.items || []).map(it => it ? `${it.uid || it.id || it.name}:${it.rarity}:${it.bagCell ?? ''}:${(it.affixes || []).length}` : '-').join(',');
      return `${t.id}:${t.name}:${t.color}:[${itemSig}]`;
    }).join('|');
    return `${filterTab}|${editingTabIdx ?? ''}|${draftName}|${draftColor}|${activeTab}|${gold}|${tabSig}`;
  }

  function render() {
    if (!open || !lastSnap) return;
    lastRenderSig = computeRenderSig(lastSnap);

    const { tabs, activeTab } = getStashState(lastSnap);
    const curTab = tabs[activeTab] || tabs[0];
    const items = Array.isArray(curTab?.items) ? curTab.items : [];
    const gold = Math.floor(lastSnap.player?.gold ?? lastSnap.gold ?? 0);
    const boughtCount = Math.max(0, tabs.length - 1);
    const canBuy = tabs.length < MAX_TOTAL_TABS;
    const nextCost = getNextStashTabCost(tabs.length);

    const tabsHtml = tabs.map((t, idx) => {
      const isAct = idx === activeTab;
      const color = t.color || '#c8a25a';
      return `
        <button type="button"
          class="poe-stash-tab ${isAct ? 'active' : ''}"
          data-stash-tab="${idx}"
          style="--tab-color:${escapeHtml(color)};"
          title="${escapeHtml(t.name)}（左键切换 · 右键自定义颜色与名称）">
          <span class="poe-stash-tab-dot" style="background:${escapeHtml(color)}"></span>
          <span class="poe-stash-tab-name">${escapeHtml(t.name || `仓库 ${idx + 1}`)}</span>
          <span class="poe-stash-tab-cnt">${(t.items || []).length}</span>
        </button>
      `;
    }).join('');

    const buyBtnHtml = canBuy
      ? `<button type="button" class="poe-stash-buy-btn ${gold >= nextCost ? '' : 'locked'}" data-action="buyTab" title="消耗 ${nextCost} 金币购买新仓库页签（已购 ${boughtCount}/${MAX_BOUGHT_TABS}）">＋ 页签 ${emblem('gold')}${nextCost}</button>`
      : `<span class="poe-stash-max-badge" title="已购满 ${MAX_BOUGHT_TABS} 个额外页签">已满 ${boughtCount}/${MAX_BOUGHT_TABS}</span>`;

    const editBarHtml = editingTabIdx !== null && tabs[editingTabIdx]
      ? `
        <div class="poe-stash-edit-bar">
          <input type="text" class="poe-stash-name-input" data-ref="nameInput" maxlength="12" value="${escapeHtml(draftName)}" placeholder="输入页签名称" />
          <div class="poe-stash-swatches">
            ${PRESET_COLORS.map(c => `
              <button type="button" class="poe-stash-swatch ${draftColor.toLowerCase() === c.toLowerCase() ? 'active' : ''}" data-pick-color="${c}" style="background:${c};" title="${c}"></button>
            `).join('')}
            <input type="color" class="poe-stash-color-picker" data-ref="colorPicker" value="${escapeHtml(draftColor)}" title="自定义颜色" />
          </div>
          <button type="button" class="poe-dnf-mini-btn poe-stash-save-btn" data-action="saveTabEdit" title="保存">✓</button>
          <button type="button" class="poe-dnf-mini-btn" data-action="cancelTabEdit" title="取消">✕</button>
        </div>
      `
      : '';

    const layout = layoutBag(items, false, STASH_COLS, STASH_ROWS, filterTab);
    const scroll = bodyEl.querySelector('.poe-dnf-grid-wrap')?.scrollTop || 0;

    bodyEl.innerHTML = `
      <div class="poe-stash-tabs-row">
        <div class="poe-stash-tabs">${tabsHtml}</div>
        <div class="poe-stash-tab-actions">
          <button type="button" class="poe-dnf-mini-btn" data-action="editActiveTab" title="自定义当前页签名称与颜色" aria-label="编辑页签">${emblem('edit')}</button>
          ${buyBtnHtml}
        </div>
      </div>

      ${editBarHtml}

      <div class="poe-stash-filter-row">
        <div class="poe-stash-filters">
          <button type="button" class="poe-dnf-bag-tab ${filterTab === 'all' ? 'active' : ''}" data-stash-filter="all">${emblem('grid')}全部</button>
          <button type="button" class="poe-dnf-bag-tab ${filterTab === 'equip' ? 'active' : ''}" data-stash-filter="equip">${emblem('sword')}装备</button>
          <button type="button" class="poe-dnf-bag-tab ${filterTab === 'props' ? 'active' : ''}" data-stash-filter="props">${emblem('flask')}道具</button>
        </div>
        <div class="poe-stash-quick-btns">
          <button type="button" class="poe-stash-quick-btn" data-action="depositEquip" title="将背包中的装备一键存入当前仓库页">${emblem('down')}存装备</button>
          <button type="button" class="poe-stash-quick-btn" data-action="depositProps" title="将背包中的道具一键存入当前仓库页">${emblem('down')}存道具</button>
          <button type="button" class="poe-dnf-mini-btn" data-action="sortStash" title="整理当前仓库页">${emblem('sort')}整理</button>
        </div>
      </div>

      <div class="poe-dnf-grid-wrap">
        ${itemGrid(items, layout, filterTab, true, () => '', STASH_COLS, STASH_ROWS)}
      </div>

      <div class="poe-dnf-footer">
        <div class="poe-dnf-currency-bar">
          <div class="poe-dnf-cur-cell"><span>${emblem('chest')}当前页</span><strong>${filterTab === 'all' ? layout.used : layoutBag(items, false, STASH_COLS, STASH_ROWS).used}/${STASH_TAB_CAPACITY} 格</strong></div>
          <div class="poe-dnf-cur-cell"><span>${emblem('gold')}金币</span><strong>${gold.toLocaleString()}</strong></div>
        </div>
        <div class="poe-stash-tip"><span>单击仓库物品取出</span><span><kbd>Ctrl</kbd> + 左键存入</span><span>拖动调整位置</span></div>
      </div>
    `;

    bodyEl.querySelector('.poe-dnf-grid-wrap').scrollTop = scroll;
    const strip = bodyEl.querySelector('.poe-stash-tabs');
    const current = strip.querySelector('.active');
    if (current && strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft = current.getBoundingClientRect().left - strip.getBoundingClientRect().left
        - (strip.clientWidth - current.offsetWidth) / 2;
    }
    bodyEl.querySelectorAll('[data-stash-icon]').forEach((iconEl) => {
      const idx = Number(iconEl.dataset.stashIcon);
      const item = items[idx];
      if (item) {
        applyIconStyle(iconEl, 'equip', gearInfo(item).iconIndex, 30, null, (item.name || '?').slice(0, 1));
      }
    });
  }

  function startEditTab(idx) {
    const { tabs } = getStashState(lastSnap);
    const t = tabs[idx];
    if (!t) return;
    editingTabIdx = idx;
    draftName = t.name || `仓库 ${idx + 1}`;
    draftColor = t.color || '#c8a25a';
    render();
    const inputEl = bodyEl.querySelector('[data-ref="nameInput"]');
    if (inputEl) {
      inputEl.focus();
      inputEl.select();
    }
  }

  panel.addEventListener('mousedown', (e) => {
    if (e.button === 0) pointerDownInPanel = true;
  });
  window.addEventListener('mouseup', () => {
    if (!pointerDownInPanel) return;
    pointerDownInPanel = false;
    if (pendingRender && open) {
      pendingRender = false;
      setTimeout(() => {
        if (open) render();
      }, 0);
    }
  });

  panel.addEventListener('input', (e) => {
    if (e.target.matches('[data-ref="nameInput"]')) {
      draftName = e.target.value;
    } else if (e.target.matches('[data-ref="colorPicker"]')) {
      draftColor = e.target.value;
      bodyEl.querySelectorAll('.poe-stash-swatch').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.pickColor?.toLowerCase() === draftColor.toLowerCase());
      });
    }
  });

  panel.addEventListener('keydown', (e) => {
    if (editingTabIdx !== null && e.target.matches('[data-ref="nameInput"]')) {
      if (e.key === 'Enter') {
        e.preventDefault();
        callbacks.onStashRenameTab?.(editingTabIdx, draftName, draftColor);
        editingTabIdx = null;
        render();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        editingTabIdx = null;
        render();
      }
    }
  });

  panel.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-action]');
    if (actBtn) {
      const act = actBtn.dataset.action;
      if (act === 'close') {
        onClose?.();
      } else if (act === 'buyTab') {
        callbacks.onStashBuyTab?.();
      } else if (act === 'editActiveTab') {
        const { activeTab } = getStashState(lastSnap);
        if (editingTabIdx === activeTab) {
          editingTabIdx = null;
          render();
        } else {
          startEditTab(activeTab);
        }
      } else if (act === 'saveTabEdit') {
        if (editingTabIdx !== null) {
          callbacks.onStashRenameTab?.(editingTabIdx, draftName, draftColor);
          editingTabIdx = null;
          render();
        }
      } else if (act === 'cancelTabEdit') {
        editingTabIdx = null;
        render();
      } else if (act === 'depositEquip') {
        const { activeTab } = getStashState(lastSnap);
        callbacks.onStashDepositAll?.('equip', activeTab);
      } else if (act === 'depositProps') {
        const { activeTab } = getStashState(lastSnap);
        callbacks.onStashDepositAll?.('props', activeTab);
      } else if (act === 'sortStash') {
        const { activeTab } = getStashState(lastSnap);
        callbacks.onStashSort?.(activeTab);
      }
      return;
    }

    const colorBtn = e.target.closest('[data-pick-color]');
    if (colorBtn) {
      draftColor = colorBtn.dataset.pickColor || '#c8a25a';
      render();
      return;
    }

    const tabBtn = e.target.closest('[data-stash-tab]');
    if (tabBtn) {
      const idx = Number(tabBtn.dataset.stashTab);
      editingTabIdx = null;
      callbacks.onStashSelectTab?.(idx);
      return;
    }

    const filterBtn = e.target.closest('[data-stash-filter]');
    if (filterBtn) {
      filterTab = filterBtn.dataset.stashFilter || 'all';
      render();
      return;
    }

    const cell = e.target.closest('[data-stash-idx]');
    if (cell) {
      const idx = Number(cell.dataset.stashIdx);
      const { tabs, activeTab } = getStashState(lastSnap);
      const item = tabs[activeTab]?.items?.[idx];
      if (item) {
        callbacks.onStashWithdraw?.(activeTab, idx);
        tooltip.hide();
      }
    }
  });

  panel.addEventListener('contextmenu', (e) => {
    const tabBtn = e.target.closest('[data-stash-tab]');
    if (tabBtn) {
      e.preventDefault();
      startEditTab(Number(tabBtn.dataset.stashTab));
      return;
    }
    const cell = e.target.closest('[data-stash-idx]');
    if (cell) {
      e.preventDefault();
      const idx = Number(cell.dataset.stashIdx);
      const { tabs, activeTab } = getStashState(lastSnap);
      if (tabs[activeTab]?.items?.[idx]) {
        callbacks.onStashWithdraw?.(activeTab, idx);
        tooltip.hide();
      }
    }
  });

  panel.addEventListener('mousemove', (e) => {
    const cell = e.target.closest('[data-stash-idx]');
    if (cell) {
      const idx = Number(cell.dataset.stashIdx);
      const { tabs, activeTab } = getStashState(lastSnap);
      const item = tabs[activeTab]?.items?.[idx];
      if (item) {
        const equipped = lastSnap?.equipment?.[item.slot] || null;
        tooltip.showItem(item, {
          x: e.clientX,
          y: e.clientY,
          equippedItem: equipped,
          hint: '左键/右键取出到背包',
        });
      } else {
        tooltip.hide();
      }
      return;
    }
    tooltip.hide();
  });

  panel.addEventListener('mouseleave', () => tooltip.hide());

  bindGridMoves(
    panel,
    () => {
      const { tabs, activeTab } = getStashState(lastSnap);
      return tabs[activeTab]?.items || [];
    },
    (idx, cell) => {
      const { activeTab } = getStashState(lastSnap);
      callbacks.onStashMove?.(activeTab, idx, cell);
    },
    tooltip,
    () => {
      pointerDownInPanel = false;
      if (pendingRender && open) { pendingRender = false; render(); }
    },
    {
      source: 'stash',
      cols: STASH_COLS,
      rows: STASH_ROWS,
      getTabIdx: () => getStashState(lastSnap).activeTab,
      onCrossDrop: (drag, cell) => {
        const { activeTab } = getStashState(lastSnap);
        callbacks.onStashDeposit?.(drag.index, activeTab, cell);
      },
    }
  );

  return {
    show(snap) {
      open = true;
      if (snap) lastSnap = snap;
      panel.classList.remove('poe-hidden');
      render();
    },
    hide() {
      open = false;
      editingTabIdx = null;
      panel.classList.add('poe-hidden');
      tooltip.hide();
    },
    isOpen: () => open,
    update(snap) {
      lastSnap = snap;
      if (!open) return;
      const nextSig = computeRenderSig(snap);
      if (nextSig !== lastRenderSig) {
        if (pointerDownInPanel) {
          pendingRender = true;
        } else {
          render();
        }
      }
    },
    destroy() {
      panel.remove();
    },
  };
}
