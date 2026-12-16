// ============================================================================
// poe2/ui/mapDevicePanel.js — PoE 2 Atlas / Waystone Map Device ([M])
// ============================================================================

import { escapeHtml } from './tooltips.js';

export function createMapDevicePanel(rootEl, { callbacks, tooltip, onClose }) {
  const panel = document.createElement('section');
  panel.className = 'poe-panel poe-map-panel poe-hidden';

  let open = false;
  let lastSnap = null;
  let selectedIdx = 0;

  panel.innerHTML = `
    <div class="poe-panel-header">
      <div class="poe-panel-title">❖ 异界地图仪 · WAYSTONE ATLAS DEVICE <span style="font-size:11px;color:#9a9284">[M]</span></div>
      <button type="button" class="poe-close-btn" data-action="close" title="关闭 [M / Esc]">✕</button>
    </div>
    <div class="poe-map-body poe-scroll" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);
  const bodyEl = panel.querySelector('[data-ref="body"]');

  function render() {
    if (!open || !lastSnap) return;
    const waystones = lastSnap.waystones || [];
    const currency = lastSnap.currencies || lastSnap.currency || {};
    if (selectedIdx >= waystones.length) selectedIdx = Math.max(0, waystones.length - 1);
    const activeWs = waystones[selectedIdx] || null;
    const currentZone = lastSnap.zone || {};

    const cardsHtml = waystones.map((ws, idx) => {
      const sel = idx === selectedIdx ? 'selected' : '';
      const rCls = ws.rarity ? `rarity-${ws.rarity}` : '';
      const iir = ws.iirPct ?? ws.itemRarity ?? ws.iir ?? 0;
      return `
        <div class="poe-waystone-card ${sel} ${rCls}" data-ws-idx="${idx}">
          <div class="poe-waystone-tier">T${ws.tier ?? 1}</div>
          <div class="poe-waystone-name">${escapeHtml(ws.zoneName || ws.name || '星穹碑石')}</div>
          <div class="poe-waystone-meta">Lv.${ws.monsterLevel ?? (1 + ((ws.tier ?? 1) - 1) * 5)} · +${iir}% 稀有</div>
        </div>
      `;
    }).join('');

    let altarHtml = '<div style="color:#9a9284;padding:24px;text-align:center;">暂无可用异界碑石，击杀当前地图首领可掉落更高阶碑石！</div>';
    if (activeWs) {
      const mods = activeWs.mods || [];
      const alchCount = currency.alchemy ?? 0;
      const regalCount = currency.regal ?? 0;
      const chaosCount = currency.chaos ?? 0;
      const canAlch = alchCount > 0 && (!activeWs.rarity || activeWs.rarity === 'normal');
      const canRegal = regalCount > 0 && activeWs.rarity === 'magic';
      const canChaos = chaosCount > 0 && activeWs.rarity === 'rare';
      const title = activeWs.name && /^T\d+/i.test(activeWs.name)
        ? activeWs.name
        : `T${activeWs.tier ?? 1} ${activeWs.zoneName || activeWs.name || '异界碑石'}`;
      const pack = activeWs.packSizePct ?? activeWs.packSize ?? 0;
      const iir = activeWs.iirPct ?? activeWs.itemRarity ?? activeWs.iir ?? 0;

      altarHtml = `
        <div style="text-align:center;">
          <div style="font-family:var(--poe-font-serif);font-size:19px;font-weight:700;color:var(--rarity-${activeWs.rarity || 'waystone'})">
            ${escapeHtml(title)}
          </div>
          <div style="font-size:12px;color:#c2b9a5;margin-top:3px;">
            怪物等级 <strong>${activeWs.monsterLevel ?? (1 + ((activeWs.tier ?? 1) - 1) * 5)}</strong> &nbsp;·&nbsp;
            怪群规模 <strong style="color:#8cf2a8">+${pack}%</strong> &nbsp;·&nbsp;
            稀有度 <strong style="color:#ffd874">+${iir}%</strong> &nbsp;·&nbsp;
            首领 <strong>${activeWs.bossCount ?? 1}</strong>
          </div>
        </div>

        <div class="poe-section-head"><span>地图词缀 (高风险 · 高收益)</span></div>
        <ul class="poe-map-mod-list">
          ${mods.length
            ? mods.map(m => `<li>✦ ${escapeHtml(typeof m === 'string' ? m : (m.text || m.name || ''))}</li>`).join('')
            : '<li style="color:#9a9284">普通引路石（使用点金石可大幅提升怪群规模与稀有度掉率！）</li>'}
        </ul>

        <div class="poe-section-head"><span>碑石注魔制作</span></div>
        <div class="poe-map-craft-row">
          <button type="button" class="poe-btn poe-btn-sm" style="flex:1" data-craft-ws="alchemy" ${canAlch ? '' : 'disabled'}>
            点金 (${alchCount})
          </button>
          <button type="button" class="poe-btn poe-btn-sm" style="flex:1" data-craft-ws="regal" ${canRegal ? '' : 'disabled'}>
            富豪 (${regalCount})
          </button>
          <button type="button" class="poe-btn poe-btn-sm" style="flex:1" data-craft-ws="chaos" ${canChaos ? '' : 'disabled'}>
            混沌 (${chaosCount})
          </button>
        </div>

        <button type="button" class="poe-btn poe-btn-crimson poe-open-portal-btn" data-action="openPortal">
          ❖ 开启异界传送门 (进入 T${activeWs.tier ?? 1})
        </button>
      `;
    }

    bodyEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div class="poe-section-head">
          <span>持有的异界碑石 (${waystones.length})</span>
          <span style="font-size:11px;color:#9a9284">当前: T${currentZone.tier ?? 1} ${escapeHtml(currentZone.name || '')}</span>
        </div>
        <div class="poe-waystone-grid">${cardsHtml}</div>
      </div>

      <div class="poe-map-device-altar">
        ${altarHtml}
      </div>
    `;
  }

  panel.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-action="close"]');
    if (closeBtn) {
      onClose?.();
      return;
    }

    const card = e.target.closest('[data-ws-idx]');
    if (card) {
      selectedIdx = Number(card.dataset.wsIdx);
      render();
      return;
    }

    const craftBtn = e.target.closest('[data-craft-ws]');
    if (craftBtn && !craftBtn.disabled) {
      callbacks.onCraftWaystone?.(craftBtn.dataset.craftWs, selectedIdx);
      return;
    }

    const openBtn = e.target.closest('[data-action="openPortal"]');
    if (openBtn) {
      const ws = lastSnap?.waystones?.[selectedIdx];
      if (ws) {
        callbacks.onOpenWaystone?.(ws, selectedIdx);
        onClose?.();
      }
    }
  });

  panel.addEventListener('mousemove', (e) => {
    const card = e.target.closest('[data-ws-idx]');
    if (card && lastSnap?.waystones) {
      const ws = lastSnap.waystones[Number(card.dataset.wsIdx)];
      if (ws) {
        tooltip.showWaystone(ws, { x: e.clientX, y: e.clientY });
        return;
      }
    }
    tooltip.hide();
  });

  panel.addEventListener('mouseleave', () => tooltip.hide());

  return {
    show(snap) {
      open = true;
      if (snap) lastSnap = snap;
      panel.classList.remove('poe-hidden');
      render();
    },
    hide() {
      open = false;
      panel.classList.add('poe-hidden');
      tooltip.hide();
    },
    isOpen: () => open,
    update(snap) {
      lastSnap = snap;
      if (open) render();
    },
    destroy() {
      panel.remove();
    },
  };
}
