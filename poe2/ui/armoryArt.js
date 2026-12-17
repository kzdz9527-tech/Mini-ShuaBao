import { glyph } from './hudArt.js';

const marks = {
  chest: 'M2 11V8q0-5 5-5h10q5 0 5 5v3H2Zm1 1v8h18v-8M6 4v7m12-7v7M6 14v5m12-5v5M10 11v4h4v-4',
  armour: 'm3 4 5-2q4 7 8 0l5 2 2 6-5 2-1 5 2 3-7 2-7-2 2-3-1-5-5-2zM8 3 6 12m10-9 2 9M7 16h10M9 10l3 3 3-3',
  sort: 'M3 5h17M3 11h10M3 17h6m8-7v11m-4-4 4 4 4-4',
  stats: 'M6 19v-5m6 5V8m6 11V3M3 21h18M3 10l5-6 4 1',
  sword: 'M6 15 16 4l5-1-1 5L9 18m-6-6 9 9m-5-4-4 4m-1-2 3 3M10 14l7-7',
  flask: 'M9 3h6m-5 0v5l-6 9q-1 4 3 4h10q4 0 3-4l-6-9V3M8 13h8m-6 4h2',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  down: 'M12 2v12m-5-5 5 5 5-5M4 13v7h16v-7',
  heart: 'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13ZM5 9q0-3 3-3',
  flame: 'M11 2q2 6-3 10l-2-4Q-2 20 12 22c8 0 11-9 5-15l-1 4Q16 5 11 2Zm1 12q-6 6 0 8 6-2 0-8Z',
  ice: 'M12 1v22M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 0-1 4 4 1M4 13l4 1-1 4m10 0-1-4 4-1',
  shock: 'M15 1 4 14h7l-2 9 11-14h-7z',
  chaos: 'M12 2l9 15H3zM12 22 3 7h18zM12 10l2 2-2 2-2-2z',
  stride: 'M2 10h8l10-7q1 7-6 10l4 1-8 7 1-5H5l4-3z',
  crit: 'M12 1l2 8 7-4-5 7 7 2-9 1-2 8-2-8-9-1 7-2-5-7 7 4z',
  close: 'M5 5l14 14M19 5 5 19',
  edit: 'm4 15 12-12 5 5-12 12-6 1zM14 5l5 5M4 15l5 5',
};
export function emblem(name) {
  return marks[name] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${marks[name]}"/></svg>` : glyph(name);
}

export function armoryHeader(stash) {
  const title = stash ? '仓库' : '装备栏';
  return `<div class="poe-panel-header">
    <div class="armory-wing armory-wing-l" aria-hidden="true"></div>
    <div class="poe-panel-title">${title}</div>
    <div class="armory-wing armory-wing-r" aria-hidden="true"></div>
    <button type="button" class="poe-close-btn" data-action="close" title="关闭${title}" aria-label="关闭${title}">${emblem('close')}</button>
  </div>`;
}

export function inventoryStats(stats, p, dps, gearScore, critC, critM, mvSpd) {
  const number = value => Math.round(value).toLocaleString('zh-CN');
  const metrics = [
    ['sword','主技能 DPS',number(dps)], ['gm','装备总评分',number(gearScore)],
  ];
  const rows = [
    ['crit','暴击率 / 暴击伤害',critC+'% / '+critM+'%','#ffcb76'],
    ['stride','移动速度',mvSpd+'%','#99e1c0'],
    ['gems','物品稀有度 (IIR)',(stats.iir < 0 ? '' : '+')+Math.round(stats.iir ?? 0)+'%','#ffd57e'],
    ['heart','最大生命',number(stats.maxLife ?? p.maxHp ?? 100),'#ff7970'],
    ['shield','能量护盾',number(stats.maxEs ?? p.maxEs ?? 0),'#79d7ff'],
    ['armour','护甲 / 闪避',number(stats.armour ?? 0)+' / '+number(stats.evasion ?? 0),'#cfdaed'],
  ];
  const resists = [
    ['flame','火焰',stats.fireRes,'#ff8150'], ['ice','冰霜',stats.coldRes,'#81daff'],
    ['shock','闪电',stats.lightningRes,'#ffe276'], ['chaos','混沌',stats.chaosRes,'#d7a1ff'],
  ];
  const label = name => `<h3>${name}</h3>`;
  return `<div class="armory-stats">
    <div class="armory-metrics">${metrics.map(([icon,k,v])=>`
      <div><i>${emblem(icon)}</i><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    ${rows.map(([icon,k,v,color],i)=>`
      ${i === 0 ? label('战斗与探索') : i === 3 ? label('生存与防御') : ''}
      <div class="armory-row" style="--ink:${color}">${emblem(icon)}${k}<b>${v}</b></div>`).join('')}
    ${label('抗性')}
    <div class="armory-resists">${resists.map(([icon,k,v,color])=>`
      <div style="--ink:${color}">${emblem(icon)}<span>${k}</span><b>${Math.round(v ?? 0)}%</b></div>`).join('')}</div>
  </div>`;
}
