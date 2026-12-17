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
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/>',
};

export function glyph(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${glyphs[name]}</svg>`;
}

export function quickTools() {
  return [
    ['inventory','背包装备','I'],['gems','技能宝石','G'],['passive','星轨天赋','P'],
    ['map','异界地图','M'],['gm','GM 面板','F9'],['settings','设置','O'],['atlas','全局地图','Tab','toggleOverlayMap'],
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
    <stop stop-color="#51497d"/><stop offset=".11" stop-color="#dcd9fa"/>
    <stop offset=".16" stop-color="#f0f6ff"/><stop offset=".28" stop-color="#8279ba"/>
    <stop offset=".45" stop-color="#38315c"/><stop offset=".53" stop-color="#18142b"/>
    <stop offset=".62" stop-color="#736aa8"/><stop offset=".78" stop-color="#c7c2f0"/>
    <stop offset=".88" stop-color="#534b80"/><stop offset="1" stop-color="#1c1733"/>
  </linearGradient>
  <linearGradient id="${id}-recess" x1=".8" y1="1" x2=".26" y2="0">
    <stop stop-color="#d8d5f7"/><stop offset=".23" stop-color="#6b639e"/>
    <stop offset=".49" stop-color="#262042"/><stop offset=".74" stop-color="#0b0917"/>
    <stop offset="1" stop-color="#4e467a"/>
  </linearGradient>
  <linearGradient id="${id}-wall">
    <stop stop-color="#0c0a18"/><stop offset=".12" stop-color="#4e467a"/>
    <stop offset=".21" stop-color="#252042"/><stop offset=".41" stop-color="#110e21"/>
    <stop offset=".49" stop-color="#685fa1"/><stop offset=".54" stop-color="#2a244a"/>
    <stop offset=".73" stop-color="#141029"/><stop offset=".93" stop-color="#484073"/>
    <stop offset="1" stop-color="#0f0c1f"/>
  </linearGradient>
  <g id="${id}-ruby">
    <path d="M0-10 8 0 0 10-8 0Z" fill="#0c0a18" stroke="#080612" stroke-width="2"/>
    <path d="M0-10 8 0 0 10-8 0Z" fill="url(#${id}-face)"/>
    <path d="M0-7 5 0 0 7-5 0Z" fill="#3b1578" stroke="#1e153d"/>
    <path d="M0-7 5 0 1 2-2-2Z" fill="#6366f1"/>
    <path d="M-5 0 0-7-2-2 0 7Z" fill="#a78bfa"/>
    <path d="M1 2 5 0 0 7-2 2Z" fill="#67e8f9"/>
    <path d="M-4-1 0-7-1-2Z" fill="#f0f9ff"/>
  </g>`;
}

