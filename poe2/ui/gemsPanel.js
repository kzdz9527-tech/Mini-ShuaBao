// ============================================================================
// poe2/ui/gemsPanel.js — PoE 2 Skill Gem & Support Gem Socketing Panel ([G])
// ============================================================================

import { escapeHtml } from './tooltips.js';
import { ACTIVE_SKILL_BY_ID, SUPPORT_GEM_BY_ID, computeEffectiveSkill } from '../data/skills.js';

const SLOT_KEYS = ['LMB', 'RMB', 'Q', 'E', 'R', 'T'];

export function createGemsPanel(rootEl, { callbacks, tooltip, applyIconStyle, onClose }) {
  const panel = document.createElement('aside');
  panel.className = 'poe-panel poe-gems-panel poe-hidden';

  let open = false;
  let lastSnap = null;
  let selectedSlot = 0;

  panel.innerHTML = `
    <div class="poe-panel-header">
      <div class="poe-panel-title">✦ 技能与辅助宝石配置 <span style="font-size:11px;color:#9a9284">[G]</span></div>
      <button type="button" class="poe-close-btn" data-action="close" title="关闭 [G / Esc]">✕</button>
    </div>
    <div class="poe-gems-body poe-scroll" data-ref="body"></div>
  `;
  rootEl.appendChild(panel);
  const bodyEl = panel.querySelector('[data-ref="body"]');

  function resolveActiveList(raw) {
    return (raw || []).map(x => (typeof x === 'string' ? ACTIVE_SKILL_BY_ID[x] : x)).filter(Boolean);
  }

  function resolveSupportList(raw) {
    return (raw || []).map(x => (typeof x === 'string' ? SUPPORT_GEM_BY_ID[x] : x)).filter(Boolean);
  }

  function resolveSlot(slot, stats, fallbackLevel) {
    if (!slot) return { skill: null, supports: [], supportIds: [], computed: {} };
    const skill = slot.skill || (slot.skillId ? ACTIVE_SKILL_BY_ID[slot.skillId] : null);
    const supports = resolveSupportList(slot.supports || slot.supportIds);
    const supportIds = supports.map(s => s.id);
    const level = slot.level ?? fallbackLevel ?? 1;
    const computed = slot.computed || (skill ? computeEffectiveSkill(skill.id, level, supportIds, stats || {}) : {});
    return { skill, supports, supportIds, level, computed };
  }

  function render() {
    if (!open || !lastSnap) return;
    const rawSlots = lastSnap.skillSlots || [];
    const stats = lastSnap.stats || {};
    const pLvl = lastSnap.player?.level ?? 1;
    const slots = SLOT_KEYS.map((_, i) => resolveSlot(rawSlots[i], stats, pLvl));
    const ownedActive = resolveActiveList(lastSnap.ownedActiveSkills);
    const ownedSupports = resolveSupportList(lastSnap.ownedSupportGems);
    const currentSlot = slots[selectedSlot] || {};
    const currentSupportIds = new Set(currentSlot.supportIds || []);

    const rowsHtml = SLOT_KEYS.map((key, idx) => {
      const slot = slots[idx] || {};
      const sk = slot.skill;
      const comp = slot.computed || {};
      const sups = slot.supports || [];
      const isSel = idx === selectedSlot;

      const dps = Math.round(comp.dpsEstimate ?? comp.dps ?? 0);
      const proj = comp.projectileCount ?? sk?.projectileCount ?? 0;
      const chain = comp.chain ?? sk?.chain ?? 0;
      const mana = Math.round(comp.manaCost ?? sk?.manaCost ?? 0);
      const radius = Number(comp.radius ?? sk?.radius ?? 0);
      const cd = Number(comp.cooldown ?? sk?.cooldown ?? 0);

      const socketsHtml = [0, 1, 2].map(sIdx => {
        const sup = sups[sIdx];
        const filled = Boolean(sup);
        const shortLabel = filled ? (sup.shortName || sup.name?.slice(0, 2) || '辅') : '+';
        return `
          <div class="poe-support-socket ${filled ? 'filled' : ''}"
               data-socket-slot="${idx}"
               data-socket-idx="${sIdx}"
               data-support-id="${filled ? escapeHtml(sup.id || '') : ''}">
            ${escapeHtml(shortLabel)}
          </div>
        `;
      }).join('');

      return `
        <div class="poe-gem-row ${isSel ? 'selected' : ''}" data-select-slot="${idx}">
          <div class="poe-gem-key-badge">${key}</div>
          <div class="poe-gem-main-info">
            <div class="poe-gem-name-line">
              <div class="poe-icon" data-slot-icon="${idx}" style="width:26px;height:26px;"></div>
              <span class="poe-gem-name">${escapeHtml(sk?.name || '空技能栏')}</span>
              ${sk ? `<span style="font-size:11px;color:#9a9284">Lv.${slot.level ?? pLvl}</span>` : ''}
            </div>
            ${sk ? `
              <div class="poe-gem-stats-line">
                <span>DPS <strong>${dps}</strong></span>
                <span>耗魔 <strong style="color:#7cc0ff">${mana}</strong></span>
                ${proj > 0 ? `<span>投射 <strong>${proj}</strong></span>` : ''}
                ${chain > 0 ? `<span>连锁 <strong>${chain}</strong></span>` : ''}
                ${comp.fork ? `<span><strong>分裂</strong></span>` : ''}
                ${radius > 0 ? `<span>范围 <strong>${radius.toFixed(1)}</strong></span>` : ''}
                ${cd > 0 ? `<span>冷却 <strong>${cd.toFixed(2)}s</strong></span>` : ''}
              </div>
            ` : '<div class="poe-gem-stats-line">点击下方主动技能宝石以装备到此栏位</div>'}
          </div>
          <div class="poe-support-sockets">${socketsHtml}</div>
        </div>
      `;
    }).join('');

    const activeStashHtml = ownedActive.map(sk => {
      const isCurrent = currentSlot.skill?.id === sk.id;
      return `
        <div class="poe-gem-chip ${isCurrent ? 'equipped' : ''}" data-assign-skill="${escapeHtml(sk.id)}">
          <div class="poe-icon" data-stash-skill-icon="${escapeHtml(sk.id)}" style="width:28px;height:28px;"></div>
          <div class="poe-gem-chip-text">
            <span class="poe-gem-chip-name">${escapeHtml(sk.name)}</span>
            <span class="poe-gem-chip-sub">${escapeHtml((sk.tags || []).slice(0, 3).join(' · '))}</span>
          </div>
        </div>
      `;
    }).join('');

    const supportStashHtml = ownedSupports.map(sup => {
      const linked = currentSupportIds.has(sup.id);
      return `
        <div class="poe-gem-chip ${linked ? 'equipped' : ''}" data-toggle-support="${escapeHtml(sup.id)}">
          <div style="width:24px;height:24px;border-radius:50%;flex-shrink:0;background:radial-gradient(circle at 35% 30%, #6ef4e6, #146e6b);border:1px solid #aefaf2;display:grid;place-items:center;font-size:10px;color:#061a1a;font-weight:800;">
            ${escapeHtml((sup.name || '辅').slice(0, 1))}
          </div>
          <div class="poe-gem-chip-text">
            <span class="poe-gem-chip-name">${escapeHtml(sup.name)}${linked ? ' ✓' : ''}</span>
            <span class="poe-gem-chip-sub">${escapeHtml(sup.shortTag || sup.shortDesc || sup.desc || '')}</span>
          </div>
        </div>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="poe-section-head">
        <span>技能快捷栏 (选中 [${SLOT_KEYS[selectedSlot]}] 以替换技能或镶嵌最多3颗辅助宝石)</span>
      </div>
      <div class="poe-gem-slots-list">${rowsHtml}</div>

      <div class="poe-section-head">
        <span>已掌握的辅助宝石 — 点击镶嵌/卸下到 [${SLOT_KEYS[selectedSlot]}] (${currentSupportIds.size}/3)</span>
      </div>
      <div class="poe-gem-stash-grid">${supportStashHtml || '<div style="color:#888;font-size:12px;">击杀怪物可掉落更多辅助宝石</div>'}</div>

      <div class="poe-section-head">
        <span>已掌握的主动技能宝石 — 点击装备到 [${SLOT_KEYS[selectedSlot]}]</span>
      </div>
      <div class="poe-gem-stash-grid">${activeStashHtml || '<div style="color:#888;font-size:12px;">暂无可用主动技能</div>'}</div>
    `;

    // Apply real spell atlas icons
    bodyEl.querySelectorAll('[data-slot-icon]').forEach(iconEl => {
      const idx = Number(iconEl.dataset.slotIcon);
      const sk = slots[idx]?.skill;
      if (sk) applyIconStyle(iconEl, 'spells', sk.iconIndex ?? idx, 26, sk.color, sk.name?.slice(0, 1));
    });
    const activeById = Object.fromEntries(ownedActive.map(s => [s.id, s]));
    bodyEl.querySelectorAll('[data-stash-skill-icon]').forEach(iconEl => {
      const sk = activeById[iconEl.dataset.stashSkillIcon];
      if (sk) applyIconStyle(iconEl, 'spells', sk.iconIndex ?? 0, 28, sk.color, sk.name?.slice(0, 1));
    });
  }

  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="close"]')) {
      onClose?.();
      return;
    }

    // Click a filled support socket directly to unsocket it
    const sockEl = e.target.closest('[data-socket-slot]');
    if (sockEl) {
      const slotIdx = Number(sockEl.dataset.socketSlot);
      const supId = sockEl.dataset.supportId;
      selectedSlot = slotIdx;
      if (supId) {
        callbacks.onToggleSupport?.(slotIdx, supId);
      } else {
        render();
      }
      return;
    }

    const rowEl = e.target.closest('[data-select-slot]');
    if (rowEl) {
      selectedSlot = Number(rowEl.dataset.selectSlot);
      render();
      return;
    }

    const assignEl = e.target.closest('[data-assign-skill]');
    if (assignEl) {
      callbacks.onAssignSkill?.(selectedSlot, assignEl.dataset.assignSkill);
      return;
    }

    const supEl = e.target.closest('[data-toggle-support]');
    if (supEl) {
      callbacks.onToggleSupport?.(selectedSlot, supEl.dataset.toggleSupport);
      return;
    }
  });

  panel.addEventListener('mousemove', (e) => {
    if (!lastSnap) return;
    const sockEl = e.target.closest('[data-socket-slot]');
    if (sockEl && sockEl.dataset.supportId) {
      const sup = SUPPORT_GEM_BY_ID[sockEl.dataset.supportId];
      if (sup) {
        tooltip.showSupport(sup, { x: e.clientX, y: e.clientY, hint: '点击立即从此技能栏卸下' });
        return;
      }
    }
    const supChip = e.target.closest('[data-toggle-support]');
    if (supChip) {
      const sup = SUPPORT_GEM_BY_ID[supChip.dataset.toggleSupport];
      if (sup) {
        tooltip.showSupport(sup, { x: e.clientX, y: e.clientY, hint: `点击镶嵌或卸下至 [${SLOT_KEYS[selectedSlot]}]` });
        return;
      }
    }
    const skChip = e.target.closest('[data-assign-skill]');
    if (skChip) {
      const sk = ACTIVE_SKILL_BY_ID[skChip.dataset.assignSkill];
      if (sk) {
        tooltip.showSkill(sk, null, [], { x: e.clientX, y: e.clientY, hint: `点击装备至 [${SLOT_KEYS[selectedSlot]}]` });
        return;
      }
    }
    const rowEl = e.target.closest('[data-select-slot]');
    if (rowEl) {
      const idx = Number(rowEl.dataset.selectSlot);
      const slot = resolveSlot(lastSnap.skillSlots?.[idx], lastSnap.stats, lastSnap.player?.level ?? 1);
      if (slot?.skill) {
        tooltip.showSkill(slot.skill, slot.computed, slot.supports || [], { x: e.clientX, y: e.clientY });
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
