// ============================================================================
// poe2/ui/tooltips.js — Authentic Path of Exile 2 Framed Tooltips & Comparison
// ============================================================================

import { gearInfo } from '../data/gear.js';

const SLOT_LABELS = {
  weapon: '武器',
  helmet: '头盔',
  body: '胸甲',
  gloves: '护手',
  belt: '腰带',
  boots: '战靴',
  amulet: '项链',
  ring: '戒指',
};

const RARITY_LABELS = {
  normal: '精良 · 绿',
  magic: '魔法 · 蓝',
  rare: '史诗 · 紫',
  unique: '传奇 · 橙',
  mythic: '神话 · 红',
  pink: '至臻 · 粉',
  currency: '通货',
  gem: '宝石',
  waystone: '异界碑石',
};

const RARITY_BADGE_META = {
  normal: { seal: '精', title: '精良', full: '精良' },
  magic: { seal: '魔', title: '魔法', full: '魔法' },
  rare: { seal: '史', title: '史诗', full: '史诗' },
  unique: { seal: '传', title: '传奇', full: '传奇' },
  mythic: { seal: '神', title: '神话', full: '神话' },
  pink: { seal: '臻', title: '至臻', full: '至臻' },
};

const STAT_LABELS = {
  maxLife: '最大生命',
  life: '最大生命',
  maxMana: '最大魔力',
  mana: '最大魔力',
  maxEs: '能量护盾',
  es: '能量护盾',
  armour: '护甲',
  evasion: '闪避值',
  damage: '物理/基础伤害',
  physDamage: '物理伤害',
  flatDamage: '附加伤害',
  incDamage: '伤害提高',
  spellDamage: '法术伤害',
  eleDamage: '元素伤害',
  attackSpeed: '攻击速度',
  castSpeed: '施法速度',
  critChance: '暴击率',
  critMulti: '暴击伤害',
  moveSpeed: '移动速度',
  fireRes: '火焰抗性',
  coldRes: '冰霜抗性',
  lightningRes: '闪电抗性',
  chaosRes: '混沌抗性',
  allRes: '全元素抗性',
  iir: '物品稀有度',
  str: '力量',
  dex: '敏捷',
  int: '智慧',
  lifeRegen: '生命回复',
  manaRegen: '魔力回复',
  lifeLeech: '生命偷取',
  manaLeech: '魔力偷取',
};

export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatModText(mod) {
  if (!mod) return '';
  if (typeof mod === 'string') return mod;
  if (mod.text) return mod.text;
  if (mod.label) return mod.label;
  if (mod.desc) return mod.desc;
  const label = STAT_LABELS[mod.stat] || mod.stat || '属性';
  const val = mod.value ?? mod.val ?? 0;
  const isPct = mod.isPercent || mod.percent || /Speed|Chance|Multi|Res|inc|iir|Leech|Damage$/i.test(mod.stat || '');
  const sign = val >= 0 ? '+' : '';
  return `${sign}${val}${isPct ? '%' : ''} ${label}`;
}

function extractItemNumericStats(item) {
  const totals = {};
  if (!item) return totals;
  const add = (k, v) => {
    if (typeof v === 'number' && Number.isFinite(v) && v !== 0) {
      totals[k] = (totals[k] || 0) + v;
    }
  };

  // Base weapon damage or defenses
  if (item.baseStats && typeof item.baseStats === 'object') {
    for (const [k, v] of Object.entries(item.baseStats)) add(k, v);
  }
  if (typeof item.minDamage === 'number' && typeof item.maxDamage === 'number') {
    add('damage', Math.round((item.minDamage + item.maxDamage) / 2));
  }
  if (typeof item.armour === 'number') add('armour', item.armour);
  if (typeof item.evasion === 'number') add('evasion', item.evasion);
  if (typeof item.es === 'number') add('maxEs', item.es);
  if (typeof item.energyShield === 'number') add('maxEs', item.energyShield);

  const collectMods = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const m of arr) {
      if (!m || typeof m !== 'object') continue;
      if (m.stat && typeof (m.value ?? m.val) === 'number') {
        add(m.stat, m.value ?? m.val);
      }
      if (m.stats && typeof m.stats === 'object') {
        for (const [k, v] of Object.entries(m.stats)) add(k, v);
      }
    }
  };
  collectMods(item.implicits || (item.implicit ? [item.implicit] : null));
  collectMods(item.mods || item.explicits || item.affixes);
  return totals;
}

