// HUD artwork uses the same 24-unit grid for menu glyphs and their key hints.
const glyphs = {
  inventory: '<path d="M9 6V4q3-3 6 0v2M6 20H4V10l3-4h10l3 4v10h-2M4 10q8 6 16 0M7 13v8h10v-8M10 13v3h4v-3M8 7v4m8-4v4"/>',
  gems: '<path d="m12 2 9 7-9 13L3 9zM3 9h18M12 2 8 9l4 13 4-13z"/>',
  passive: '<path d="M5 17 9 9l6-4 4 11-8 3zM9 9l10 7"/><g fill="#1c0806"><circle cx="5" cy="17" r="2"/><circle cx="9" cy="9" r="2.5"/><circle cx="15" cy="5" r="2"/><circle cx="19" cy="16" r="2"/><circle cx="11" cy="19" r="1.5"/></g>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  gm: '<path d="m3 6 5 5 4-8 4 8 5-5-2 11H5zM6 20h12"/><path fill="#ffce61" d="m12 11 1.5 2-1.5 2-1.5-2z"/>',
  atlas: '<circle cx="12" cy="12" r="9"/><path d="m17 7-3 7-7 3 3-7zM12 1v4m0 14v4M1 12h4m14 0h4"/>',
  sound: '<path d="M3 9v6h4l5 4V5L7 9z"/><path class="audible" d="M15 8q4 4 0 8M18 5q7 7 0 14"/><path class="silent" d="m16 10 5 5m0-5-5 5"/>',
  portal: '<path d="M3 20h18M5 17C2 10 8 5 12 2c4 3 10 8 7 15M9 17q-2-4 3-9 5 5 3 9"/><path d="m12 13 1 3-1 2-1-2z"/>',
  gold: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v11c0 4 16 4 16 0V6M4 10c0 4 16 4 16 0M4 14c0 4 16 4 16 0"/>',
  shield: '<path d="m12 2 8 3v6q0 7-8 11-8-4-8-11V5zM12 6v12"/>',
};

