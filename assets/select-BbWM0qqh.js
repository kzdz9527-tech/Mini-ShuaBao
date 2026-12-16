const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./portrait-BIrRc5Aw.js","./rolldown-runtime-P3Pd_6ND.js","./three-BwUlB-bb.js","./math-BeznQeaw.js","./formation-BJ2HbTJH.js","./models-Dr93gRH9.js","./index-BUc-f9XV.js","./index-m5UqC7Ds.css"])))=>i.map(i=>d[i]);
import{a as e,n as t,o as n,s as r,u as i}from"./formation-BJ2HbTJH.js";import{_ as a,d as o,g as s,h as c,m as l,p as u,t as d}from"./index-BUc-f9XV.js";var f={top:`M4 20V7l3-3h13l-4 4H9l-1 1v7z M13 19h6v-6`,mid:`M3 15V4h11M10 20h11V9 M4 20l6-6m4-4 6-6 M12 8l4 4-4 4-4-4z`,jungle:`M12 21C5 20 3 15 3 9c6 1 9 5 9 12Zm0 0c7-1 9-6 9-12-6 1-9 5-9 12Zm0-9L9 7l3-5 3 5z`,carry:`M20 4v13l-3 3H4l4-4h7l1-1V8z M5 11V5h6`,support:`M12 21C6 18 4 14 4 6l8-3 8 3c0 8-2 12-8 15Z M12 7v8m-4-4h8`,easy:`m12 4 3 4-3 4-3-4z M4 18l8-4 8 4`,normal:`m12 2 3 4-3 4-3-4z M4 15l8-4 8 4 M4 20l8-4 8 4`,hard:`m12 1 2.5 3L12 7 9.5 4z M4 12l8-4 8 4 M4 16.5l8-4 8 4 M4 21l8-4 8 4`,pose:`m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z`,walk:`M6 14c-2-3-2-8 1-8s3 5 2 8zm0 3h3v3H6z M15 10c-1-3-1-8 2-8s3 5 1 8zm0 3h3v3h-3z`,run:`M3 6h6m-8 6h7m-5 6h6 M12 4l9 8-9 8 3-8z`,attack:`M3 17 17 3l4 0 0 4L7 21 M6 12l6 6 M8 16l-5 5`};function p(e){return`<svg class="pick-mark" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${f[e]}"/></svg>`}function m(e,t,n,r,i,a,o){let c=Object.keys(r),l=e=>p(e)+`<span>`+r[e]+`</span>`;e.innerHTML=`
    ${t===`motion`?``:`<label for="${t}">${n}</label>`}
    <button id="${t}" type="button" class="pick-trigger" role="combobox" aria-label="${n}"
      aria-expanded="false" aria-haspopup="listbox" aria-controls="${t}-menu"></button>
    <div id="${t}-menu" class="pick-menu" role="listbox" aria-label="${n}" hidden>
      ${c.map(e=>`<button type="button" tabindex="-1" role="option" id="${t}-${e}" value="${e}">
        ${l(e)}${s(`check`)}</button>`).join(``)}
    </div>`;let u=e.querySelector(`.pick-trigger`),d=e.querySelector(`.pick-menu`),f=Array.from(d.querySelectorAll(`button`)),m={signal:o},h=0,g=``,_=0;function v(e){if(u.value!==e){u.value=e,u.innerHTML=l(e)+s(`chevron`);for(let t of f)t.setAttribute(`aria-selected`,String(t.value===e))}}function y(e){f[h].removeAttribute(`data-active`),h=Math.max(0,Math.min(e,c.length-1));let t=f[h];t.setAttribute(`data-active`,``),u.setAttribute(`aria-activedescendant`,t.id);let n=t.offsetTop,r=n+t.offsetHeight;n<d.scrollTop?d.scrollTop=n:r>d.scrollTop+d.clientHeight&&(d.scrollTop=r-d.clientHeight)}function b(){u.focus({preventScroll:!0}),u.setAttribute(`aria-expanded`,`true`),d.hidden=!1,y(f.findIndex(e=>e.value===u.value))}function x(){d.hidden||(d.hidden=!0,u.setAttribute(`aria-expanded`,`false`),u.removeAttribute(`aria-activedescendant`),g=``)}function S(e){x(),v(c[e]),a(c[e])}return v(i),u.addEventListener(`click`,()=>d.hidden?b():x(),m),f.forEach((e,t)=>{e.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&t!==h&&y(t)},m),e.addEventListener(`click`,()=>{S(t),u.focus({preventScroll:!0})},m)}),d.addEventListener(`pointerdown`,e=>e.preventDefault(),m),u.addEventListener(`keydown`,e=>{if(e.key===`Escape`&&d.hidden)return;if(e.stopPropagation(),e.key===`Tab`){d.hidden||S(h);return}if(e.metaKey||e.ctrlKey)return;let t=e.key;if(t===`Enter`||t===` `)e.preventDefault(),e.repeat||(d.hidden?u:f[h]).click();else if(t===`Escape`)e.preventDefault(),x();else if([`ArrowDown`,`ArrowUp`,`Home`,`End`].includes(t)){e.preventDefault();let n=d.hidden;n&&b(),t===`Home`||t===`End`?y(t===`Home`?0:f.length-1):n||y(h+(t===`ArrowDown`?1:-1))}else if(!e.altKey&&t.length===1){e.preventDefault(),d.hidden&&b();let n=t.toLowerCase();g=e.timeStamp-_<650&&g!==n?g+n:n,_=e.timeStamp;for(let e=0;e<c.length;e++){let t=(h+e+Number(g.length===1))%c.length;if(r[c[t]].toLowerCase().startsWith(g)){y(t);break}}}},m),document.addEventListener(`pointerdown`,t=>{e.contains(t.target)||x()},m),u.addEventListener(`blur`,x,m),window.addEventListener(`blur`,x,m),window.addEventListener(`resize`,x,m),v}var h={pose:`Idle`,walk:`Walk`,run:`Run`,attack:`Attack`},g={top:`Upper lane`,mid:`Crossing`,jungle:`Gardens`,carry:`Lower carry`,support:`Lower support`},_={easy:`Easy`,normal:`Normal`,hard:`Hard`},v={sola:`Dawn lancer`,vesk:`Emberwright`,kiri:`Storm scout`,orro:`Bell keeper`,vela:`Eclipse weaver`,pip:`Siege engineer`,rook:`Star navigator`,ossa:`Temple guard`,luma:`Shinobi medic`,nix:`Spire prowler`},y={sola:`Glide over a low wall and spend the stored sunlight on your next strike.`,vesk:`Leap into a crowd, stun the front line and hold your ground behind a shield of embers.`,kiri:`Send a gust around a corner, then vault the wall to finish the chase.`,orro:`Drop a sky bell into the lane, then spread your wings and sweep over a wall.`,vela:`Draw enemies into orbit and catch them on the return of your ring.`,pip:`Trap a narrow path and close the escape route with a barrage of flares.`,rook:`Find hidden enemies, then draw a line through their ranks from a safe distance.`,ossa:`Lead the charge with twin drums. Shield your squad while they catch up.`,luma:`Bind enemies with silk and send paper swallows to heal your team.`,nix:`Slip across rooftops, vanish under a veil and single out a rival.`},b=e=>`./art/start/${e}.webp`;const rosterOrder=Object.keys(g).flatMap(role=>r.filter(id=>t[id]===role));
