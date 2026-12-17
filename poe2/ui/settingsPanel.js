// ============================================================================
// poe2/ui/settingsPanel.js — Game Settings & Loot Beam Quality Filter ([O])
// ============================================================================

import { RARITIES, RARITY_ORDER } from '../data/items.js';
import { escapeHtml } from './tooltips.js';

export const SETTINGS_STORAGE_KEY = 'poe2_settings_v1';

export function getDefaultBeamRarities() {
  return {
    normal: true,
    magic: true,
    rare: true,
    unique: true,
    mythic: true,
    pink: true,
  };
}

export function loadSettings() {
  const defaults = { beamRarities: getDefaultBeamRarities(), otherBeams: false };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      beamRarities: {
        ...defaults.beamRarities,
        ...(parsed?.beamRarities || {}),
      },
      otherBeams: typeof parsed?.otherBeams === 'boolean' ? parsed.otherBeams : defaults.otherBeams,
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function createSettingsPanel(rootEl, { callbacks, onClose }) {
  const panel = document.createElement('section');
  panel.className = 'poe-panel poe-settings-panel poe-hidden';

  let open = false;
  let settings = loadSettings();

  panel.innerHTML = `
    <div class="poe-panel-header">
      <div class="poe-panel-title">⚙ 游戏设置 · SETTINGS <span style="font-size:11px;color:#d2d6de">[O]</span></div>
      <button type="button" class="poe-close-btn" data-action="close" title="关闭 [O / Esc]">✕</button>
    </div>
    <div class="poe-scroll poe-settings-body" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);
  const bodyEl = panel.querySelector('[data-ref="body"]');

  function applyAndSave() {
    saveSettings(settings);
    callbacks.onSettingsChanged?.(settings);
    render();
  }

  function render() {
    if (!open) return;
    const beams = settings.beamRarities;

    const cardsHtml = RARITY_ORDER.map((rKey) => {
      const meta = RARITIES[rKey];
      const enabled = beams[rKey] !== false;
      return `
        <button type="button" class="poe-beam-toggle ${enabled ? 'active' : ''}" data-beam-rarity="${rKey}" style="--beam-col:${escapeHtml(meta.color)}">
          <span class="poe-beam-dot"></span>
          <span class="poe-beam-name">${escapeHtml(meta.name)}</span>
          <span class="poe-beam-state">${enabled ? '光柱：开' : '光柱：关'}</span>
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="poe-settings-section">
        <div class="poe-settings-head">
          <div>
            <div class="poe-settings-title">✨ 装备掉落光柱过滤</div>
            <div class="poe-settings-sub">勾选允许显示光柱特效的装备品质（即时生效于地面全部装备）</div>
          </div>
          <div class="poe-settings-presets">
            <button type="button" class="poe-btn poe-btn-sm" data-preset="all">全部显示</button>
            <button type="button" class="poe-btn poe-btn-sm" data-preset="epicUp">仅紫装以上</button>
            <button type="button" class="poe-btn poe-btn-sm" data-preset="highOnly">仅橙/红/粉</button>
          </div>
        </div>
        <div class="poe-beam-grid">
          ${cardsHtml}
        </div>
        <button type="button" class="poe-beam-toggle ${settings.otherBeams ? 'active' : ''}" data-other-beams="1" style="--beam-col:#5eead4;width:100%;">
          <span class="poe-beam-dot"></span>
          <span class="poe-beam-name">通货 / 技能宝石 / 异界碑石 光柱</span>
          <span class="poe-beam-state">${settings.otherBeams ? '光柱：开' : '光柱：关'}</span>
        </button>
      </div>
    `;
  }

  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="close"]')) {
      onClose?.();
      return;
    }

    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const p = presetBtn.dataset.preset;
      if (p === 'all') {
        settings.beamRarities = getDefaultBeamRarities();
        settings.otherBeams = true;
      } else if (p === 'epicUp') {
        settings.beamRarities = { normal: false, magic: false, rare: true, unique: true, mythic: true, pink: true };
        settings.otherBeams = false;
      } else if (p === 'highOnly') {
        settings.beamRarities = { normal: false, magic: false, rare: false, unique: true, mythic: true, pink: true };
        settings.otherBeams = false;
      }
      applyAndSave();
      return;
    }

    const otherBtn = e.target.closest('[data-other-beams]');
    if (otherBtn) {
      settings.otherBeams = !settings.otherBeams;
      applyAndSave();
      return;
    }

    const toggleBtn = e.target.closest('[data-beam-rarity]');
    if (toggleBtn) {
      const key = toggleBtn.dataset.beamRarity;
      settings.beamRarities[key] = !(settings.beamRarities[key] !== false);
      applyAndSave();
    }
  });

  return {
    show() {
      settings = loadSettings();
      open = true;
      panel.classList.remove('poe-hidden');
      render();
    },
    hide() {
      open = false;
      panel.classList.add('poe-hidden');
    },
    isOpen: () => open,
    update() {
      if (open) render();
    },
    getSettings: () => settings,
    destroy() {
      panel.remove();
    },
  };
}
