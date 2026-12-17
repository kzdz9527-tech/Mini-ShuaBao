// ============================================================================
// poe2/ui/titleScreen.js — Last Epoch-Inspired Dark Cosmic Character Select,
//                          Galaxy World Select & Map Select Flow
// ============================================================================

import { escapeHtml } from './tooltips.js';
import { GAME_MAPS } from '../data/maps.js';
import { GalaxyScene, WORLD_PLANETS } from './galaxyScene.js';
import { createHeroPreview3d } from './heroPreview3d.js';

const DEFAULT_CLASSES = [
  {
    id: 'vesk',
    name: '泰坦战士',
    title: '大地碎裂者',
    role: '近战重击 · 高护甲 · 重度晕眩',
    portrait: './art/start/vesk.webp',
    accentColor: '#e06646',
    description: '身披重甲的近战霸主，擅长大范围裂地重击与旋风斩杀。极高的生命值与护甲配合重度晕眩蓄积，能正面瓦解异界首领的攻势。',
    baseStats: { str: 32, dex: 14, int: 12 },
    startingActiveSkills: ['sunder_slam', 'whirlwind', 'leap_slam', 'war_cry'],
  },
  {
    id: 'sola',
    name: '星穹元素使',
    title: '元素灾厄织者',
    role: '元素法术 · 能量护盾 · 爆发清屏',
    portrait: './art/start/sola.webp',
    accentColor: '#58b8ff',
    description: '驾驭炽焰、寒霜与星穹雷霆的奥术大师。依托高额能量护盾抵御伤害，以连锁闪电与陨星火雨席卷成群魔物。',
    baseStats: { str: 12, dex: 16, int: 34 },
    startingActiveSkills: ['fireball', 'frost_nova', 'arc_lightning', 'comet_fall'],
  },
  {
    id: 'kiri',
    name: '霜翎射手',
    title: '凛羽 · 雪境巡弋者',
    role: '冰霜减速 · 扇形齐射 · 移动射击',
    portrait: './art/start/frostplume.webp',
    accentColor: '#77e6ff',
    description: '凛羽用冰弓凝出两种箭羽。以霜弧连射减速敌群，侧步拉开距离，再用冰棱齐射贯穿整排目标。',
    baseStats: { str: 14, dex: 34, int: 14 },
    startingActiveSkills: ['lightning_arrow', 'barrage_volley', 'frost_shot', 'rain_of_arrows'],
  },
  {
    id: 'nix',
    name: '暗影唤灵师',
    title: '混沌灵魂收割者',
    role: '混沌持续伤害 · 召唤傀儡 · 灵魂吸取',
    portrait: './art/start/nix.webp',
    accentColor: '#c76df2',
    description: '操纵混沌持续伤害、瘟疫传染与星灵傀儡军团，在暗影与虚空裂隙中收割敌人的灵魂。',
    baseStats: { str: 12, dex: 16, int: 32 },
    startingActiveSkills: ['soulrend', 'contagion', 'raise_golem', 'dark_reap'],
  },
];

