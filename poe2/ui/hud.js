// ============================================================================
// poe2/ui/hud.js — Combat HUD, Vessels, Skills, Boss/Enemy Bars,
//                  Corner Minimap, [Tab] Overlay Map, Pooled Loot & Dmg Numbers
// ============================================================================

import { gearInfo } from '../data/gear.js';
import { escapeHtml } from './tooltips.js';
import { glyph, vessel, actionFrame, quickTools, flaskButton } from './hudArt.js';
import { flaskCost, flaskRecovery } from '../systems/flasks.js';
import { createVessel } from './vessel.js';
import { CURRENCY_BY_ID } from '../data/items.js';
import { ACTIVE_SKILL_BY_ID, SUPPORT_GEM_BY_ID } from '../data/skills.js';

const SKILL_HOTKEYS = ['LMB', 'RMB', 'Q', 'E'];

function cooldownSweep(remaining, total) {
  const deg = Math.min(360, remaining / total * 360);
  return `conic-gradient(rgba(12,5,4,.82) ${deg.toFixed(0)}deg, transparent 0deg)`;
}

const RARITY_BORDER_COLOR = {
  normal: '#b8b8b8',
  magic: '#7b92ff',
  rare: '#ffe668',
  unique: '#ff9642',
  mythic: '#dc2626',
  boss: '#ff8a3a',
};

const MOD_COLOR_FALLBACK = {
  hasted: '#70e8a4',
  molten: '#ff703d',
  frost_pulse: '#68cbff',
  mana_siphoner: '#689bff',
  extra_proj: '#ffd764',
  vampiric: '#ef5b6c',
  juggernaut: '#d8b476',
  storm_herald: '#f2e068',
  berserker: '#ff5252',
  corrupted_blood: '#cf5be8',
};