function isSameItem(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.uid && b.uid) return a.uid === b.uid;
  return false;
}

function renderDeltaBlock(item, equippedItem) {
  if (!equippedItem || isSameItem(item, equippedItem)) return '';
  const next = extractItemNumericStats(item);
  const curr = extractItemNumericStats(equippedItem);
  const keys = new Set([...Object.keys(next), ...Object.keys(curr)]);
  const rows = [];
  for (const k of keys) {
    const diff = Math.round(((next[k] || 0) - (curr[k] || 0)) * 10) / 10;
    if (!diff) continue;
    const cls = diff > 0 ? 'poe-tt-delta-pos' : 'poe-tt-delta-neg';
    const sign = diff > 0 ? '+' : '';
    const isPct = /Speed|Chance|Multi|Res|inc|iir|Leech|Pct/i.test(k);
    const label = STAT_LABELS[k] || k;
    rows.push(`<div class="${cls}">${sign}${diff}${isPct ? '%' : ''} ${escapeHtml(label)}</div>`);
  }
  if (!rows.length) return '';
  return `<div class="poe-tt-sep"></div><div class="poe-tt-delta"><div style="color:#c8a25a;margin-bottom:2px;">对比当前装备变化：</div>${rows.slice(0, 7).join('')}</div>`;
}

function renderItemCardHtml(item, opts = {}) {
  const rarity = item.rarity || 'normal';
  const rMeta = RARITY_BADGE_META[rarity] || RARITY_BADGE_META.normal;
  const name = item.name || item.baseName || '未知物品';
  const slotLabel = SLOT_LABELS[item.slot] || item.type || '装备';
  const baseNameDiff = item.baseName && item.baseName !== name ? item.baseName : '';
  const { gridW, gridH, iconIndex } = gearInfo(item);
  const ilvl = item.ilvl ?? item.itemLevel ?? 1;
  const implicits = Array.isArray(item.implicits)
    ? item.implicits
    : (item.implicit ? [item.implicit] : []);
  const explicits = item.mods || item.explicits || item.affixes || [];

  const statLines = [];
  if (typeof item.minDamage === 'number' && typeof item.maxDamage === 'number') {
    statLines.push(`基础伤害：<strong>${Math.round(item.minDamage)} - ${Math.round(item.maxDamage)}</strong>`);
  } else if (item.baseStats?.damageMin != null && item.baseStats?.damageMax != null) {
    statLines.push(`基础伤害：<strong>${Math.round(item.baseStats.damageMin)} - ${Math.round(item.baseStats.damageMax)}</strong>`);
  }
  const arm = item.armour ?? item.baseStats?.armour;
  const eva = item.evasion ?? item.baseStats?.evasion;
  const es = item.es ?? item.energyShield ?? item.baseStats?.maxEs ?? item.baseStats?.es;
  if (arm > 0) statLines.push(`基础护甲：<strong>${Math.round(arm)}</strong>`);
  if (eva > 0) statLines.push(`基础闪避：<strong>${Math.round(eva)}</strong>`);
  if (es > 0) statLines.push(`基础护盾：<strong>${Math.round(es)}</strong>`);

  const impHtml = implicits.length
    ? implicits.map(m => `<div class="poe-tt-stat-line poe-tt-implicit">基底 · ${escapeHtml(formatModText(m))}</div>`).join('')
    : '';

  const expHtml = explicits.length
    ? explicits.map(m => {
        const tier = m && m.tier != null ? `<span class="poe-tt-tier">T${m.tier}</span>` : '';
        return `<div class="poe-tt-stat-line poe-tt-mod">${tier}<span>${escapeHtml(formatModText(m))}</span></div>`;
      }).join('')
    : '';

  const baseStatsHtml = (statLines.length || impHtml || expHtml)
    ? `<div class="poe-tt-stats-block">
         ${statLines.map(line => `<div class="poe-tt-stat-line poe-tt-base-line">${line}</div>`).join('')}
         ${impHtml}
         ${expHtml}
       </div>`
    : `<div class="poe-tt-stats-block"><div class="poe-tt-stat-line" style="color:#8b8579;">暂无附加词缀</div></div>`;

  const uniqueText = item.uniqueEffectDesc || item.uniqueEffect || item.specialDesc || item.passiveDesc;
  const flavorText = item.flavorText || item.flavor;
  const sealBarHtml = `
    <div class="poe-tt-seal-bar">
      <span class="poe-tt-seal-chip"><i>${escapeHtml(rMeta.seal)}</i> ${escapeHtml(rMeta.full)}${escapeHtml(slotLabel)}</span>
      ${baseNameDiff ? `<span class="poe-tt-base-tag">${escapeHtml(baseNameDiff)}</span>` : ''}
    </div>
  `;

  const specialHtml = (uniqueText || flavorText)
    ? `<div class="poe-tt-special-block">
         ${uniqueText ? `<div class="poe-tt-unique-effect">❖ ${escapeHtml(uniqueText)}</div>` : ''}
         ${flavorText ? `<div class="poe-tt-flavor">${escapeHtml(flavorText)}</div>` : ''}
       </div>`
    : '';

  const deltaHtml = opts.equippedItem ? renderDeltaBlock(item, opts.equippedItem) : '';
  const hintHtml = opts.hint ? `<div class="poe-tt-hint-bar">${escapeHtml(opts.hint)}</div>` : '';
  const compareTag = opts.isEquippedCompare ? '<div class="poe-tt-equipped-tag">当前已穿戴</div>' : '';

  return `
    <div class="poe-tooltip poe-tt-item-card rarity-${escapeHtml(rarity)}">
      <div class="poe-tt-item-hero">
        <div class="poe-tt-icon-frame">
          <span class="poe-icon" data-tt-icon="${iconIndex}" data-tt-name="${escapeHtml(name)}"></span>
        </div>
        <div class="poe-tt-hero-info">
          ${compareTag}
          <div class="poe-tt-name">${escapeHtml(name)}</div>
          <div class="poe-tt-hero-sub">
            <span class="poe-tt-ilvl">装备等阶 ${ilvl} · ${gridW}×${gridH} 格</span>
            <span class="poe-tt-seal-badge"><i>${escapeHtml(rMeta.seal)}</i>${escapeHtml(rMeta.title)}${escapeHtml(slotLabel)}</span>
          </div>
        </div>
      </div>
      ${baseStatsHtml}
      ${sealBarHtml}
      ${specialHtml}
      ${deltaHtml ? `<div class="poe-tt-extra-block">${deltaHtml}</div>` : ''}
      ${hintHtml}
    </div>
  `;
}