function x(e){let n=e.id&&r.includes(e.id)?e.id:`sola`,i=e.lane;return{id:n,slot:i===`bottom`?e.role===`support`?`support`:`carry`:i===`jungle`||i===`mid`||i===`top`?i:t[n],rank:e.difficulty===`easy`||e.difficulty===`hard`?e.difficulty:`normal`}}var S=class{root;options;motion=`pose`;displaySlot;displayMotion;current;preview;closed=!1;paused=!1;ticket=0;active;handlers=new AbortController;find=e=>this.root.querySelector(e);constructor(e,t,i,f=!0){this.root=e,this.options=i,this.current=x(t);this.pool=t?.theme==="palma";let{slot:p,rank:v}=this.current;e.innerHTML=`<div class="sky-draft">
       <div class="sky-distant" aria-hidden="true"></div>${l(20)}
       <header class="pick-head">${a(`home`,`Back to title`,`back`)}<h2><span>Choose your </span>Pilot</h2>
         <div class="pick-arena" role="group" aria-label="Level theme">
           <button type="button" data-arena="aster"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 19 8 8l4 7 4-6 6 10H2ZM11 6l2-4 2 4-2 3Z"/></svg>Aster Reach</button>
           <button type="button" data-arena="palma"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14V6a3 3 0 0 1 6 0m3 8V6a3 3 0 0 1 6 0M5 8h9m-9 4h9M2 16q2 2 5 0t5 0 5 0 5 0M2 20q2 2 5 0t5 0 5 0 5 0"/></svg>Hotel Palma</button>
           <select aria-label="Level theme"><option value="aster">Aster Reach</option><option value="palma">Hotel Palma</option></select>
         </div>
         <div class="pick-mini"></div>
         ${u(i.muted)}</header>
       <div class="pick-body">
         <div class="pick-view">
            <div class="pick-astrolabe" aria-hidden="true"><i></i><i></i><i></i></div>
            <div class="pick-wash"></div>
            <div class="pick-photo"><img alt="" draggable="false"></div>
            <canvas id="fitting" tabindex="0" aria-label="Rotate the selected Pilot by dragging or using arrow keys"></canvas>
            <div class="pick-trial" role="group" aria-label="Preview motion">
               ${Object.entries(h).map(([e,t])=>`<button type="button" data-motion="${e}" aria-pressed="${e===`pose`}">${t}</button>`).join(``)}
            </div>
            <span class="pick-motion">${s(`turn`)}<span>Drag to turn</span></span>
         </div>
         <nav class="pick-list" aria-label="Pilots">
            ${rosterOrder.map(e=>`<button data-pilot="${e}" type="button" aria-label="Choose ${n[e].name}"><i><img src="${b(e)}" draggable="false" alt=""></i><span>${n[e].name}</span></button>`).join(``)}
         </nav>
         <section class="pick-about">
           <div class="pick-name" aria-live="polite"><h3></h3><p></p></div>
           <div class="pick-tools" role="group" aria-label="Preview abilities"></div>
           <div class="pick-copy" aria-live="polite"><b></b><p></p></div>
         </section>
       </div>
       <footer class="pick-tail">
         <div class="pick-field pick-slot"></div>
         <div class="pick-field pick-rank"></div>
         ${c(`Start match`,`launch`)}
       </footer>
    </div>`;let y={signal:this.handlers.signal};this.displaySlot=m(this.find(`.pick-slot`),`slot`,`Position`,g,p,e=>{this.current.slot=e},y.signal),m(this.find(`.pick-rank`),`rank`,`Bot difficulty`,_,v,e=>{this.current.rank=e},y.signal),this.displayMotion=m(this.find(`.pick-mini`),`motion`,`Preview motion`,h,this.motion,e=>this.setMotion(e),y.signal),this.find(`.pick-list`).addEventListener(`click`,e=>{let t=e.target.closest(`button`)?.dataset.pilot;t&&t!==this.current.id?this.show(t):t&&this.find(`.pick-view`).classList.contains(`still`)&&this.fit(t)},y),this.find(`.pick-trial`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-motion]`)?.dataset.motion;t&&Object.hasOwn(h,t)&&this.setMotion(t)},y),this.find(`.pick-tools`).addEventListener(`click`,e=>{let t=e.target.closest(`button`)?.dataset.move;t&&this.move(t)},y),window.addEventListener(`resize`,()=>this.reveal(),y),setupArena(this,y),f&&!i.saving&&!o()&&setTimeout(()=>this.prime(),1120);let S=this.find(`#fitting`),C=!1,w=()=>d(async()=>{let{Fitting:e}=await import(`./portrait-BIrRc5Aw.js`).then(e=>e.n);return{Fitting:e}},__vite__mapDeps([0,1,2,3,4,5,6,7]),import.meta.url).then(({Fitting:e})=>{this.closed||C||this.preview||(this.preview=new e(S,this.options.reduced),this.preview.sleep(this.paused),this.fit(this.current.id))}).catch(e=>this.fallback(e));S.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),C=!0,this.ticket++,this.find(`.pick-view`).classList.add(`context-lost`),this.preview?.dispose(),this.preview=void 0},y),S.addEventListener(`webglcontextrestored`,()=>{C=!1,w()},y),w()}prime(){let t=()=>!this.closed&&!this.options.saving&&!document.hidden&&!o();t()&&e(t)}fallback(e){this.closed||(this.find(`.pick-view`).classList.add(`still`),this.find(`.pick-motion span`).textContent=`Pilot portrait`,console.warn(`Preview unavailable`,e))}fit(e){if(!this.preview)return;let t=++this.ticket;this.find(`.pick-view`).classList.remove(`still`),this.find(`.pick-motion span`).textContent=`Drag to turn`,this.preview.choose(e,this.pool).then(()=>{this.closed||t!==this.ticket||(this.find(`.pick-view`).classList.remove(`context-lost`),this.preview?.motion(this.motion),this.active&&this.preview?.perform(this.active))}).catch(e=>{t===this.ticket&&this.fallback(e)})}reveal(){let e=this.find(`.pick-list`);(e.scrollWidth>e.clientWidth||e.scrollHeight>e.clientHeight)&&this.find(`[data-pilot][aria-pressed=true]`).scrollIntoView({block:`nearest`,inline:`nearest`})}show(e,a=!1){this.current.id=e,this.active=void 0,a||(this.current.slot=t[e]);let o=n[e];this.displaySlot(this.current.slot);for(let t of this.root.querySelectorAll(`[data-pilot]`))t.setAttribute(`aria-pressed`,String(t.dataset.pilot===e));this.find(`.sky-draft`).style.setProperty(`--pilot-light`,[`#ffc76d`,`#ff9867`,`#85f5d6`,`#96d8ff`,`#debdff`,`#ffcd71`,`#82ebff`,`#88ead6`,`#ffafc4`,`#d6b6ff`][r.indexOf(e)]??o.light),this.find(`.pick-name h3`).textContent=o.name,this.find(`.pick-name p`).textContent=this.pool?palmaNames[e]:v[e]??o.title,this.find(`.pick-copy b`).textContent=``,this.find(`.pick-copy p`).textContent=y[e]??o.desc,this.find(`.pick-copy`).scrollTop=0,this.find(`.pick-photo img`).src=this.pool?"./art/palma/"+e+".webp":b(e),this.find(`.pick-tools`).innerHTML=i.map((t,n)=>`<button data-move="${t}" aria-label="Preview ${o.skills[t].name}" aria-pressed="false" type="button">
      <i style="background-position:${n*100/3}% ${r.indexOf(e)%10*100/9}%;${o.family?"background-image:url(./art/start/flight.webp)":""}"></i><b>${t}</b></button>`).join(``),this.reveal(),this.fit(e)}setMotion(e){this.motion=e,this.active=void 0,this.displayMotion(e);for(let t of this.root.querySelectorAll(`[data-motion]`))t.setAttribute(`aria-pressed`,String(t.dataset.motion===e));for(let e of this.root.querySelectorAll(`[data-move]`))e.setAttribute(`aria-pressed`,`false`);this.find(`.pick-copy b`).textContent=``,this.find(`.pick-copy p`).textContent=y[this.current.id]??n[this.current.id].desc,this.find(`.pick-copy`).scrollTop=0,this.preview?.motion(e)}move(e){let t=n[this.current.id].skills[e];this.active=e;for(let t of this.root.querySelectorAll(`[data-move]`))t.setAttribute(`aria-pressed`,String(t.dataset.move===e));this.find(`.pick-copy b`).textContent=t.name,this.find(`.pick-copy p`).textContent=t.desc,this.find(`.pick-copy`).scrollTop=0,this.find(`.pick-view`).classList.contains(`still`)?this.fit(this.current.id):this.preview?.perform(e)}key(e){
 if(e.target.closest?.('.pick-arena')){
   if(e.target.matches('button')&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();
     const option=this.find(e.key==='ArrowLeft'?'[data-arena="aster"]':'[data-arena="palma"]');
     option.focus();option.click();
   }
   return;
 }
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;let t=e.key.toUpperCase();i.includes(t)&&(e.preventDefault(),this.move(t)),(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),this.show(rosterOrder[(rosterOrder.indexOf(this.current.id)+(e.key===`ArrowLeft`?-1:1)+r.length)%r.length]),e.target.closest(`[data-pilot]`)&&this.find(`[data-pilot][aria-pressed=true]`).focus({preventScroll:!0}))}selection(){let{id:e,slot:t,rank:n}=this.current;return{id:e,theme:this.pool?"palma":"aster",difficulty:n,...t===`support`||t===`carry`?{lane:`bottom`,role:t}:{lane:t}}}pause(e){this.paused=e,this.preview?.sleep(e)}update(e){this.options=e,this.preview?.setMotion(e.reduced)}destroy(){this.closed=!0,this.handlers.abort(),this.ticket++,this.preview?.dispose(),this.preview=void 0}};export{S as Select};
// The draft choice stays local until Start match. A suspended match keeps
// its original arena even if the player previews a different collection.
const palmaNames = {
  sola: 'Pool Patrol',
  vesk: 'Garden Club',
  kiri: 'Paddle Club',
  orro: 'Marina Captain',
  vela: 'Citrus Terrace',
  pip: 'Snorkel Club',
  rook: 'Concierge',
  ossa: 'Longboard',
  luma: 'Hibiscus',
  nix: 'Night Swim',
  tor: 'Bell Captain',
  brin: 'Reef Dive',
  senn: 'Sunset Lounge',
  eira: 'Day Spa',
  tarn: 'Racquet Club',
  ibis: 'Room Service',
  fen: 'Ice Pop Cart',
  quin: 'Flying Disc',
  muir: 'Beach Patrol',
  rue: 'Watermelon',
};
function showArena(draft) {
  const pool = draft.pool;
  draft.find('.sky-draft').classList.toggle('palma', pool);
  for (const option of draft.root.querySelectorAll('[data-arena]'))
    option.setAttribute('aria-pressed', String((option.dataset.arena === 'palma') === pool));
  draft.find('.pick-arena select').value = pool ? 'palma' : 'aster';
  for (const img of draft.root.querySelectorAll('[data-pilot] img')) {
    const id = img.closest('button').dataset.pilot;
    img.src = pool ? './art/palma/' + id + '.webp' : b(id);
  }
  draft.show(draft.current.id, true);
}
function setupArena(draft, events) {
  const options = draft.find('.pick-arena');
  function change(key) {
    if (!key || draft.pool === (key === 'palma')) return;
    draft.pool = key === 'palma';
    showArena(draft);
  }
  options.addEventListener('click', (event) => change(event.target.closest('button')?.dataset.arena), events);
  options.addEventListener('change', (event) => change(event.target.value), events);
  showArena(draft);
}