export function createHud(rootEl, { callbacks, tooltip, applyIconStyle }) {
  // 1. World-space overlay layer (behind HUD bars, above WebGL canvas)
  const worldLayer = document.createElement('div');
  worldLayer.className = 'poe-world-layer poe-hidden';
  rootEl.appendChild(worldLayer);

  // 2. Main HUD container
  const hudEl = document.createElement('div');
  hudEl.className = 'poe-hud poe-hidden';
  hudEl.innerHTML = `
    <div class="hud-location">
      <div class="poe-zone-header">
        <span class="hud-tier" data-ref="zoneTier"></span>
        <div><strong data-ref="zoneTitle"></strong><span data-ref="zoneMeta"></span></div>
        <button type="button" data-action="portal" class="poe-zone-portal-btn" data-ref="portalBtn">
          ${glyph('portal')}<span data-ref="portalLabel"></span><kbd>M</kbd>
        </button>
      </div>
      <div class="poe-buff-bar" data-ref="buffBar"></div>
    </div>
    <div class="poe-top-center">
      <div class="poe-boss-bar poe-hidden" data-ref="bossBar">
        <div class="poe-boss-head">
          <span class="poe-boss-name" data-ref="bossName">星冠领主</span>
          <span class="poe-boss-tag" data-ref="bossTag">异界首领</span>
        </div>
        <div class="poe-boss-hp-row">
          <div class="poe-boss-hp-track" data-ref="bossHpTrack">
            <div class="poe-boss-hp-fill" data-ref="bossHpFill" style="width:100%"></div>
            <div class="poe-boss-hp-label" data-ref="bossHpLabel">0 / 0</div>
          </div>
          <span class="poe-dnf-bar-count" data-ref="bossBarCount">×50</span>
        </div>
        <div class="poe-boss-stagger-row">
          <span class="poe-boss-stagger-label" data-ref="bossStaggerLabel">重度晕眩</span>
          <div class="poe-bar-track-sm" style="flex:1;margin-top:0">
            <div class="poe-bar-fill-stagger" data-ref="bossStaggerFill" style="width:0%"></div>
          </div>
        </div>
        <div class="poe-enemy-mods" data-ref="bossMods"></div>
      </div>

      <div class="poe-enemy-plate poe-hidden" data-ref="enemyPlate">
        <div class="poe-enemy-plate-head">
          <span class="poe-enemy-name" data-ref="enemyName">敌人</span>
          <span class="poe-enemy-hp-text" data-ref="enemyHpText">0 / 0</span>
        </div>
        <div class="poe-enemy-hp-row">
          <div class="poe-bar-track" data-ref="enemyHpTrack">
            <div class="poe-bar-fill-hp" data-ref="enemyHpFill" style="width:100%"></div>
          </div>
          <span class="poe-dnf-bar-count poe-hidden" data-ref="enemyBarCount">×20</span>
        </div>
        <div class="poe-bar-track-sm">
          <div class="poe-bar-fill-stagger" data-ref="enemyStaggerFill" style="width:0%"></div>
        </div>
        <div class="poe-enemy-mods" data-ref="enemyMods"></div>
      </div>
    </div>

    <button type="button" class="poe-minimap-box" data-action="toggleOverlayMap" aria-label="全局地图 Tab">
      <canvas class="poe-minimap-canvas" width="178" height="178" data-ref="minimapCanvas"></canvas>
      <span class="hud-map-key">${glyph('atlas')} Tab</span>
    </button>
    <div class="poe-fps-badge" data-ref="fpsBadge" aria-hidden="true">-- FPS</div>

    <div class="hud-progress">
      <div class="hud-profile"><strong data-ref="className"></strong><span data-ref="level"></span>
        <span class="hud-coins">${glyph('gold')}<span data-ref="gold"></span></span>
      </div>
      <div class="hud-xp"><span class="hud-xp-track"><i data-ref="xpBarFill"></i></span><span data-ref="xpLabel"></span></div>
    </div>
    <div class="poe-bottom-hud">
      ${flaskButton('life', 0)}
      ${vessel('life','生命')}
      <div class="hud-actions">
        ${actionFrame()}
        ${SKILL_HOTKEYS.map((key, idx) => `
          <button type="button" class="poe-skill-slot" data-skill-slot="${idx}" data-ref="skillSlot${idx}">
            <span class="poe-skill-box">
              <span class="poe-icon" data-ref="skillIcon${idx}"></span>
              <span class="poe-skill-mana" data-ref="skillMana${idx}"></span>
              <span class="poe-skill-cd-sweep poe-hidden" data-ref="skillCd${idx}"></span>
            </span>
            <kbd>${key}</kbd>
          </button>
        `).join('')}
        <button type="button" class="poe-skill-slot poe-dodge-slot ready" data-action="dodge" data-ref="dodgeSlot" aria-label="闪现 · Space">
          <span class="poe-skill-box">
            <span class="poe-icon"></span>
            <span class="poe-skill-cd-sweep poe-dodge-cd poe-hidden" data-ref="dodgeCd"></span>
          </span>
          <kbd>Space</kbd>
        </button>
      </div>
      ${vessel('mana','法力')}
      ${flaskButton('mana', 1)}
    </div>
    <nav class="poe-quick-btns" aria-label="战斗快捷菜单">${quickTools()}</nav>
  `;
  rootEl.appendChild(hudEl);

  // 3. Full-screen [Tab] Semi-Transparent Overlay Map
  const overlayMapEl = document.createElement('div');
  overlayMapEl.className = 'poe-overlay-map poe-hidden';
  overlayMapEl.innerHTML = `
    <canvas class="poe-overlay-map-canvas" width="520" height="520" data-ref="overlayCanvas"></canvas>
    <div class="poe-overlay-map-legend">
      <div style="color:#f2d59b;font-weight:700;margin-bottom:4px;">异界全局地图 [Tab 关闭]</div>
      <div><span style="color:#65f0a8">▲</span> 流放者位置</div>
      <div><span style="color:#ff4c52">●</span> 普通 / <span style="color:#7792ff">●</span> 魔法怪物</div>
      <div><span style="color:#ffe668">★</span> 稀有精英 &nbsp; <span style="color:#ff863b">❖</span> 异界首领</div>
      <div><span style="color:#d26bff">◆</span> 腐化祭坛 / 方尖碑</div>
      <div><span style="color:#7ff4e4">■</span> 稀有/暗金/通货掉落</div>
    </div>
  `;
  rootEl.appendChild(overlayMapEl);

  // 4. Toast / Level-Up Banner Stack
  const toastStack = document.createElement('div');
  toastStack.className = 'poe-toast-stack';
  rootEl.appendChild(toastStack);

  // 5. Death Overlay
  const deathOverlay = document.createElement('div');
  deathOverlay.className = 'poe-death-overlay poe-hidden';
  deathOverlay.innerHTML = `
    <h2 class="poe-death-title">你已陨落</h2>
    <p class="poe-death-sub">星穹之力暂时消散，你的装备、通货与宝石均已妥善保留。</p>
    <div class="poe-death-btns">
      <button type="button" class="poe-btn poe-btn-crimson" data-death-action="respawn">原地复活继续战斗</button>
      <button type="button" class="poe-btn" data-death-action="town">返回安全区 / 切换异界</button>
    </div>
  `;
  rootEl.appendChild(deathOverlay);

  // Ref cache
  const refs = {};
  hudEl.querySelectorAll('[data-ref]').forEach(node => {
    refs[node.dataset.ref] = node;
  });
  const overlayCanvas = overlayMapEl.querySelector('[data-ref="overlayCanvas"]');
  const miniCtx = refs.minimapCanvas.getContext('2d');
  const updateLife = createVessel(refs, 'life');
  const updateMana = createVessel(refs, 'mana');
  const flaskSlots = Array.from(hudEl.querySelectorAll('[data-flask]'), (button, index) => {
    const name = index === 0 ? '血瓶' : '蓝瓶';
    const resource = index === 0 ? '生命' : '法力';
    const count = button.querySelector('.hud-flask-count');
    let charges, blocked, maximum, previousFlask;
    let hovered = false;
    function describe() {
      if (!previousFlask) return;
      const rect = button.getBoundingClientRect();
      const lines = blocked ? ['祭血术生效中，技能消耗生命。'] : [
        `立即恢复 ${flaskRecovery(previousFlask, maximum)} 点${resource}，${resource}已满时不消耗。`,
        `充能 ${charges} / ${previousFlask.maxCharges}，每次消耗 ${flaskCost(previousFlask)} 点。击杀怪物可回充。`,
      ];
      tooltip.showSimple(name, lines, { x: rect.left, y: rect.top - 138, subtitle: `点击或按 [${index + 1}] 使用` });
    }
    button.addEventListener('click', () => callbacks.onUseFlask?.(index));
    button.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      hovered = true;
      describe();
    });
    button.addEventListener('pointerleave', () => {
      if (hovered) tooltip.hide();
      hovered = false;
    });
    return (flask, max, unavailable) => {
      if (button.hidden !== !flask) button.hidden = !flask;
      if (!flask || (flask === previousFlask && charges === flask.charges && maximum === max && blocked === unavailable)) return;
      if (previousFlask === flask && flask.charges < charges && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        button.animate([{ filter: 'brightness(1.9)', transform: 'translateY(-4px)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: 320 });
      }
      previousFlask = flask;
      charges = flask.charges;
      maximum = max;
      blocked = unavailable;
      const uses = Math.floor(charges / flaskCost(flask));
      count.textContent = blocked ? '—' : '×' + uses;
      button.classList.toggle('empty', !uses || blocked);
      button.style.setProperty('--drain', (1 - charges / flask.maxCharges) * 46 + 'px');
      button.setAttribute('aria-label', name + (blocked ? '，祭血术生效中' : `，剩余 ${uses} 次，快捷键 ${index + 1}`));
      if (hovered) describe();
    };
  });
  let lastEs, lastMaxEs;
  let fpsFrames = 0;
  let fpsLastTime = performance.now();
  let lastFpsText = '';
  const overlayCtx = overlayCanvas.getContext('2d');

  // Load map base image once
  const mapImg = new Image();
  let mapImgLoaded = false;
  mapImg.onload = () => { mapImgLoaded = true; };
  mapImg.src = './art/deck/map.webp';

  // ---- Bottom-Left Transparent Loot Acquisition Feed ----
  const lootFeedEl = document.createElement('div');
  lootFeedEl.className = 'poe-loot-feed';
  lootFeedEl.innerHTML = `
    <div class="poe-loot-feed-head">✦ 获得记录</div>
    <div class="poe-loot-feed-list" data-ref="lootFeedList"></div>
  `;
  hudEl.appendChild(lootFeedEl);
  const lootFeedList = lootFeedEl.querySelector('[data-ref="lootFeedList"]');
  const lootFeedEntries = [];
  let pinnedLootFeedItem = null;

  lootFeedEl.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  lootFeedEl.addEventListener('mousedown', (e) => e.stopPropagation());
  lootFeedEl.addEventListener('click', (e) => {
    e.stopPropagation();
    const row = e.target.closest('.poe-loot-feed-row.is-equip');
    if (!row) {
      if (pinnedLootFeedItem) {
        pinnedLootFeedItem = null;
        tooltip.hide();
      }
      return;
    }
    const idx = Number(row.dataset.entryIdx);
    const entry = lootFeedEntries[idx];
    if (!entry?.item) return;
    if (pinnedLootFeedItem === entry.item) {
      pinnedLootFeedItem = null;
      tooltip.hide();
      return;
    }
    pinnedLootFeedItem = entry.item;
    const equipped = lastSnapshot?.equipment?.[entry.item.slot] || null;
    tooltip.showItem(entry.item, {
      x: e.clientX,
      y: e.clientY,
      equippedItem: equipped,
      hint: '再次点击或点击空白处关闭详情',
    });
  });

  window.addEventListener('mousedown', (e) => {
    if (pinnedLootFeedItem && !lootFeedEl.contains(e.target)) {
      pinnedLootFeedItem = null;
      tooltip.hide();
    }
  });

  function pushLootLog(entry) {
    if (!entry || !entry.name) return;
    const wasAtBottom = lootFeedList.scrollHeight - lootFeedList.scrollTop - lootFeedList.clientHeight < 18;
    const last = lootFeedEntries[lootFeedEntries.length - 1];
    // Merge consecutive gold/currency pickups into one clean counter
    if (last && (entry.kind === 'gold' || entry.kind === 'currency') && last.kind === entry.kind && last.name === entry.name) {
      last.amount += (entry.amount || 1);
      last.el.querySelector('.poe-lf-amt').textContent = `+${last.amount}`;
      if (wasAtBottom) lootFeedList.scrollTop = lootFeedList.scrollHeight;
      return;
    }
    const row = document.createElement('div');
    const isEquip = entry.kind === 'item' && Boolean(entry.item);
    row.className = `poe-loot-feed-row ${isEquip ? 'is-equip' : ''}`;
    const color = entry.color || '#e5e7eb';
    const amount = entry.amount && entry.amount > 0 ? `+${entry.amount}` : '';
    const dot = document.createElement('span');
    dot.className = 'poe-lf-dot';
    dot.style.background = color;
    const nameSpan = document.createElement('span');
    nameSpan.className = 'poe-lf-name';
    nameSpan.style.color = color;
    nameSpan.textContent = entry.name;
    const amtSpan = document.createElement('span');
    amtSpan.className = 'poe-lf-amt';
    amtSpan.textContent = amount;
    row.append(dot, nameSpan, amtSpan);
    lootFeedList.appendChild(row);
    const rec = { kind: entry.kind, name: entry.name, amount: entry.amount || 1, item: entry.item || null, el: row };
    row.dataset.entryIdx = String(lootFeedEntries.length);
    lootFeedEntries.push(rec);
    while (lootFeedEntries.length > 60) {
      const old = lootFeedEntries.shift();
      old?.el?.remove();
    }
    if (lootFeedEntries.length === 60) {
      lootFeedEntries.forEach((it, i) => { it.el.dataset.entryIdx = String(i); });
    }
    if (wasAtBottom) lootFeedList.scrollTop = lootFeedList.scrollHeight;
  }

  // ---- Pooled Ground Loot Labels (Zero GC Churn) ----
  const LOOT_POOL_SIZE = 48;
  const lootPool = [];
  let hoveredLootId = null;

  for (let i = 0; i < LOOT_POOL_SIZE; i++) {
    const el = document.createElement('div');
    el.className = 'poe-loot-label poe-hidden';
    el.dataset.poolIdx = String(i);
    worldLayer.appendChild(el);
    lootPool.push({ el, lootId: null, data: null });
  }

  worldLayer.addEventListener('click', (e) => {
    const label = e.target.closest('.poe-loot-label');
    if (!label) return;
    e.stopPropagation();
    const slot = lootPool[Number(label.dataset.poolIdx)];
    if (slot && slot.lootId != null) {
      callbacks.onPickupLoot?.(slot.lootId);
    }
  });

  worldLayer.addEventListener('mousemove', (e) => {
    const label = e.target.closest('.poe-loot-label');
    if (!label) {
      if (hoveredLootId !== null) {
        hoveredLootId = null;
        tooltip.hide();
      }
      return;
    }
    const slot = lootPool[Number(label.dataset.poolIdx)];
    if (!slot || !slot.data) return;
    const loot = slot.data;
    if (hoveredLootId !== loot.id) {
      hoveredLootId = loot.id;
      showLootTooltip(loot, e.clientX, e.clientY);
    } else {
      tooltip.move(e.clientX, e.clientY);
    }
  });

  worldLayer.addEventListener('mouseleave', () => {
    if (hoveredLootId !== null) {
      hoveredLootId = null;
      tooltip.hide();
    }
  });

  function showLootTooltip(loot, x, y) {
    if (loot.item) {
      const equipped = lastSnapshot?.equipment?.[loot.item.slot] || null;
      tooltip.showItem(loot.item, { x, y, equippedItem: equipped, hint: '左键点击拾取' });
    } else if (loot.kind === 'currency' || loot.currency || loot.currencyId) {
      const orb = loot.currency || CURRENCY_BY_ID[loot.currencyId] || { name: loot.label || loot.name, desc: loot.desc || '用于打造和重铸装备或异界碑石的通货。' };
      tooltip.showCurrency(orb, loot.amount ?? loot.count ?? 1, { x, y });
    } else if (loot.kind === 'waystone' || loot.waystone) {
      tooltip.showWaystone(loot.waystone || loot, { x, y });
    } else if (loot.kind === 'support_gem' || (loot.kind === 'gem' && (loot.gem?.isSupport || loot.isSupport))) {
      const g = loot.gem || SUPPORT_GEM_BY_ID[loot.gemId] || loot;
      tooltip.showSupport(g, { x, y, hint: '左键点击拾取' });
    } else if (loot.kind === 'skill_gem' || loot.kind === 'gem' || loot.gem) {
      const g = loot.gem || ACTIVE_SKILL_BY_ID[loot.gemId] || loot;
      tooltip.showSkill(g, null, [], { x, y, hint: '左键点击拾取' });
    } else {
      tooltip.showSimple(loot.label || loot.name || '战利品', ['左键点击拾取'], { x, y, rarity: loot.rarity || 'normal' });
    }
  }

  // ---- Pooled Floating Damage Numbers (Zero GC Churn) ----
  const DMG_POOL_SIZE = 64;
  const dmgPool = [];
  for (let i = 0; i < DMG_POOL_SIZE; i++) {
    const el = document.createElement('div');
    el.className = 'poe-dmg-num poe-hidden';
    worldLayer.appendChild(el);
    dmgPool.push({
      el,
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.85,
    });
  }
  let dmgCursor = 0;

  function spawnDamageNumber({ text, screenX, screenY, kind = 'normal', isCrit = false }) {
    if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return;
    const node = dmgPool[dmgCursor];
    dmgCursor = (dmgCursor + 1) % DMG_POOL_SIZE;
    node.active = true;
    node.x = screenX + (Math.random() - 0.5) * 26;
    node.y = screenY - 10 + (Math.random() - 0.5) * 12;
    node.vx = (Math.random() - 0.5) * 34;
    node.vy = isCrit || kind === 'stagger' ? -86 : -62;
    node.age = 0;
    node.life = kind === 'stagger' ? 1.25 : (isCrit ? 1.05 : 0.82);

    const cls = ['poe-dmg-num'];
    if (isCrit) cls.push('crit');
    if (kind && kind !== 'normal') cls.push(kind);
    node.el.className = cls.join(' ');
    node.el.textContent = isCrit && typeof text === 'number' ? `${text}!` : String(text);
    node.el.style.opacity = '1';
    node.el.style.transform = `translate3d(${Math.round(node.x)}px, ${Math.round(node.y)}px, 0)`;
  }

  function stepDamageNumbers(dt) {
    for (let i = 0; i < DMG_POOL_SIZE; i++) {
      const n = dmgPool[i];
      if (!n.active) continue;
      n.age += dt;
      if (n.age >= n.life) {
        n.active = false;
        n.el.classList.add('poe-hidden');
        continue;
      }
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      n.vy += 46 * dt; // subtle gravity deceleration
      const progress = n.age / n.life;
      const alpha = progress < 0.65 ? 1 : Math.max(0, 1 - (progress - 0.65) / 0.35);
      const scale = progress < 0.14 ? 0.85 + (progress / 0.14) * 0.25 : 1;
      n.el.style.opacity = alpha.toFixed(2);
      n.el.style.transform = `translate3d(${Math.round(n.x)}px, ${Math.round(n.y)}px, 0) scale(${scale.toFixed(2)})`;
    }
  }

  // ---- Toast Queue ----
  function pushToast(text, kind = 'info', durationMs = 3200) {
    const el = document.createElement('div');
    el.className = `poe-toast ${kind}`;
    el.textContent = text;
    toastStack.appendChild(el);
    while (toastStack.children.length > 5) {
      toastStack.firstElementChild.remove();
    }
    setTimeout(() => {
      el.style.transition = 'opacity 0.35s ease';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 360);
    }, durationMs);
  }

  // ---- Interactive Clicks on HUD ----
  let overlayOpen = false;
  let lastSnapshot = null;
  let panelToggleHandler = null;

  hudEl.addEventListener('click', (e) => {
    const skillEl = e.target.closest('[data-skill-slot]');
    if (skillEl) {
      callbacks.onCastSlot?.(Number(skillEl.dataset.skillSlot));
      return;
    }

    const panelBtn = e.target.closest('[data-panel-btn]');
    if (panelBtn) {
      panelToggleHandler?.(panelBtn.dataset.panelBtn);
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const act = actionEl.dataset.action;
    if (act === 'toggleOverlayMap') {
      toggleOverlayMap();
    } else if (act === 'dodge') {
      callbacks.onDodge?.();
    } else if (act === 'mute') {
      callbacks.onToggleMute?.();
    } else if (act === 'portal') {
      panelToggleHandler?.('map');
    }
  });

  // Hover tooltips for the visible skill slots
  hudEl.addEventListener('mousemove', (e) => {
    if (e.target.closest('.poe-dodge-slot')) {
      tooltip.showSimple('闪现', ['沿移动方向快速位移，静止时朝鼠标方向位移。'], {
        x: e.clientX, y: e.clientY, subtitle: '快捷键 [Space]',
      });
      return;
    }
    const skillEl = e.target.closest('[data-skill-slot]');
    if (skillEl && lastSnapshot) {
      const idx = Number(skillEl.dataset.skillSlot);
      const slot = lastSnapshot.skillSlots?.[idx];
      if (slot && slot.skill) {
        tooltip.showSkill(slot.skill, slot.computed, slot.supports || [], {
          x: e.clientX,
          y: e.clientY,
          hint: `快捷键 [${SKILL_HOTKEYS[idx]}] · 按 [G] 配置技能与辅助宝石`,
        });
        return;
      }
    }
    if (skillEl) tooltip.hide();
  });

  hudEl.addEventListener('mouseleave', () => tooltip.hide());
  hudEl.addEventListener('mouseout', (e) => {
    if (e.target.closest('.poe-skill-slot') && !e.relatedTarget?.closest?.('.poe-skill-slot')) {
      tooltip.hide();
    }
  });

  deathOverlay.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-death-action]');
    if (!btn) return;
    if (btn.dataset.deathAction === 'respawn') {
      callbacks.onRespawn?.();
    } else if (btn.dataset.deathAction === 'town') {
      callbacks.onReturnToTown?.();
    }
  });

  // ---- Minimap & [Tab] Overlay Map Rendering ----
  function drawMapCanvas(ctx, w, h, snap, isOverlay) {
    ctx.clearRect(0, 0, w, h);

    const bgImg = snap.minimapImage || (mapImgLoaded ? mapImg : null);
    if (bgImg) {
      ctx.save();
      ctx.globalAlpha = isOverlay ? 0.68 : 0.84;
      ctx.drawImage(bgImg, 0, 0, w, h);
      ctx.restore();
    } else {
      ctx.fillStyle = isOverlay ? 'rgba(10,14,22,0.55)' : '#0c1018';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle dark tint for marker contrast
    ctx.fillStyle = isOverlay ? 'rgba(6, 9, 14, 0.34)' : 'rgba(6, 9, 14, 0.38)';
    ctx.fillRect(0, 0, w, h);

    const mapW = snap.mapWidth || snap.worldSize || 3840;
    const mapD = snap.mapDepth || snap.worldSize || 3840;
    const toX = (wx) => Math.max(4, Math.min(w - 4, (wx / mapW) * w));
    const toY = (wz) => Math.max(4, Math.min(h - 4, (wz / mapD) * h));

    // Shrines (purple diamonds)
    const shrines = snap.minimapShrines || snap.shrines || [];
    for (let i = 0; i < shrines.length; i++) {
      const s = shrines[i];
      if (s.completed) continue;
      const x = toX(s.x);
      const y = toY(s.z ?? s.y);
      const r = isOverlay ? 7 : 4.5;
      ctx.fillStyle = s.active ? '#ff7aff' : '#bf5cff';
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
      ctx.fill();
    }

    // Notable Loot on minimap (Rare / Unique / Currency / Waystone / Gem)
    const lootList = snap.loot || [];
    for (let i = 0; i < lootList.length; i++) {
      const l = lootList[i];
      if (!l || l.rarity === 'normal' || l.rarity === 'magic' || l.kind === 'gold') continue;
      const x = toX(l.x);
      const y = toY(l.z ?? l.y);
      const s = isOverlay ? 4 : 2.5;
      ctx.fillStyle = l.rarity === 'mythic' ? '#ff3b3b'
        : l.rarity === 'unique' ? '#ff9642'
        : l.rarity === 'rare' ? '#ffe668'
        : l.rarity === 'waystone' ? '#f5dfb2'
        : '#6ef2e2';
      ctx.fillRect(x - s, y - s, s * 2, s * 2);
    }

    // Monsters
    const monsters = snap.minimapMonsters || snap.monsters || [];
    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      if (m.dead || (m.hp != null && m.hp <= 0)) continue;
      const x = toX(m.x);
      const y = toY(m.z ?? m.y);
      const r = m.rarity || 'normal';
      if (r === 'boss' || r === 'unique') {
        const rad = isOverlay ? 7.5 : 4.8;
        ctx.fillStyle = '#ff7d30';
        ctx.strokeStyle = '#fff0b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (r === 'rare') {
        const rad = isOverlay ? 5.5 : 3.6;
        ctx.fillStyle = '#ffe966';
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (r === 'magic') {
        ctx.fillStyle = '#7b9aff';
        ctx.beginPath();
        ctx.arc(x, y, isOverlay ? 3.5 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(235, 72, 78, 0.85)';
        ctx.beginPath();
        ctx.arc(x, y, isOverlay ? 2.6 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Player Arrow (facing: atan2(dz, dx), 0 = +X right, PI/2 = +Z down; arrow tip points -Y at rot=0)
    if (snap.player) {
      const px = toX(snap.player.x ?? 1920);
      const py = toY(snap.player.z ?? snap.player.y ?? 1920);
      const rot = (snap.player.facing ?? 0) + Math.PI / 2;
      const sz = isOverlay ? 9 : 6;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = '#6cf4aa';
      ctx.strokeStyle = '#081810';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.lineTo(sz * 0.72, sz * 0.8);
      ctx.lineTo(0, sz * 0.35);
      ctx.lineTo(-sz * 0.72, sz * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  const DNF_BAR_COLORS = [
    'linear-gradient(180deg, #ff6b6b 0%, #dc2626 52%, #7f1d1d 100%)', // ×1 红 (最后一条)
    'linear-gradient(180deg, #fb923c 0%, #ea580c 52%, #7c2d12 100%)', // 橙
    'linear-gradient(180deg, #fde047 0%, #ca8a04 52%, #713f12 100%)', // 黄
    'linear-gradient(180deg, #4ade80 0%, #16a34a 52%, #14532d 100%)', // 绿
    'linear-gradient(180deg, #22d3ee 0%, #0891b2 52%, #164e63 100%)', // 青
    'linear-gradient(180deg, #60a5fa 0%, #2563eb 52%, #1e3a8a 100%)', // 蓝
    'linear-gradient(180deg, #c084fc 0%, #9333ea 52%, #4c1d95 100%)', // 紫
  ];

  function updateDnfHpBar(fillEl, trackEl, countEl, hp, maxHp, totalBars) {
    const safeMax = Math.max(1, maxHp);
    const safeHp = Math.max(0, Math.min(safeMax, hp));
    if (totalBars <= 1) {
      const pct = (safeHp / safeMax) * 100;
      fillEl.style.width = `${pct.toFixed(1)}%`;
      fillEl.style.background = DNF_BAR_COLORS[0];
      if (trackEl) trackEl.style.background = '#080507';
      if (countEl) countEl.classList.add('poe-hidden');
      return;
    }
    const perBar = safeMax / totalBars;
    const curBar = safeHp <= 0 ? 0 : Math.min(totalBars, Math.max(1, Math.ceil(safeHp / perBar)));
    const barRem = safeHp - Math.max(0, curBar - 1) * perBar;
    const pct = safeHp <= 0 ? 0 : Math.max(0, Math.min(100, (barRem / perBar) * 100));
    const curColor = DNF_BAR_COLORS[(Math.max(1, curBar) - 1) % DNF_BAR_COLORS.length];
    const nextColor = curBar > 1 ? DNF_BAR_COLORS[(curBar - 2) % DNF_BAR_COLORS.length] : '#080507';

    fillEl.style.width = `${pct.toFixed(1)}%`;
    fillEl.style.background = curColor;
    if (trackEl) trackEl.style.background = nextColor;
    if (countEl) {
      countEl.textContent = `×${curBar}`;
      countEl.classList.remove('poe-hidden');
    }
  }

  // ---- Per-Frame Update ----
  let mapFrameCounter = 0;
  let lastBuffKey = '';
  let lastEnemyModKey = '';
  let lastBossModKey = '';
  const lastSkillIconIds = SKILL_HOTKEYS.map(() => undefined);

  function update(snap, dt = 0.016) {
    lastSnapshot = snap;
    stepDamageNumbers(dt);

    if (!snap || !snap.player) return;

    const p = snap.player;
    const stats = snap.stats || {};

    const hp = Math.max(0, Math.round(p.hp ?? 0));
    const maxHp = Math.max(1, Math.round(p.maxHp ?? stats.maxLife ?? 100));
    const mp = Math.max(0, Math.round(p.mp ?? 0));
    const maxMp = Math.max(1, Math.round(p.maxMp ?? stats.maxMana ?? 100));
    const bloodMagic = Boolean(stats.bloodMagic || stats.keystones?.bm || stats.keystones?.ks_bm);
    updateLife(hp, maxHp, dt);
    updateMana(mp, maxMp, dt, bloodMagic);
    flaskSlots[0](snap.flasks?.[0], maxHp, false);
    flaskSlots[1](snap.flasks?.[1], maxMp, bloodMagic);
    const es = Math.max(0, Math.round(p.es ?? 0));
    const maxEs = Math.max(0, Math.round(p.maxEs ?? stats.maxEs ?? 0));
    if (es !== lastEs || maxEs !== lastMaxEs) {
      if (lastEs > es && maxEs === lastMaxEs && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        refs.esFill.animate([{strokeWidth:6,stroke:'#fff'},{strokeWidth:2.5}],{duration:250});
      }
      refs.esFill.style.strokeDasharray = (maxEs ? 100 * Math.min(es / maxEs, 1) : 0) + ' 100';
      refs.esValue.textContent = es + ' / ' + maxEs;
      refs.esText.classList.toggle('poe-hidden', !maxEs);
      lastEs = es;
      lastMaxEs = maxEs;
    }

    // Dodge Roll Indicator
    const rollCd = Math.max(0, p.rollCooldown ?? 0);
    if (rollCd > 0.05) {
      refs.dodgeCd.style.background = cooldownSweep(rollCd, p.rollCooldownTotal);
      refs.dodgeCd.textContent = rollCd.toFixed(1);
      refs.dodgeCd.classList.remove('poe-hidden');
      refs.dodgeSlot.classList.remove('ready');
    } else {
      refs.dodgeCd.classList.add('poe-hidden');
      refs.dodgeSlot.classList.add('ready');
    }

    // The loadout retains all bindings, only the four primary slots are shown.
    const skillSlots = snap.skillSlots || [];
    for (let i = 0; i < SKILL_HOTKEYS.length; i++) {
      const slot = skillSlots[i];
      const slotEl = refs[`skillSlot${i}`];
      const iconEl = refs[`skillIcon${i}`];
      const manaEl = refs[`skillMana${i}`];
      const cdEl = refs[`skillCd${i}`];

      if (!slot || !slot.skill) {
        if (lastSkillIconIds[i] !== null) {
          iconEl.removeAttribute('style');
          iconEl.textContent = '';
          slotEl.setAttribute('aria-label', SKILL_HOTKEYS[i] + ' 空技能栏');
          slotEl.title = '按 G 配置技能';
          lastSkillIconIds[i] = null;
        }
        manaEl.textContent = '';
        cdEl.classList.add('poe-hidden');
        slotEl.classList.remove('oom');
        continue;
      }

      const sk = slot.skill;
      if (lastSkillIconIds[i] !== sk.id) {
        lastSkillIconIds[i] = sk.id;
        slotEl.removeAttribute('title');
        slotEl.setAttribute('aria-label', SKILL_HOTKEYS[i] + ' ' + sk.name);
        applyIconStyle(iconEl, 'spells', sk.iconIndex ?? i, 48, sk.color, sk.name?.slice(0, 2));
      }

      const cost = Math.round(bloodMagic ? (slot.computed?.lifeCost ?? sk.manaCost ?? 0) : (slot.computed?.manaCost ?? sk.manaCost ?? 0));
      manaEl.textContent = cost > 0 ? String(cost) : '';
      manaEl.style.color = bloodMagic ? '#ff7c7c' : '#7cc0ff';

      const canAfford = bloodMagic ? hp > cost : mp >= cost;
      slotEl.classList.toggle('oom', !canAfford);

      const rem = Math.max(0, slot.cooldownRemaining ?? 0);
      const total = Math.max(0.05, slot.cooldownTotal ?? slot.computed?.cooldown ?? sk.cooldown ?? 1);
      if (rem > 0.04) {
        cdEl.style.background = cooldownSweep(rem, total);
        cdEl.textContent = rem >= 1 ? Math.ceil(rem) : rem.toFixed(1);
        cdEl.classList.remove('poe-hidden');
      } else {
        cdEl.classList.add('poe-hidden');
      }

    }

    // Unspent Passive Points Badge
    const unspent = p.passivePoints ?? p.unspentPassives ?? 0;
    if (unspent > 0) {
      refs.passiveBadge.textContent = `+${unspent}`;
      refs.passiveBadge.classList.remove('poe-hidden');
    } else {
      refs.passiveBadge.classList.add('poe-hidden');
    }

    // Mute button state
    const muted = Boolean(snap.muted);
    if (refs.muteBtn.dataset.muted !== String(muted)) {
      refs.muteBtn.dataset.muted = String(muted);
      refs.muteBtn.dataset.tip = muted ? '开启音效' : '静音';
      refs.muteBtn.setAttribute('aria-label',refs.muteBtn.dataset.tip);
    }

    const xpPct = Math.max(0, Math.min(100, (p.xp ?? 0) / Math.max(1,p.xpToNext ?? 100) * 100));
    refs.xpBarFill.style.width = xpPct.toFixed(1) + '%';
    refs.xpLabel.textContent = '经验 ' + Math.floor(xpPct) + '%';
    refs.className.textContent = p.className || '流放者';
    refs.level.textContent = 'Lv. ' + (p.level ?? 1);
    refs.gold.textContent = Math.floor(p.gold ?? 0).toLocaleString('zh-CN');

    const z = snap.zone;
    if (z) {
      refs.zoneTier.textContent = 'T' + (z.tier ?? 1);
      refs.zoneTitle.textContent = z.name || '裂星外苑';
      const left = z.cleared ? '已肃清' : `稀有 ${z.raresRemaining ?? 0} · 首领 ${z.bossesRemaining ?? (z.bossDefeated ? 0 : 1)}`;
      refs.zoneMeta.textContent = `怪物等级 ${z.monsterLevel ?? 1} · ${left}`;
      refs.portalBtn.classList.toggle('cleared', Boolean(z.cleared));
      refs.portalLabel.textContent = z.cleared ? '下一张地图' : '传送门';
    }

    // Grand Boss Bar
    const boss = snap.boss;
    if (boss && (boss.hp > 0)) {
      refs.bossBar.classList.remove('poe-hidden');
      refs.bossName.textContent = boss.name || '异界首领';
      refs.bossTag.textContent = boss.staggered ? '⚡ 重度晕眩 (+50% 易伤!)' : (boss.subtitle || '传奇首领 · BOSS');
      updateDnfHpBar(refs.bossHpFill, refs.bossHpTrack, refs.bossBarCount, boss.hp, boss.maxHp, 50);
      refs.bossHpLabel.textContent = `${Math.ceil(boss.hp)} / ${Math.ceil(boss.maxHp)}`;
      const sPct = Math.max(0, Math.min(100, ((boss.stagger ?? 0) / Math.max(1, boss.maxStagger ?? 100)) * 100));
      refs.bossStaggerFill.style.width = `${sPct.toFixed(1)}%`;
      refs.bossStaggerFill.classList.toggle('stunned', Boolean(boss.staggered));
      refs.bossStaggerLabel.textContent = boss.staggered ? '重度晕眩中!' : `重度晕眩 ${Math.round(sPct)}%`;

      const bModKey = (boss.mods || []).map(m => m.id || m.name || m).join(',');
      if (bModKey !== lastBossModKey) {
        lastBossModKey = bModKey;
        refs.bossMods.innerHTML = renderModPills(boss.mods);
      }
    } else {
      refs.bossBar.classList.add('poe-hidden');
    }

    // Hovered / Targeted Enemy Nameplate (skip if same as active boss bar)
    const target = snap.targetEnemy;
    if (target && target.hp > 0 && (!boss || target.id !== boss.id)) {
      refs.enemyPlate.classList.remove('poe-hidden');
      const color = RARITY_BORDER_COLOR[target.rarity] || '#c8c8c8';
      refs.enemyPlate.style.setProperty('--plate-color', color);
      refs.enemyName.textContent = target.name || '怪物';
      refs.enemyHpText.textContent = `${Math.ceil(target.hp)} / ${Math.ceil(target.maxHp)}`;
      const eliteBars = target.rarity === 'rare' || target.rarity === 'unique' ? 20 : target.rarity === 'magic' ? 10 : 1;
      updateDnfHpBar(refs.enemyHpFill, refs.enemyHpTrack, refs.enemyBarCount, target.hp, target.maxHp, eliteBars);
      const esPct = Math.max(0, Math.min(100, ((target.stagger ?? 0) / Math.max(1, target.maxStagger ?? 100)) * 100));
      refs.enemyStaggerFill.style.width = `${esPct.toFixed(1)}%`;
      refs.enemyStaggerFill.classList.toggle('stunned', Boolean(target.staggered));

      const modKey = (target.mods || []).map(m => m.id || m.name || m).join(',');
      if (modKey !== lastEnemyModKey) {
        lastEnemyModKey = modKey;
        refs.enemyMods.innerHTML = renderModPills(target.mods);
      }
    } else {
      refs.enemyPlate.classList.add('poe-hidden');
    }

    // Active Buffs (Top-Left)
    const buffs = snap.buffs || [];
    const buffKey = buffs.map(b => `${b.id || b.name}:${Math.ceil(b.remaining ?? b.duration ?? 0)}`).join('|');
    if (buffKey !== lastBuffKey) {
      lastBuffKey = buffKey;
      refs.buffBar.innerHTML = buffs.map(b => {
        const rem = b.remaining ?? b.duration;
        const tStr = rem != null && rem > 0 ? `${Math.ceil(rem)}s` : '';
        const col = b.color || '#f2d59b';
        return `
          <div class="poe-buff-chip" style="--buff-color:${escapeHtml(col)}">
            <span class="poe-buff-name">${escapeHtml(b.name || b.id)}</span>
            ${tStr ? `<span class="poe-buff-timer">${tStr}</span>` : ''}
          </div>
        `;
      }).join('');
    }

    // Pooled Ground Loot Labels
    updateLootLabels(snap.loot || []);

    // Death Overlay
    deathOverlay.classList.toggle('poe-hidden', !p.dead);

    // FPS Counter (top-right corner, 500ms window)
    fpsFrames++;
    const nowMs = performance.now();
    const fpsElapsed = nowMs - fpsLastTime;
    if (fpsElapsed >= 500 && refs.fpsBadge) {
      const fps = Math.round((fpsFrames * 1000) / fpsElapsed);
      const fpsText = `${fps} FPS`;
      if (fpsText !== lastFpsText) {
        lastFpsText = fpsText;
        refs.fpsBadge.textContent = fpsText;
        refs.fpsBadge.classList.toggle('low', fps < 30);
        refs.fpsBadge.classList.toggle('mid', fps >= 30 && fps < 50);
      }
      fpsFrames = 0;
      fpsLastTime = nowMs;
    }

    // Minimap & Overlay Map (throttled every 3 frames for ultra-smooth 60fps)
    mapFrameCounter++;
    if (mapFrameCounter % 3 === 0) {
      drawMapCanvas(miniCtx, refs.minimapCanvas.width, refs.minimapCanvas.height, snap, false);
      if (overlayOpen) {
        drawMapCanvas(overlayCtx, overlayCanvas.width, overlayCanvas.height, snap, true);
      }
    }
  }

  function renderModPills(mods) {
    if (!Array.isArray(mods) || !mods.length) return '';
    return mods.map(m => {
      const name = typeof m === 'string' ? m : (m.name || m.label || m.id);
      const col = (typeof m === 'object' && m.color) || MOD_COLOR_FALLBACK[m?.id] || '#ffe39e';
      return `<span class="poe-mod-pill" style="--mod-color:${escapeHtml(col)}">${escapeHtml(name)}</span>`;
    }).join('');
  }

  function updateLootLabels(lootList) {
    let used = 0;

    // Batch all label content changes before measuring new text.
    for (let i = 0; i < lootList.length && used < LOOT_POOL_SIZE; i++) {
      const l = lootList[i];
      if (!l || l.onScreen === false) continue;
      if (!Number.isFinite(l.screenX) || !Number.isFinite(l.screenY)) continue;
      if (l.screenX < -80 || l.screenX > window.innerWidth + 80 || l.screenY < -40 || l.screenY > window.innerHeight + 40) continue;

      const slot = lootPool[used++];
      slot.lootId = l.id;
      slot.data = l;

      const rarityCls = l.kind === 'gold' ? 'rarity-gold'
        : l.kind === 'currency' ? 'rarity-currency'
        : (l.kind === 'gem' || l.kind === 'skill_gem' || l.kind === 'support_gem') ? 'rarity-gem'
        : l.kind === 'waystone' ? 'rarity-waystone'
        : `rarity-${l.rarity || 'normal'}`;

      const wantClass = `poe-loot-label ${rarityCls}`;
      if (slot.el.className !== wantClass) slot.el.className = wantClass;
      const txt = l.label || l.name || '战利品';
      const iconIdx = l.kind === 'item' && l.item ? gearInfo(l.item).iconIndex : null;
      const renderKey = `${txt}|${iconIdx ?? ''}`;
      if (slot.renderKey !== renderKey) {
        slot.renderKey = renderKey;
        slot.halfWidth = 0;
        if (iconIdx != null) {
          slot.el.innerHTML = '<span class="poe-loot-icon"></span><span class="poe-loot-txt"></span>';
          applyIconStyle(slot.el.querySelector('.poe-loot-icon'), 'equip', iconIdx, 24);
          slot.el.querySelector('.poe-loot-txt').textContent = txt;
        } else {
          slot.el.textContent = txt;
        }
      }
    }

    for (let i = 0; i < used; i++) {
      const slot = lootPool[i];
      if (!slot.halfWidth) slot.halfWidth = Math.ceil(slot.el.offsetWidth / 2);
    }

    // Find the nearest free row on either side of the projected item.
    const bottom = window.innerHeight - 26;
    for (let i = 0; i < used; i++) {
      const slot = lootPool[i];
      const edge = slot.halfWidth + 3;
      slot.x = Math.max(edge, Math.min(window.innerWidth - edge, Math.round(slot.data.screenX)));
      const origin = Math.max(3, Math.min(bottom, Math.round(slot.data.screenY) + 10));
      let up = origin, down = origin;
      for (let n = 0; n <= i; n++) {
        const prevUp = up, prevDown = down;
        for (let j = 0; j < i; j++) {
          const other = lootPool[j];
          if (Math.abs(slot.x - other.x) >= edge + other.halfWidth) continue;
          if (Math.abs(up - other.y) < 25) up = other.y - 25;
          if (Math.abs(down - other.y) < 25) down = other.y + 25;
        }
        if (up === prevUp && down === prevDown) break;
      }
      slot.y = up >= 3 && (down > bottom || origin - up <= down - origin) ? up : down;
      slot.el.style.transform = `translate3d(${slot.x}px, ${slot.y}px, 0) translateX(-50%)`;
    }

    for (let i = used; i < LOOT_POOL_SIZE; i++) {
      const slot = lootPool[i];
      if (slot.lootId !== null) {
        slot.lootId = null;
        slot.data = null;
        slot.el.classList.add('poe-hidden');
      }
    }
  }

  function toggleOverlayMap(force) {
    overlayOpen = typeof force === 'boolean' ? force : !overlayOpen;
    overlayMapEl.classList.toggle('poe-hidden', !overlayOpen);
    if (overlayOpen && lastSnapshot) {
      drawMapCanvas(overlayCtx, overlayCanvas.width, overlayCanvas.height, lastSnapshot, true);
    }
    return overlayOpen;
  }

  function setActivePanelButton(panelName) {
    hudEl.querySelectorAll('[data-panel-btn]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.panelBtn === panelName);
    });
  }

  return {
    show() {
      worldLayer.classList.remove('poe-hidden');
      hudEl.classList.remove('poe-hidden');
    },
    hide() {
      worldLayer.classList.add('poe-hidden');
      hudEl.classList.add('poe-hidden');
      overlayMapEl.classList.add('poe-hidden');
      deathOverlay.classList.add('poe-hidden');
      overlayOpen = false;
    },
    setPanelToggleHandler(fn) {
      panelToggleHandler = fn;
    },
    setActivePanelButton,
    toggleOverlayMap,
    isOverlayMapOpen: () => overlayOpen,
    update,
    spawnDamageNumber,
    pushToast,
    pushLootLog,
    destroy() {
      worldLayer.remove();
      hudEl.remove();
      overlayMapEl.remove();
      toastStack.remove();
      deathOverlay.remove();
    },
  };
}
