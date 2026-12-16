// ============================================================================
// poe2/ui/titleScreen.js — Path of Exile 2 Atmospheric Title & Class Select
// ============================================================================

import { escapeHtml } from './tooltips.js';

const DEFAULT_CLASSES = [
  {
    id: 'vesk',
    name: '泰坦战士',
    title: 'Titan Warrior · 裂地重甲',
    portrait: './art/start/vesk.webp',
    accentColor: '#e06646',
    desc: '高生命、重甲与压倒性的重度晕眩累积。以裂地重击与旋风斩碾碎成群魔物。',
    baseStats: { str: 32, dex: 14, int: 12 },
    startingSkillNames: ['裂地重击', '旋风斩', '跳跃震击', '战争怒吼'],
  },
  {
    id: 'sola',
    name: '星穹元素使',
    title: 'Storm Sorceress · 三系奥术',
    portrait: './art/start/sola.webp',
    accentColor: '#58b8ff',
    desc: '高能量护盾与毁灭性的冰火雷法术。流星火雨与连锁闪电瞬间清屏。',
    baseStats: { str: 12, dex: 16, int: 34 },
    startingSkillNames: ['炽焰火球', '冰霜新星', '连锁闪电', '流星火雨'],
  },
  {
    id: 'kiri',
    name: '霜翎射手',
    title: '凛羽 · 雪境巡弋者',
    portrait: './art/start/frostplume.webp',
    accentColor: '#77e6ff',
    desc: '边走边射，以霜弧减速敌人，再用扇形冰棱贯穿敌群。',
    baseStats: { str: 14, dex: 34, int: 14 },
    startingSkillNames: ['霜弧连射', '冰棱齐射', '寒冰陷阱箭', '霜羽箭雨'],
  },
  {
    id: 'nix',
    name: '暗影唤灵师',
    title: 'Blood Witch · 混沌唤灵',
    portrait: './art/start/nix.webp',
    accentColor: '#c76df2',
    desc: '操纵混沌持续伤害、瘟疫传染与星灵傀儡军团，在暗影中收割灵魂。',
    baseStats: { str: 12, dex: 16, int: 32 },
    startingSkillNames: ['灵魂撕裂', '混沌瘟疫', '召唤星灵傀儡', '暗影收割'],
  },
];