export function glyph(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${glyphs[name]}</svg>`;
}

export function quickTools() {
  return [
    ['inventory','背包装备','I'],['gems','技能宝石','G'],['passive','星轨天赋','P'],
    ['map','异界地图','M'],['gm','GM 面板','F9'],['atlas','全局地图','Tab','toggleOverlayMap'],
    ['sound','音效','','mute'],
  ].map(([icon,label,key,action]) => `
    <button type="button" class="poe-quick-btn" ${action ? 'data-action="'+action+'"' : 'data-panel-btn="'+icon+'"'}
      aria-label="${label}" data-tip="${label}" ${icon==='sound' ? 'data-ref="muteBtn"' : ''}>
      ${glyph(icon)}<span class="key">${key}</span>
      ${icon==='passive' ? '<span class="poe-point-badge poe-hidden" data-ref="passiveBadge"></span>' : ''}
    </button>`).join('');
}

// The bevels share a light source above and to the left of the HUD.
function metal(id) {
  return `<linearGradient id="${id}-face" x1=".2" y1="0" x2=".73" y2="1">
    <stop stop-color="#9a602c"/><stop offset=".11" stop-color="#ffe999"/>
    <stop offset=".16" stop-color="#fffad6"/><stop offset=".28" stop-color="#dc9c43"/>
    <stop offset=".45" stop-color="#8e4a1c"/><stop offset=".53" stop-color="#49220e"/>
    <stop offset=".62" stop-color="#d49440"/><stop offset=".78" stop-color="#ffe09a"/>
    <stop offset=".88" stop-color="#ac692c"/><stop offset="1" stop-color="#502709"/>
  </linearGradient>
  <linearGradient id="${id}-recess" x1=".8" y1="1" x2=".26" y2="0">
    <stop stop-color="#fff2b3"/><stop offset=".23" stop-color="#c58636"/>
    <stop offset=".49" stop-color="#4d200d"/><stop offset=".74" stop-color="#170904"/>
    <stop offset="1" stop-color="#8c5222"/>
  </linearGradient>
  <linearGradient id="${id}-wall">
    <stop stop-color="#180b04"/><stop offset=".12" stop-color="#99531b"/>
    <stop offset=".21" stop-color="#512506"/><stop offset=".41" stop-color="#1e0e07"/>
    <stop offset=".49" stop-color="#a56624"/><stop offset=".54" stop-color="#522706"/>
    <stop offset=".73" stop-color="#281004"/><stop offset=".93" stop-color="#783c14"/>
    <stop offset="1" stop-color="#1e0d05"/>
  </linearGradient>
  <g id="${id}-ruby">
    <path d="M0-10 8 0 0 10-8 0Z" fill="#110805" stroke="#0d0603" stroke-width="2"/>
    <path d="M0-10 8 0 0 10-8 0Z" fill="url(#${id}-face)"/>
    <path d="M0-7 5 0 0 7-5 0Z" fill="#710600" stroke="#421608"/>
    <path d="M0-7 5 0 1 2-2-2Z" fill="#c41305"/>
    <path d="M-5 0 0-7-2-2 0 7Z" fill="#ff4025"/>
    <path d="M1 2 5 0 0 7-2 2Z" fill="#ff811c"/>
    <path d="M-4-1 0-7-1-2Z" fill="#fff2bc"/>
  </g>`;
}

// Engraving sits in the narrow margins around the five skill icons.
export function actionFrame() {
  return `<svg class="hud-frame" viewBox="-24 -12 400 120" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      ${metal('deck')}
      <path id="deck-casting" d="M-20 13 17 1H125C148 1 157 -7 176 -7S204 1 227 1H335L372 13V83L335 95H227C204 95 195 103 176 103S148 95 125 95H17L-20 83Z"/>
      <linearGradient id="deck-gold">
        <stop stop-color="#96541b"/><stop offset=".24" stop-color="#ffda81"/>
        <stop offset=".43" stop-color="#c18a33"/><stop offset=".5" stop-color="#fff1a8"/>
        <stop offset=".6" stop-color="#c18a33"/><stop offset=".78" stop-color="#ffda81"/>
        <stop offset="1" stop-color="#a05a16"/>
      </linearGradient>
      <linearGradient id="deck-crimson" x2="0" y2="1">
        <stop stop-color="#180201"/><stop offset=".07" stop-color="#9e271b"/>
        <stop offset=".15" stop-color="#630f0d"/><stop offset=".52" stop-color="#330704"/>
        <stop offset=".66" stop-color="#160503"/><stop offset=".7" stop-color="#080301"/>
        <stop offset=".76" stop-color="#350b08"/><stop offset=".9" stop-color="#170705"/>
        <stop offset=".98" stop-color="#6f0d06"/><stop offset="1" stop-color="#200502"/>
      </linearGradient>
      <linearGradient id="deck-sheen" x2="1" y2=".28">
        <stop stop-color="#e93328" stop-opacity=".38"/><stop offset=".32" stop-color="#560000" stop-opacity=".06"/>
        <stop offset=".72" stop-color="#040202" stop-opacity=".42"/><stop offset="1" stop-color="#bd241c" stop-opacity=".36"/>
      </linearGradient>
      <g id="deck-end" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-8 14 18 2H56Q11 7 23 26Q14 35 20 48Q14 61 23 70Q11 89 56 94H18L-8 82Z" fill="url(#deck-recess)" stroke="#180803"/>
        <path d="M-6 13 18 2 45 3Q7 5 17 30Q23 40 17 48Q23 56 17 66Q7 91 45 93L18 94-6 83" fill="#220908" stroke="url(#deck-face)" stroke-width="2"/>
        <path d="M9 12Q19 8 15 16C12 22 6 18 10 15M12 21C11 31 27 36 14 47M9 84Q19 88 15 80C12 74 6 78 10 81M12 75C11 65 27 60 14 49" stroke="#ffda84"/>
        <path d="M15 36Q25 21 20 17Q18 28 15 36M15 60Q25 75 20 79Q18 68 15 60" fill="#c7862d"/>
        <use href="#deck-ruby" transform="translate(13 48) scale(.84 1.2)"/>
      </g>
      <g id="deck-scroll" fill="none" stroke-linecap="round">
        <path d="M19 4C43 11 54 2 82 6L115 6C145 6 151 -3 176 -4" stroke="url(#deck-gold)" stroke-width="1.8"/>
        <path d="M42 8Q54 2 76 6Q53 5 42 8M93 6Q115 2 132 4Q122 8 93 6" fill="#eebe68"/>
        <path d="M134 6C150 7 153 -4 165 1S166 9 161 6C158 4 162 2 163 4M176 6Q164 -3 149 3" stroke="url(#deck-face)" stroke-width="1.6"/>
        <path d="M127 8C143 7 147 4 152 4C144 9 139 9 127 8M158 7Q148 6 145 10Q151 9 158 7" fill="#bd7733"/>
      </g>
      <g id="deck-inlay" fill="none" stroke-linejoin="round">
        <path d="M125 1C148 1 157 -7 176 -7S204 1 227 1L176 8Z" fill="#1e0903"/>
        <path d="M-18 14 17 1H125C148 1 157 -7 176 -7S204 1 227 1H335L370 14" stroke="url(#deck-gold)" stroke-width="1.4"/>
        <path d="M18 2H128Q147 2 160 -2M334 2H224Q205 2 192 -2" stroke="#c7311b" stroke-width="1.5"/>
        <use href="#deck-scroll"/><use href="#deck-scroll" transform="translate(352 0) scale(-1 1)"/>
        <path d="M162 -1Q171 -1 176 -6Q181 -1 190 -1Q182 1 176 7Q170 1 162 -1Z" fill="#490b07" stroke="#c69243"/>
        <path d="M165 -1Q175 0 176 -6Q177 0 187 -1L176 6Z" fill="url(#deck-face)"/>
        <path d="M176-6 176 6 168-1Z" fill="#fff1a5" opacity=".72"/>
      </g>
    </defs>
    <g stroke-linejoin="round">
      <use href="#deck-casting" y="4" stroke="#0c0502" stroke-width="7"/>
      <use href="#deck-casting" y="3" stroke="url(#deck-wall)" stroke-width="5"/>
      <use href="#deck-casting" y=".8" stroke="#331408" stroke-width="5"/>
      <use href="#deck-casting" y="-1" stroke="url(#deck-face)" stroke-width="4" fill="url(#deck-crimson)"/>
      <use href="#deck-casting" fill="url(#deck-sheen)" stroke="url(#deck-recess)" stroke-width="3"/>
    </g>
    <g class="hud-relief">
      <use href="#deck-end"/><use href="#deck-end" transform="translate(352 0) scale(-1 1)"/>
      <use href="#deck-inlay"/><use href="#deck-inlay" transform="translate(0 96) scale(1 -1)"/>
    </g>
  </svg>`;
}

export function vessel(id, label) {
  const life = id === 'life';
  return `<div class="hud-vessel ${id}" data-ref="${id}Orb">
    <svg class="hud-metal" viewBox="-88 -68 176 136" aria-hidden="true">
      <defs>
        ${metal(id)}
        <linearGradient id="${id}-gold" x2="0" y2="1">
          <stop stop-color="#fff4b0"/><stop offset=".18" stop-color="#ffcf66"/>
          <stop offset=".39" stop-color="#a15c18"/><stop offset=".53" stop-color="#ffda76"/>
          <stop offset=".68" stop-color="#ffe5a3"/><stop offset=".85" stop-color="#b77423"/>
          <stop offset="1" stop-color="#ffcb57"/>
        </linearGradient>
        <g id="${id}-vine" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-21 -52C-44 -50 -61 -37 -66 -16Q-70 -6 -76 0L-60 0Q-60 -39 -21 -52Z" fill="#190905" stroke="url(#${id}-gold)" stroke-width="2.25"/>
          <path d="M-21 -52C-45 -46 -53 -36 -54 -29C-55 -21 -64 -21 -61 -28Q-59 -31 -58 -28M-55 -35C-64 -26 -61 -14 -70 -5" stroke="url(#${id}-face)" stroke-width="1.8"/>
          <path d="M-38 -45Q-49 -45 -56 -37Q-48 -39 -38 -45M-52 -34Q-48 -40 -43 -39Q-46 -35 -52 -34M-61 -17Q-56 -18 -57 -24Q-61 -21 -61 -17" fill="url(#${id}-gold)"/>
          <path d="M-46 -44Q-64 -36 -66 -23Q-73 -19 -68 -14Q-68 -27 -57 -35" stroke="#f6cb76" stroke-width=".85"/>
          <path d="M-61 -1Q-56 -9 -60 -13C-64 -19 -67 -10 -63 -10" stroke="#efbb54"/>
        </g>
        <g id="${id}-orbit">
          <use href="#${id}-vine"/><use href="#${id}-vine" transform="scale(1 -1)"/>
          <path d="M-66 -16Q-66 -4 -80 0Q-66 4 -66 16Q-64 5 -57 0Q-64 -5 -66 -16Z" fill="url(#${id}-recess)" stroke="url(#${id}-gold)" stroke-width="1.6"/>
          <use href="#${id}-ruby" transform="translate(-67 0) scale(1.15 1)"/>
        </g>
      </defs>
      <circle cy="4" r="59" fill="url(#${id}-wall)" stroke="#100501" stroke-width="1.7"/>
      <circle cy="2" r="58" fill="#291305" stroke="url(#${id}-wall)" stroke-width="2"/>
      <circle r="58.4" fill="url(#${id}-face)" stroke="#190902" stroke-width="1"/>
      <circle r="55.6" fill="#1b0a03" stroke="url(#${id}-recess)" stroke-width="1.6"/>
      <circle r="53.9" fill="none" stroke="url(#${id}-gold)" stroke-width="1.9" stroke-dasharray="1.25 4.04"/>
      <circle r="51.5" fill="#090301" stroke="url(#${id}-recess)" stroke-width="2"/>
      <g class="hud-relief">
        <use href="#${id}-orbit" transform="scale(${life ? 1 : -1} 1)"/>
        <path d="M-23-52Q-9-55 0-65Q9-55 23-52L0-50Z M-24 51Q-7 55 0 66Q7 55 24 51L0 49Z" fill="url(#${id}-face)" stroke="#562609"/>
        <use href="#${id}-ruby" transform="translate(0 -56) scale(.8 .92)"/>
        <use href="#${id}-ruby" transform="translate(0 56) scale(.8 .96)"/>
      </g>
    </svg>
    <div class="hud-glass">
      <canvas width="224" height="224" data-ref="${id}Canvas" aria-hidden="true"></canvas>
      <div class="hud-readout">
        <span data-ref="${id}Label">${label}</span>
        <strong data-ref="${id}Value"></strong>
        <small data-ref="${id}Max"></small>
      </div>
    </div>
    ${life ? `<svg class="hud-ward" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="50" pathLength="100" data-ref="esFill"/>
      </svg><span class="hud-ward-value poe-hidden" data-ref="esText">${glyph('shield')}<span data-ref="esValue"></span></span>` : ''}
  </div>`;
}