function resolvePortrait(cls) {
  if (cls.portrait) {
    return cls.portrait.replace(/^\.\.\//, './');
  }
  const pid = cls.pilotId || cls.id || 'vesk';
  return `./art/start/${pid}.webp`;
}

export function createTitleScreen(rootEl, { onStartGame, applyIconStyle, tooltip, onOpenSettings } = {}) {
  const el = document.createElement('div');
  el.className = 'poe-title-screen';

  const heroPreview = createHeroPreview3d();

  let selectedClassId = 'kiri';
  let selectedWorldId = WORLD_PLANETS[0]?.id || 'ice';
  let selectedMapId = GAME_MAPS[0]?.id || 'index';
  let selectedSkillIdx = 0;
  let step = 'class'; // 'class' | 'world' | 'map'
  let pendingResumeSave = false;
  let hasSave = false;
  let saveSummary = '';
  let showControlsPopover = false;
  let characterName = '';
  try {
    characterName = localStorage.getItem('poe2_char_name') || '';
  } catch { /* ignore */ }
  let classesList = DEFAULT_CLASSES;
  let skillLookup = {};

  function getClassSkills(cls) {
    const ids = cls?.startingActiveSkills || cls?.startingSkills || [];
    return ids.map((id) => {
      const sk = skillLookup[id];
      return sk || { id, name: id, iconIndex: 0, description: '' };
    });
  }

  function applyClassSkillIcons() {
    if (!applyIconStyle) return;
    const cls = classesList.find((c) => c.id === selectedClassId) || classesList[0];
    const skills = getClassSkills(cls);
    el.querySelectorAll('[data-cs-skill-icon]').forEach((iconEl) => {
      const idx = Number(iconEl.dataset.csSkillIcon);
      const sk = skills[idx];
      if (sk) {
        applyIconStyle(iconEl, 'skills', sk.iconIndex ?? idx, 46, cls.accentColor || '#a78bfa', (sk.name || '?').slice(0, 1));
      }
    });
  }

  function renderClassRightPanel() {
    const rightEl = el.querySelector('[data-ref="csRight"]');
    if (!rightEl) return;
    const cls = classesList.find((c) => c.id === selectedClassId) || classesList[0];
    const skills = getClassSkills(cls);
    const activeSkill = skills[selectedSkillIdx] || skills[0];
    const stats = cls.baseStats || { str: 16, dex: 16, int: 16 };
    const desc = cls.description || cls.desc || '';

    rightEl.innerHTML = `
      <div class="poe-cs-sec-title">
        <h2>技能</h2>
        <div class="poe-cs-divider"></div>
      </div>
      <div class="poe-cs-skill-row">
        ${skills.map((sk, idx) => `
          <button type="button" class="poe-cs-skill-btn ${idx === selectedSkillIdx ? 'active' : ''}" data-cs-skill-idx="${idx}" title="${escapeHtml(sk.name)}">
            <span class="poe-icon poe-cs-skill-icon" data-cs-skill-icon="${idx}"></span>
          </button>
        `).join('')}
      </div>
      ${activeSkill ? `
        <div class="poe-cs-skill-preview">
          <strong>${escapeHtml(activeSkill.name)}</strong>
          ${activeSkill.description || activeSkill.desc ? `<span>${escapeHtml(activeSkill.description || activeSkill.desc)}</span>` : ''}
        </div>
      ` : ''}
      <div class="poe-cs-spec-row">
        <span class="poe-cs-spec-gem">✦</span>
        <span>${escapeHtml(cls.role || cls.title || '流放者核心职业')}</span>
      </div>
      <p class="poe-cs-lore">${escapeHtml(desc)}</p>
      <div class="poe-cs-attrs">
        <span class="poe-cs-attr str">力量 <b>${stats.str ?? 15}</b></span>
        <span class="poe-cs-attr dex">敏捷 <b>${stats.dex ?? 15}</b></span>
        <span class="poe-cs-attr int">智力 <b>${stats.int ?? 15}</b></span>
      </div>
    `;
    applyClassSkillIcons();
  }

  function render() {
    if (step !== 'world') {
      GalaxyScene.stop();
    }
    if (step !== 'class') {
      heroPreview.stop();
      tooltip?.hide?.();
    }

    if (step === 'world') {
      const chosenCls = classesList.find((c) => c.id === selectedClassId) || classesList[0];
      el.innerHTML = `
        <div class="poe-galaxy-stage" data-ref="galaxyStage">
          <canvas id="galaxy-canvas"></canvas>
          <header class="galaxy-top-bar">
            <div class="galaxy-brand">
              <div class="galaxy-eyebrow">STEP 2 · 选择目标世界 · 已选职业：${escapeHtml(chosenCls?.name || selectedClassId)}</div>
              <h1 class="galaxy-title">星海跃迁 · 选择降落星球</h1>
            </div>
            <div class="galaxy-top-controls">
              <button type="button" class="poe-btn poe-galaxy-back-btn" data-action="backToClass">← 返回重选角色</button>
            </div>
          </header>
          <footer class="galaxy-bottom-hint">
            <span class="hint-line"></span>
            <span class="hint-lead">点击任意旋转星球开启跃迁降落</span>
            <span class="hint-sep">·</span>
            <span>移动鼠标环视星海</span>
            <span class="hint-line"></span>
          </footer>
        </div>
      `;
      const stageEl = el.querySelector('[data-ref="galaxyStage"]');
      GalaxyScene.setPlanets(WORLD_PLANETS);
      GalaxyScene.onSelectPlanet((planetId) => {
        if (stageEl) stageEl.classList.add('poe-galaxy-warping');
        GalaxyScene.triggerTransition(
          planetId,
          (id) => { selectedWorldId = id; },
          () => {
            GalaxyScene.stop();
            step = 'map';
            render();
          }
        );
      });
      GalaxyScene.start();
      return;
    }

    if (step === 'map') {
      const chosenCls = classesList.find((c) => c.id === selectedClassId) || classesList[0];
      const chosenWorld = WORLD_PLANETS.find((w) => w.id === selectedWorldId) || WORLD_PLANETS[0];
      const mapCardsHtml = GAME_MAPS.map((m) => {
        const selected = m.id === selectedMapId ? 'selected' : '';
        const accent = m.accentColor || '#818cf8';
        return `
          <div class="poe-map-card ${selected}" data-map-id="${escapeHtml(m.id)}" style="--map-accent:${escapeHtml(accent)}">
            <div class="poe-map-preview-wrap">
              <img class="poe-map-preview" src="${escapeHtml(m.preview)}" alt="${escapeHtml(m.name)}" loading="eager">
              <div class="poe-map-preview-fade"></div>
              <span class="poe-map-badge">${escapeHtml(m.badge)}</span>
              <div class="poe-map-title-overlay">
                <h3 class="poe-map-name">${escapeHtml(m.name)}</h3>
                <div class="poe-map-sub">${escapeHtml(m.subtitle)}</div>
              </div>
            </div>
            <div class="poe-map-card-body">
              <p class="poe-map-desc">${escapeHtml(m.desc)}</p>
              <div class="poe-map-tags">
                ${(m.tags || []).map((t) => `<span class="poe-map-tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
          </div>
        `;
      }).join('');

      el.innerHTML = `
        <div class="poe-title-backdrop"></div>
        <div class="poe-title-vignette"></div>

        <header class="poe-title-header">
          <div class="poe-title-eyebrow">STEP 3 · 选择出征战场 · 已选职业：${escapeHtml(chosenCls?.name || selectedClassId)} · 已选世界：${escapeHtml(chosenWorld?.shortName || selectedWorldId)}</div>
          <h1 class="poe-title-logo">选择异界地图</h1>
          <p class="poe-title-sub">选择经典三线战场（Index）或全新环形围猎深渊（Index2）开启刷宝征程</p>
          <div class="poe-title-divider"></div>
        </header>

        <section class="poe-map-select-grid" aria-label="选择出征地图">
          ${mapCardsHtml}
        </section>

        <footer class="poe-title-actions">
          <div class="poe-title-btn-row">
            <button type="button" class="poe-btn poe-continue-cta" data-action="backToWorld">← 返回重选世界</button>
            <button type="button" class="poe-btn poe-btn-crimson poe-start-cta" data-action="enterMap">进入战场</button>
          </div>
        </footer>
      `;
      return;
    }

    // ---- Step 1: Last Epoch-Inspired Dark Cosmic Character Selection ----
    const nodesHtml = classesList.map((cls, idx) => {
      const id = cls.id;
      const isSelected = id === selectedClassId;
      const portrait = resolvePortrait(cls);
      const accent = cls.accentColor || '#a78bfa';
      const sub = isSelected ? '基础职业' : (idx === 0 ? '近战职业' : idx === 1 ? '元素职业' : idx === 2 ? '射手职业' : '召唤职业');
      return `
        <button type="button" class="poe-cs-node ${isSelected ? 'selected' : ''}" data-class-id="${escapeHtml(id)}" style="--cls-accent:${escapeHtml(accent)}">
          <span class="poe-cs-diamond">
            <img src="${escapeHtml(portrait)}" alt="${escapeHtml(cls.name)}" loading="eager" />
          </span>
          <span class="poe-cs-node-banner">
            <small>${escapeHtml(sub)}</small>
            <strong>${escapeHtml(cls.name)}</strong>
          </span>
        </button>
      `;
    }).join('');

    const continueSaveBtn = hasSave
      ? `<button type="button" class="poe-cs-sub-cta" data-action="continue" title="${escapeHtml(saveSummary || '继续上次存档')}">继续存档${saveSummary ? ` · ${escapeHtml(saveSummary)}` : ''}</button>`
      : '';

    const controlsPopoverHtml = showControlsPopover
      ? `
        <div class="poe-cs-controls-pop">
          <div class="poe-cs-controls-head">操作键位</div>
          <div><kbd>W A S D</kbd> 移动 · <kbd>鼠标</kbd> 瞄准施法 · <kbd>Space</kbd> 翻滚</div>
          <div><kbd>LMB/RMB/Q/E</kbd> 技能 · <kbd>1</kbd><kbd>2</kbd> 药剂 · <kbd>I</kbd> 装备仓库</div>
          <div><kbd>G</kbd> 宝石 · <kbd>P</kbd> 天赋 · <kbd>M</kbd> 异界 · <kbd>O</kbd> 设置</div>
        </div>
      `
      : '';

    el.innerHTML = `
      <div class="poe-cs-stage">
        <div class="poe-cs-bg"></div>
        <div class="poe-cs-vignette"></div>
        <div class="poe-cs-motes" aria-hidden="true"></div>

        <!-- Left Vertical Diamond Class Tree -->
        <aside class="poe-cs-left" aria-label="选择职业">
          <div class="poe-cs-spine" aria-hidden="true"></div>
          <div class="poe-cs-nodes">${nodesHtml}</div>
        </aside>

        <!-- Center Live 3D Character on Cliff Pedestal -->
        <main class="poe-cs-center">
          <div class="poe-cs-hero-glow" aria-hidden="true"></div>
          <div class="poe-cs-hero-mount" data-ref="csHeroMount" title="按住左右拖动旋转角色视角"></div>
          <div class="poe-cs-drag-cue">按住拖动可旋转 360°</div>
        </main>

        <!-- Right Floating Skills & Lore Panel -->
        <aside class="poe-cs-right" data-ref="csRight"></aside>

        <!-- Bottom Center Name Input & Continue CTA -->
        <footer class="poe-cs-bottom">
          <input type="text" class="poe-cs-name-input" data-ref="charNameInput" maxlength="16" value="${escapeHtml(characterName)}" placeholder="角色名称" />
          <div class="poe-cs-cta-row">
            <button type="button" class="poe-cs-continue-btn" data-action="start">继续</button>
            ${continueSaveBtn}
          </div>
        </footer>

        <!-- Bottom Left Corner Utility Buttons -->
        <div class="poe-cs-corner-actions">
          ${controlsPopoverHtml}
          <button type="button" class="poe-cs-corner-btn" data-action="openSettings">设置</button>
          <button type="button" class="poe-cs-corner-btn ${showControlsPopover ? 'active' : ''}" data-action="toggleControls">操作键位</button>
        </div>
      </div>
    `;

    renderClassRightPanel();

    const mountEl = el.querySelector('[data-ref="csHeroMount"]');
    if (mountEl) {
      mountEl.appendChild(heroPreview.canvas);
      heroPreview.start(selectedClassId);
    }
  }

  el.addEventListener('input', (e) => {
    if (e.target.matches('[data-ref="charNameInput"]')) {
      characterName = e.target.value;
      try {
        localStorage.setItem('poe2_char_name', characterName);
      } catch { /* ignore */ }
    }
  });

  el.addEventListener('click', (e) => {
    const mapCard = e.target.closest('.poe-map-card');
    if (mapCard) {
      const mid = mapCard.dataset.mapId;
      if (mid && mid !== selectedMapId) {
        selectedMapId = mid;
        el.querySelectorAll('.poe-map-card').forEach((c) => {
          c.classList.toggle('selected', c.dataset.mapId === selectedMapId);
        });
      }
      return;
    }

    const skillBtn = e.target.closest('[data-cs-skill-idx]');
    if (skillBtn) {
      selectedSkillIdx = Number(skillBtn.dataset.csSkillIdx) || 0;
      renderClassRightPanel();
      return;
    }

    const classNode = e.target.closest('.poe-cs-node');
    if (classNode) {
      const cid = classNode.dataset.classId;
      if (cid && cid !== selectedClassId) {
        selectedClassId = cid;
        selectedSkillIdx = 0;
        el.querySelectorAll('.poe-cs-node').forEach((n, idx) => {
          const isSel = n.dataset.classId === selectedClassId;
          n.classList.toggle('selected', isSel);
          const sm = n.querySelector('small');
          if (sm) sm.textContent = isSel ? '基础职业' : (idx === 0 ? '近战职业' : idx === 1 ? '元素职业' : idx === 2 ? '射手职业' : '召唤职业');
        });
        heroPreview.setClass(selectedClassId);
        renderClassRightPanel();
      }
      return;
    }

    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'start') {
      pendingResumeSave = false;
      step = 'world';
      render();
    } else if (action === 'continue') {
      pendingResumeSave = true;
      step = 'world';
      render();
    } else if (action === 'backToClass') {
      step = 'class';
      render();
    } else if (action === 'backToWorld') {
      step = 'world';
      render();
    } else if (action === 'enterMap') {
      onStartGame?.(selectedClassId, pendingResumeSave, selectedMapId);
    } else if (action === 'openSettings') {
      onOpenSettings?.();
    } else if (action === 'toggleControls') {
      showControlsPopover = !showControlsPopover;
      render();
    }
  });

  el.addEventListener('mousemove', (e) => {
    if (step !== 'class' || !tooltip) return;
    const skillBtn = e.target.closest('[data-cs-skill-idx]');
    if (skillBtn) {
      const idx = Number(skillBtn.dataset.csSkillIdx);
      const cls = classesList.find((c) => c.id === selectedClassId) || classesList[0];
      const sk = getClassSkills(cls)[idx];
      if (sk && tooltip.showSkill) {
        tooltip.showSkill(sk, { x: e.clientX, y: e.clientY });
        return;
      }
    }
    tooltip.hide?.();
  });

  // Double-click class node -> go to world select; double-click map card -> enter game
  el.addEventListener('dblclick', (e) => {
    const mapCard = e.target.closest('.poe-map-card');
    if (mapCard) {
      selectedMapId = mapCard.dataset.mapId || selectedMapId;
      onStartGame?.(selectedClassId, pendingResumeSave, selectedMapId);
      return;
    }
    const classNode = e.target.closest('.poe-cs-node');
    if (classNode) {
      selectedClassId = classNode.dataset.classId || selectedClassId;
      pendingResumeSave = false;
      step = 'world';
      render();
    }
  });

  render();
  rootEl.appendChild(el);

  return {
    configure({ classes, skillsById, hasSavedGame, savedSummary }) {
      if (Array.isArray(classes) && classes.length) {
        classesList = classes;
        if (!classesList.some((c) => c.id === selectedClassId)) {
          selectedClassId = classesList[0].id;
        }
      }
      if (skillsById) skillLookup = skillsById;
      if (typeof hasSavedGame === 'boolean') hasSave = hasSavedGame;
      if (typeof savedSummary === 'string') saveSummary = savedSummary;
      render();
    },
    show() {
      step = 'class';
      showControlsPopover = false;
      render();
      el.classList.remove('poe-hidden');
    },
    hide() {
      GalaxyScene.stop();
      heroPreview.stop();
      tooltip?.hide?.();
      el.classList.add('poe-hidden');
    },
    getSelectedClassId() {
      return selectedClassId;
    },
    destroy() {
      GalaxyScene.stop();
      heroPreview.dispose();
      el.remove();
    },
  };
}