export function createTooltipController(rootEl, { applyIconStyle = null } = {}) {
  const layer = document.createElement('div');
  layer.className = 'poe-tooltip-layer poe-hidden';
  rootEl.appendChild(layer);

  let visible = false;

  function positionAt(x, y) {
    const pad = 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = layer.getBoundingClientRect();
    let left = x + 18;
    let top = y - 12;

    if (left + rect.width + pad > vw) {
      left = Math.max(pad, x - rect.width - 18);
    }
    if (top + rect.height + pad > vh) {
      top = Math.max(pad, vh - rect.height - pad);
    }
    if (top < pad) top = pad;
    layer.style.left = `${Math.round(left)}px`;
    layer.style.top = `${Math.round(top)}px`;
  }

  function showHtml(html, x, y) {
    layer.innerHTML = html;
    if (applyIconStyle) {
      layer.querySelectorAll('[data-tt-icon]').forEach((el) => {
        const idx = Number(el.dataset.ttIcon || 0);
        const label = (el.dataset.ttName || '?').slice(0, 1);
        applyIconStyle(el, 'equip', idx, 44, null, label);
      });
    }
    layer.classList.remove('poe-hidden');
    visible = true;
    positionAt(x, y);
  }

  function move(x, y) {
    if (!visible) return;
    positionAt(x, y);
  }

  function hide() {
    if (!visible) return;
    layer.classList.add('poe-hidden');
    visible = false;
  }

  function showItem(item, { x = 0, y = 0, equippedItem = null, hint = '' } = {}) {
    if (!item) return hide();
    let html = renderItemCardHtml(item, { equippedItem, hint });
    if (equippedItem && !isSameItem(item, equippedItem)) {
      html += renderItemCardHtml(equippedItem, { isEquippedCompare: true });
    }
    showHtml(html, x, y);
  }

  function showSkill(skill, computed, supports = [], { x = 0, y = 0, hint = '' } = {}) {
    if (!skill) return hide();
    const tags = Array.isArray(skill.tags) ? skill.tags.join(' · ') : '';
    const minD = Math.round(computed?.minDmg ?? skill.baseDamageMin ?? 0);
    const maxD = Math.round(computed?.maxDmg ?? skill.baseDamageMax ?? 0);
    const dps = Math.round(computed?.dpsEstimate ?? computed?.dps ?? 0);
    const mana = Math.round(computed?.manaCost ?? skill.manaCost ?? 0);
    const cd = Number(computed?.cooldown ?? skill.cooldown ?? 0);
    const proj = computed?.projectileCount ?? skill.projectileCount ?? 0;
    const chain = computed?.chain ?? skill.chain ?? 0;
    const radius = computed?.radius ?? skill.radius ?? 0;
    const stun = Math.round((computed?.stunPower ?? skill.stunPower ?? 1) * 100);

    const lines = [
      `伤害: <strong>${minD} – ${maxD}</strong>${dps ? ` &nbsp;|&nbsp; 预估DPS: <strong style="color:#ffd874">${dps}</strong>` : ''}`,
      `魔力消耗: <strong style="color:#7cc0ff">${mana}</strong> &nbsp;|&nbsp; 冷却: <strong>${cd > 0 ? cd.toFixed(2) + 's' : '无'}</strong>`,
    ];
    const extras = [];
    if (proj > 0) extras.push(`投射物: <strong>${proj}</strong>`);
    if (chain > 0) extras.push(`连锁: <strong>${chain}</strong>`);
    if (computed?.fork || skill.fork) extras.push(`<strong>分裂</strong>`);
    if (radius > 0) extras.push(`范围: <strong>${Math.round(radius)}</strong>`);
    extras.push(`晕眩累积: <strong>${stun}%</strong>`);

    const supHtml = supports.length
      ? `<div class="poe-tt-sep"></div><div style="color:#63efe0;font-size:11px;">已连接辅助宝石：${supports.map(s => escapeHtml(s.name || s)).join(' / ')}</div>`
      : '';

    const html = `
      <div class="poe-tooltip rarity-gem">
        <div class="poe-tt-header">
          <div class="poe-tt-name">${escapeHtml(skill.name)}</div>
          <div class="poe-tt-type">主动技能宝石${tags ? ' · ' + escapeHtml(tags) : ''}</div>
        </div>
        <div class="poe-tt-body">
          <div class="poe-tt-props">${lines.join('<br>')}</div>
          <div class="poe-tt-props">${extras.join(' &nbsp;|&nbsp; ')}</div>
          ${skill.desc ? `<div class="poe-tt-sep"></div><div style="color:#d6cebe">${escapeHtml(skill.desc)}</div>` : ''}
          ${supHtml}
          ${hint ? `<div class="poe-tt-sep"></div><div class="poe-tt-hint">${escapeHtml(hint)}</div>` : ''}
        </div>
      </div>
    `;
    showHtml(html, x, y);
  }

  function showSupport(support, { x = 0, y = 0, hint = '' } = {}) {
    if (!support) return hide();
    const html = `
      <div class="poe-tooltip rarity-gem">
        <div class="poe-tt-header">
          <div class="poe-tt-name">${escapeHtml(support.name)}</div>
          <div class="poe-tt-type">辅助宝石 · Support Gem</div>
        </div>
        <div class="poe-tt-body">
          <div style="color:#a7f4ec">${escapeHtml(support.desc || support.summary || '')}</div>
          ${hint ? `<div class="poe-tt-sep"></div><div class="poe-tt-hint">${escapeHtml(hint)}</div>` : ''}
        </div>
      </div>
    `;
    showHtml(html, x, y);
  }

  function showCurrency(orb, count, { x = 0, y = 0 } = {}) {
    if (!orb) return hide();
    const html = `
      <div class="poe-tooltip rarity-currency">
        <div class="poe-tt-header">
          <div class="poe-tt-name">${escapeHtml(orb.name)}</div>
          <div class="poe-tt-type">制作通货 · 拥有 ${count ?? 0}</div>
        </div>
        <div class="poe-tt-body">
          <div style="color:#e6d9be">${escapeHtml(orb.desc || '')}</div>
          <div class="poe-tt-sep"></div>
          <div class="poe-tt-hint">左键选中此通货，再点击任意装备即可制作（右键或 Esc 取消）</div>
        </div>
      </div>
    `;
    showHtml(html, x, y);
  }

  function showPassive(node, statusText, { x = 0, y = 0 } = {}) {
    if (!node) return hide();
    const nType = node.type || node.kind || 'minor';
    const kindMap = { keystone: '基石天赋 (Keystone)', notable: '核心天赋 (Notable)', minor: '星轨天赋', start: '流放者起点' };
    const mods = Array.isArray(node.desc) ? node.desc : (node.desc ? [node.desc] : []);
    const statMods = (!mods.length && node.stats)
      ? Object.entries(node.stats).map(([k, v]) => formatModText({ stat: k, value: v }))
      : [];
    const lines = [...mods, ...statMods];

    const html = `
      <div class="poe-tooltip rarity-${nType === 'keystone' ? 'unique' : 'passive'}">
        <div class="poe-tt-header">
          <div class="poe-tt-name">${escapeHtml(node.name)}</div>
          <div class="poe-tt-type">${escapeHtml(kindMap[nType] || '天赋节点')}</div>
        </div>
        <div class="poe-tt-body">
          ${lines.map(l => `<div class="poe-tt-mod">${escapeHtml(l)}</div>`).join('')}
          ${statusText ? `<div class="poe-tt-sep"></div><div class="poe-tt-hint">${escapeHtml(statusText)}</div>` : ''}
        </div>
      </div>
    `;
    showHtml(html, x, y);
  }

  function showWaystone(ws, { x = 0, y = 0 } = {}) {
    if (!ws) return hide();
    const rarity = ws.rarity || 'normal';
    const mods = ws.mods || [];
    const title = ws.name && /^T\d+/i.test(ws.name) ? ws.name : `T${ws.tier ?? 1} ${ws.name || ws.zoneName || '星穹异界碑石'}`;
    const pack = ws.packSizePct ?? ws.packSize ?? 0;
    const iir = ws.iirPct ?? ws.itemRarity ?? ws.iir ?? 0;
    const html = `
      <div class="poe-tooltip rarity-${escapeHtml(rarity === 'normal' ? 'waystone' : rarity)}">
        <div class="poe-tt-header">
          <div class="poe-tt-name">${escapeHtml(title)}</div>
          <div class="poe-tt-type">怪物等级 ${ws.monsterLevel ?? (1 + ((ws.tier ?? 1) - 1) * 5)} · 异界引路石</div>
        </div>
        <div class="poe-tt-body">
          <div class="poe-tt-props">
            怪群规模: <strong>+${pack}%</strong> &nbsp;|&nbsp;
            稀有度: <strong>+${iir}%</strong>
          </div>
          ${mods.length ? `<div class="poe-tt-sep"></div>${mods.map(m => `<div class="poe-tt-mod">${escapeHtml(typeof m === 'string' ? m : (m.text || m.name || ''))}</div>`).join('')}` : ''}
        </div>
      </div>
    `;
    showHtml(html, x, y);
  }

  function showSimple(title, lines = [], { x = 0, y = 0, rarity = 'normal', subtitle = '' } = {}) {
    const html = `
      <div class="poe-tooltip rarity-${escapeHtml(rarity)}">
        <div class="poe-tt-header">
          <div class="poe-tt-name">${escapeHtml(title)}</div>
          ${subtitle ? `<div class="poe-tt-type">${escapeHtml(subtitle)}</div>` : ''}
        </div>
        <div class="poe-tt-body">
          ${lines.map(l => `<div style="color:#d6cebe">${escapeHtml(l)}</div>`).join('')}
        </div>
      </div>
    `;
    showHtml(html, x, y);
  }

  return {
    showItem,
    showSkill,
    showSupport,
    showCurrency,
    showPassive,
    showWaystone,
    showSimple,
    move,
    hide,
    destroy() {
      layer.remove();
    },
  };
}
