// ============================================================================
// poe2/ui/gmPanel.js — Developer / GM Control Panel ([F9] / [`])
// ============================================================================

import { escapeHtml } from './tooltips.js';

export function createGmPanel(rootEl, { callbacks, onClose }) {
  const panel = document.createElement('section');
  panel.className = 'poe-panel poe-gm-panel poe-hidden';

  let open = false;
  let lastSnap = null;

  panel.innerHTML = `
    <div class="poe-panel-header">
      <div class="poe-panel-title">⚙ GM 控制台 · GAME MASTER <span style="font-size:11px;color:#9a9284">[F9 / \`]</span></div>
      <button type="button" class="poe-close-btn" data-action="close" title="关闭 [F9 / Esc]">✕</button>
    </div>
    <div class="poe-scroll" style="padding:16px 20px;display:flex;flex-direction:column;gap:14px;" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);
  const bodyEl = panel.querySelector('[data-ref="body"]');

  function render() {
    if (!open) return;
    const p = lastSnap?.player || {};
    const z = lastSnap?.zone || {};
    const god = Boolean(lastSnap?.gmGodMode);
    const noShake = Boolean(lastSnap?.gmNoShake);

    bodyEl.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:10px;padding:10px 12px;background:rgba(16,18,24,0.82);border:1px solid rgba(212,175,95,0.28);border-radius:6px;font-size:12px;color:#d6ccb8;">
        <span>等级: <strong style="color:#ffd874">Lv.${p.level ?? 1}</strong></span>
        <span>生命: <strong style="color:#f87171">${p.hp ?? 0}/${p.maxHp ?? 0}</strong></span>
        <span>魔力: <strong style="color:#60a5fa">${p.mp ?? 0}/${p.maxMp ?? 0}</strong></span>
        <span>星币: <strong style="color:#facc15">${Math.floor(p.gold ?? 0)}</strong></span>
        <span>地图: <strong style="color:#e2e8f0">T${z.tier ?? 1} ${escapeHtml(z.name || '')}</strong></span>
        <span>侵蚀等级: <strong style="color:#fb923c">Lv.${z.escalationStage ?? 1}</strong></span>
      </div>

      <div>
        <div style="font-size:12px;font-weight:700;color:#d4af5f;margin-bottom:8px;letter-spacing:0.5px;">角色强化 · CHARACTER</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <button type="button" class="poe-btn" data-gm="fullRestore">回满状态 & 药剂</button>
          <button type="button" class="poe-btn ${god ? 'poe-btn-crimson' : ''}" data-gm="toggleGodMode">
            ${god ? '✓ 无敌/无限蓝: 开' : '无敌/无限蓝: 关'}
          </button>
          <button type="button" class="poe-btn ${noShake ? 'poe-btn-crimson' : ''}" data-gm="toggleNoShake">
            ${noShake ? '✓ 镜头抖动: 已关闭' : '镜头抖动: 开启 (点击关闭)'}
          </button>
          <button type="button" class="poe-btn" data-gm="levelUp" data-levels="1">角色 +1 级</button>
          <button type="button" class="poe-btn" data-gm="levelUp" data-levels="5">角色 +5 级</button>
          <button type="button" class="poe-btn" data-gm="autoAllocate">一键自动加点</button>
        </div>
      </div>

      <div>
        <div style="font-size:12px;font-weight:700;color:#d4af5f;margin-bottom:8px;letter-spacing:0.5px;">资源与掉落 · LOOT &amp; CURRENCY</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <button type="button" class="poe-btn" data-gm="addGold" data-amount="10000">星币 +10,000</button>
          <button type="button" class="poe-btn" data-gm="addCurrencies" data-amount="20">全通货 +20</button>
          <button type="button" class="poe-btn" data-gm="spawnLoot">脚下掉落随机战利品</button>
          <button type="button" class="poe-btn" data-gm="gearShowcase">掉落 24 款装备</button>
          <button type="button" class="poe-btn" data-gm="dropGodlikeGear">掉落极品装备</button>
          <button type="button" class="poe-btn poe-btn-crimson" data-gm="dropMythicGear">掉落赤红神话装备</button>
          <button type="button" class="poe-btn" data-gm="equipGodlikeGear">一键穿戴暗金装备</button>
          <button type="button" class="poe-btn poe-btn-crimson" data-gm="equipMythicGear">一键穿戴赤红神装</button>
          <button type="button" class="poe-btn" style="border-color:#ec4899;color:#ff94d4;background:linear-gradient(180deg,rgba(120,30,85,0.72),rgba(60,15,45,0.85));" data-gm="equipGmOneShot">⚡ 一键穿戴GM秒杀神器</button>
          <button type="button" class="poe-btn" style="border-color:#ec4899;color:#ff94d4;" data-gm="giveGmOneShot">⚡ 发放GM秒杀神器到背包</button>
          <button type="button" class="poe-btn" data-gm="spawnWaystone" data-tier="${Math.min(10, (z.tier || 1) + 1)}">
            发放 T${Math.min(10, (z.tier || 1) + 1)} 稀有碑石
          </button>
        </div>
      </div>

      <div>
        <div style="font-size:12px;font-weight:700;color:#d4af5f;margin-bottom:8px;letter-spacing:0.5px;">怪物与难度 · MONSTERS &amp; ESCALATION</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <button type="button" class="poe-btn" data-gm="spawnPack" data-rarity="rare">刷出精英怪群</button>
          <button type="button" class="poe-btn" data-gm="spawnBoss">召唤异界首领</button>
          <button type="button" class="poe-btn" data-gm="bumpEscalation">侵蚀难度 +1 级</button>
          <button type="button" class="poe-btn poe-btn-crimson" data-gm="killAll">一键清场所有怪物</button>
        </div>
      </div>
    `;
  }

  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="close"]')) {
      onClose?.();
      return;
    }
    const btn = e.target.closest('[data-gm]');
    if (!btn) return;
    const action = btn.dataset.gm;
    const payload = {};
    if (btn.dataset.levels) payload.levels = Number(btn.dataset.levels);
    if (btn.dataset.amount) payload.amount = Number(btn.dataset.amount);
    if (btn.dataset.tier) payload.tier = Number(btn.dataset.tier);
    if (btn.dataset.rarity) payload.rarity = btn.dataset.rarity;
    callbacks.onGmAction?.(action, payload);
    if (action === 'gearShowcase') onClose?.();
  });

  return {
    show(snapshot) {
      if (snapshot) lastSnap = snapshot;
      open = true;
      panel.classList.remove('poe-hidden');
      render();
    },
    hide() {
      open = false;
      panel.classList.add('poe-hidden');
    },
    isOpen: () => open,
    update(snapshot) {
      lastSnap = snapshot;
      if (open) render();
    },
    destroy() {
      panel.remove();
    },
  };
}