function resolvePortrait(cls) {
  if (cls.portrait) {
    // Normalize ../art/start/vesk.webp -> ./art/start/vesk.webp relative to index.html
    return cls.portrait.replace(/^\.\.\//, './');
  }
  const pid = cls.pilotId || cls.id || 'vesk';
  return `./art/start/${pid}.webp`;
}

export function createTitleScreen(rootEl, { onStartGame }) {
  const el = document.createElement('div');
  el.className = 'poe-title-screen';

  let selectedClassId = 'vesk';
  let hasSave = false;
  let saveSummary = '';
  let classesList = DEFAULT_CLASSES;
  let skillLookup = {};

  function getSkillPreviewNames(cls) {
    if (Array.isArray(cls.startingSkillNames) && cls.startingSkillNames.length) {
      return cls.startingSkillNames;
    }
    const ids = cls.startingActiveSkills || cls.startingSkills || [];
    return ids.map(id => skillLookup[id]?.name || id);
  }

  function render() {
    const cardsHtml = classesList.map(cls => {
      const id = cls.id;
      const selected = id === selectedClassId ? 'selected' : '';
      const accent = cls.accentColor || '#c8a25a';
      const stats = cls.baseStats || { str: 20, dex: 20, int: 20 };
      const skills = getSkillPreviewNames(cls);
      const portrait = resolvePortrait(cls);

      return `
        <div class="poe-class-card ${selected}" data-class-id="${escapeHtml(id)}" style="--card-accent:${escapeHtml(accent)}">
          <div class="poe-class-portrait-wrap">
            <img class="poe-class-portrait" src="${escapeHtml(portrait)}" alt="${escapeHtml(cls.name)}" loading="eager">
            <div class="poe-class-portrait-fade"></div>
            <div class="poe-class-badge">${escapeHtml(cls.archetype || cls.role || id.toUpperCase())}</div>
            <div class="poe-class-name-overlay">
              <h3 class="poe-class-name">${escapeHtml(cls.name)}</h3>
              <div class="poe-class-title">${escapeHtml(cls.title || '')}</div>
            </div>
          </div>
          <div class="poe-class-body">
            <p class="poe-class-desc">${escapeHtml(cls.desc || cls.description || '')}</p>
            <div class="poe-class-attrs">
              <div class="poe-attr-pill str">力 ${stats.str ?? 15}</div>
              <div class="poe-attr-pill dex">敏 ${stats.dex ?? 15}</div>
              <div class="poe-attr-pill int">智 ${stats.int ?? 15}</div>
            </div>
            <div class="poe-class-skills">
              ${skills.map(s => `<span class="poe-class-skill-tag">${escapeHtml(s)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
    }).join('');

    const continueBtn = hasSave
      ? `<button type="button" class="poe-btn poe-continue-cta" data-action="continue">继续征程${saveSummary ? ` (${escapeHtml(saveSummary)})` : ''}</button>`
      : '';

    el.innerHTML = `
      <div class="poe-title-backdrop"></div>
      <div class="poe-title-vignette"></div>

      <header class="poe-title-header">
        <div class="poe-title-eyebrow">CRAZY GRIND · 3D 异界刷宝动作体验</div>
        <h1 class="poe-title-logo">疯狂刷刷刷</h1>
        <p class="poe-title-sub">选择你的流放者职业 · 构筑技能宝石与星轨天赋 · 征战无尽异界碑石</p>
        <div class="poe-title-divider"></div>
      </header>

      <section class="poe-class-grid" aria-label="选择流放者职业">
        ${cardsHtml}
      </section>

      <footer class="poe-title-actions">
        <div class="poe-title-btn-row">
          ${continueBtn}
          <button type="button" class="poe-btn poe-btn-crimson poe-start-cta" data-action="start">踏入异界</button>
        </div>
        <div class="poe-title-controls-hint">
          <kbd>W A S D</kbd> 移动 &nbsp;·&nbsp;
          <kbd>鼠标</kbd> 瞄准施法 &nbsp;·&nbsp;
          <kbd>Space</kbd> 无敌翻滚 &nbsp;·&nbsp;
          <kbd>LMB/RMB/Q/E/R/T</kbd> 技能 &nbsp;·&nbsp;
          <kbd>1</kbd><kbd>2</kbd> 药剂 &nbsp;·&nbsp;
          <kbd>I</kbd> 背包制作 &nbsp;·&nbsp;
          <kbd>G</kbd> 宝石 &nbsp;·&nbsp;
          <kbd>P</kbd> 天赋树 &nbsp;·&nbsp;
          <kbd>M</kbd> 异界地图
        </div>
      </footer>
    `;
  }

  el.addEventListener('click', (e) => {
    const card = e.target.closest('.poe-class-card');
    if (card) {
      const cid = card.dataset.classId;
      if (cid && cid !== selectedClassId) {
        selectedClassId = cid;
        el.querySelectorAll('.poe-class-card').forEach(c => {
          c.classList.toggle('selected', c.dataset.classId === selectedClassId);
        });
      }
      return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'start') {
      onStartGame?.(selectedClassId, false);
    } else if (action === 'continue') {
      onStartGame?.(selectedClassId, true);
    }
  });

  // Double-click class card to immediately start
  el.addEventListener('dblclick', (e) => {
    const card = e.target.closest('.poe-class-card');
    if (card) {
      selectedClassId = card.dataset.classId || selectedClassId;
      onStartGame?.(selectedClassId, false);
    }
  });

  render();
  rootEl.appendChild(el);

  return {
    configure({ classes, skillsById, hasSavedGame, savedSummary }) {
      if (Array.isArray(classes) && classes.length) {
        classesList = classes;
        if (!classesList.some(c => c.id === selectedClassId)) {
          selectedClassId = classesList[0].id;
        }
      }
      if (skillsById) skillLookup = skillsById;
      if (typeof hasSavedGame === 'boolean') hasSave = hasSavedGame;
      if (typeof savedSummary === 'string') saveSummary = savedSummary;
      render();
    },
    show() {
      el.classList.remove('poe-hidden');
    },
    hide() {
      el.classList.add('poe-hidden');
    },
    getSelectedClassId() {
      return selectedClassId;
    },
    destroy() {
      el.remove();
    },
  };
}