// Engraving sits in the narrow margins around the five skill icons.
export function actionFrame() {
  return `<svg class="hud-frame" viewBox="-24 -12 400 120" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      ${metal('deck')}
      <path id="deck-casting" d="M-20 13 17 1H125C148 1 157 -7 176 -7S204 1 227 1H335L372 13V83L335 95H227C204 95 195 103 176 103S148 95 125 95H17L-20 83Z"/>
      <linearGradient id="deck-gold">
        <stop stop-color="#4e467a"/><stop offset=".24" stop-color="#c4b5fd"/>
        <stop offset=".43" stop-color="#7c73b8"/><stop offset=".5" stop-color="#e0f2fe"/>
        <stop offset=".6" stop-color="#7c73b8"/><stop offset=".78" stop-color="#c4b5fd"/>
        <stop offset="1" stop-color="#4e467a"/>
      </linearGradient>
      <linearGradient id="deck-crimson" x2="0" y2="1">
        <stop stop-color="#090714"/><stop offset=".07" stop-color="#2d2459"/>
        <stop offset=".15" stop-color="#1b1538"/><stop offset=".52" stop-color="#110d24"/>
        <stop offset=".66" stop-color="#0b0918"/><stop offset=".7" stop-color="#06050e"/>
        <stop offset=".76" stop-color="#171230"/><stop offset=".9" stop-color="#0c0a1a"/>
        <stop offset=".98" stop-color="#28204f"/><stop offset="1" stop-color="#090714"/>
      </linearGradient>
      <linearGradient id="deck-sheen" x2="1" y2=".28">
        <stop stop-color="#818cf8" stop-opacity=".34"/><stop offset=".32" stop-color="#312e81" stop-opacity=".08"/>
        <stop offset=".72" stop-color="#04030a" stop-opacity=".44"/><stop offset="1" stop-color="#67e8f9" stop-opacity=".28"/>
      </linearGradient>
      <g id="deck-end" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-8 14 18 2H56Q11 7 23 26Q14 35 20 48Q14 61 23 70Q11 89 56 94H18L-8 82Z" fill="url(#deck-recess)" stroke="#0d0a1a"/>
        <path d="M-6 13 18 2 45 3Q7 5 17 30Q23 40 17 48Q23 56 17 66Q7 91 45 93L18 94-6 83" fill="#120e24" stroke="url(#deck-face)" stroke-width="2"/>
        <path d="M9 12Q19 8 15 16C12 22 6 18 10 15M12 21C11 31 27 36 14 47M9 84Q19 88 15 80C12 74 6 78 10 81M12 75C11 65 27 60 14 49" stroke="#c4b5fd"/>
        <path d="M15 36Q25 21 20 17Q18 28 15 36M15 60Q25 75 20 79Q18 68 15 60" fill="#7c73b8"/>
        <use href="#deck-ruby" transform="translate(13 48) scale(.84 1.2)"/>
      </g>
      <g id="deck-scroll" fill="none" stroke-linecap="round">
        <path d="M19 4C43 11 54 2 82 6L115 6C145 6 151 -3 176 -4" stroke="url(#deck-gold)" stroke-width="1.8"/>
        <path d="M42 8Q54 2 76 6Q53 5 42 8M93 6Q115 2 132 4Q122 8 93 6" fill="#a5f3fc"/>
        <path d="M134 6C150 7 153 -4 165 1S166 9 161 6C158 4 162 2 163 4M176 6Q164 -3 149 3" stroke="url(#deck-face)" stroke-width="1.6"/>
        <path d="M127 8C143 7 147 4 152 4C144 9 139 9 127 8M158 7Q148 6 145 10Q151 9 158 7" fill="#7c73b8"/>
      </g>
      <g id="deck-inlay" fill="none" stroke-linejoin="round">
        <path d="M125 1C148 1 157 -7 176 -7S204 1 227 1L176 8Z" fill="#120e24"/>
        <path d="M-18 14 17 1H125C148 1 157 -7 176 -7S204 1 227 1H335L370 14" stroke="url(#deck-gold)" stroke-width="1.4"/>
        <path d="M18 2H128Q147 2 160 -2M334 2H224Q205 2 192 -2" stroke="#818cf8" stroke-width="1.5"/>
        <use href="#deck-scroll"/><use href="#deck-scroll" transform="translate(352 0) scale(-1 1)"/>
        <path d="M162 -1Q171 -1 176 -6Q181 -1 190 -1Q182 1 176 7Q170 1 162 -1Z" fill="#1e173a" stroke="#a5f3fc"/>
        <path d="M165 -1Q175 0 176 -6Q177 0 187 -1L176 6Z" fill="url(#deck-face)"/>
        <path d="M176-6 176 6 168-1Z" fill="#e0f2fe" opacity=".78"/>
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

export function flaskButton(kind, index) {
  const id = 'flask-' + kind;
  const key = index + 1;
  const life = kind === 'life';
  const bowl = life
    ? 'M22 18H42V23C42 30 58 29 58 49Q58 67 44 71H20Q6 67 6 49C6 29 22 30 22 23Z'
    : 'M22 18H42V24L56 37L59 49L48 68L38 72H26L16 68L5 49L8 37L22 24Z';
  const face = 'url(#' + id + '-face)';
  return `<button type="button" class="hud-flask ${kind}" data-flask="${index}" aria-keyshortcuts="${key}" aria-label="${life ? '血瓶' : '蓝瓶'}">
    <kbd>${key}</kbd>
    <svg viewBox="0 0 64 80" aria-hidden="true">
      <defs>
        ${metal(id)}
        <clipPath id="${id}-clip"><path d="${bowl}"/></clipPath>
        <radialGradient id="${id}-fluid" cx=".49" cy=".72" r=".66">
          <stop stop-color="${life ? '#ffb556' : '#9fffff'}"/>
          <stop offset=".36" stop-color="${life ? '#ff3b18' : '#00caff'}"/>
          <stop offset=".71" stop-color="${life ? '#d50022' : '#1655ed'}"/>
          <stop offset="1" stop-color="${life ? '#53031b' : '#071c70'}"/>
        </radialGradient>
        <linearGradient id="${id}-glass" x2="1" y2=".3">
          <stop stop-color="#000" stop-opacity=".8"/><stop offset=".2" stop-color="#fff" stop-opacity=".3"/>
          <stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-opacity="0"/>
          <stop offset=".92" stop-opacity=".44"/><stop offset="1" stop-color="#fff" stop-opacity=".76"/>
        </linearGradient>
      </defs>
      <path d="${bowl}" fill="#201c28" stroke="#170702" stroke-width="8"/>
      <g clip-path="url(#${id}-clip)">
        <g class="hud-dose">
          <path d="M1 30 Q14 26 32 30T63 30V78H1Z" fill="url(#${id}-fluid)"/>
          <path d="M2 30Q17 26 32 30T62 30Q34 39 2 30" fill="${life ? '#ff9684' : '#80ffff'}"/>
          <path d="M12 56Q24 68 49 48Q37 72 17 64Z" fill="#fff" opacity=".22"/>
          <g fill="#fff" opacity=".76"><circle cx="23" cy="48" r="2"/><circle cx="39" cy="40" r="1.4"/><circle cx="36" cy="58" r="1.5"/></g>
        </g>
        <path d="${bowl}" fill="url(#${id}-glass)"/>
        <path d="M14 44Q14 36 25 32L19 43Z M15 50l3-3v5Z" fill="#fff" opacity=".94"/>
        <path d="M45 32Q53 37 53 48" fill="none" stroke="#fff9d8" stroke-width="1.8" opacity=".75"/>
      </g>
      <g stroke-linejoin="round">
        <path d="${bowl}" fill="none" stroke="${face}" stroke-width="3"/>
        <path d="M20 14L18 4Q32 0 46 4L44 14Z" fill="url(#${id}-wall)" stroke="#1e0a02" stroke-width="3"/>
        <path d="M19 5Q32 1 45 5L43 8Q32 5 21 8Z" fill="${face}"/>
        <path d="M16 12Q32 9 48 12V21L40 23L32 32L24 23L16 21Z" fill="${face}" stroke="#200904" stroke-width="2.6"/>
        <path d="M18 14H46M19 20L30 22H37L45 20" fill="none" stroke="#d8e4ff" stroke-width="2"/>
        <path d="M32 13L38 20L32 27L26 20Z" fill="${life ? '#ff2a19' : '#1acaff'}" stroke="#262042" stroke-width="2"/>
        <path d="M5 46Q13 63 26 64L32 59L38 64Q51 63 59 46L55 64L46 71L45 76H19L18 71L9 64Z" fill="${face}" stroke="#120e24" stroke-width="2.4"/>
        <path d="M15 64Q32 75 49 64M21 74H43" stroke="#d8e4ff" stroke-width="1.9" fill="none"/>
        <path d="M32 62L37 68L32 74L27 68Z" fill="url(#${id}-recess)"/>
      </g>
    </svg>
    <span class="hud-flask-count"></span>
  </button>`;
}

export function vessel(id, label) {
  const life = id === 'life';
  return `<div class="hud-vessel ${id}" data-ref="${id}Orb">
    <svg class="hud-metal" viewBox="-88 -68 176 136" aria-hidden="true">
      <defs>
        ${metal(id)}
        <linearGradient id="${id}-gold" x2="0" y2="1">
          <stop stop-color="#e6e4fc"/><stop offset=".18" stop-color="#a59ee0"/>
          <stop offset=".39" stop-color="#4b4378"/><stop offset=".53" stop-color="#c7c2f0"/>
          <stop offset=".68" stop-color="#e0f2fe"/><stop offset=".85" stop-color="#6b639e"/>
          <stop offset="1" stop-color="#a59ee0"/>
        </linearGradient>
        <g id="${id}-vine" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-21 -52C-44 -50 -61 -37 -66 -16Q-70 -6 -76 0L-60 0Q-60 -39 -21 -52Z" fill="#0f0c1f" stroke="url(#${id}-gold)" stroke-width="2.25"/>
          <path d="M-21 -52C-45 -46 -53 -36 -54 -29C-55 -21 -64 -21 -61 -28Q-59 -31 -58 -28M-55 -35C-64 -26 -61 -14 -70 -5" stroke="url(#${id}-face)" stroke-width="1.8"/>
          <path d="M-38 -45Q-49 -45 -56 -37Q-48 -39 -38 -45M-52 -34Q-48 -40 -43 -39Q-46 -35 -52 -34M-61 -17Q-56 -18 -57 -24Q-61 -21 -61 -17" fill="url(#${id}-gold)"/>
          <path d="M-46 -44Q-64 -36 -66 -23Q-73 -19 -68 -14Q-68 -27 -57 -35" stroke="#c4b5fd" stroke-width=".85"/>
          <path d="M-61 -1Q-56 -9 -60 -13C-64 -19 -67 -10 -63 -10" stroke="#a5f3fc"/>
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
