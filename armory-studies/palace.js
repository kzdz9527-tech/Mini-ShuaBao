// Two additional studies. The scene and item art are supplied by the game.
export const variants = {
  azure:['#061935','#102f57','#123366','#1053ad','#65d4ff','#e1faff','#c0dcf9','#366892','#96cdf6','#31efff'],
  ink:['#0d0e10','#222125','#1b191a','#635745','#d9be73','#fff2c9','#efe9da','#685d4c','#dac180','#fff0ad']
};

const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const radial=(n,d)=>many(n,i=>`<g transform="rotate(${i*360/n})">${d}</g>`);
const mirror=art=>art+`<g transform="scale(-1 1)">${art}</g>`;
const star=(x,y,n)=>`<path fill="currentColor" transform="translate(${x} ${y}) scale(${n})" d="M0-1Q.06-.065 1 0Q.06.065 0 1Q-.06.065-1 0Q-.06-.065 0-1"/>`;
const gradients=`
<linearGradient id="l"><stop stop-color="#ffe2a5" stop-opacity="0"/><stop offset=".27" stop-color="#e9b879"/><stop offset=".52" stop-color="#fffae4"/><stop offset=".71" stop-color="#e9c977"/><stop offset="1" stop-color="#d89a57" stop-opacity="0"/></linearGradient>
<linearGradient id="ice" x2=".2" y2="1"><stop stop-color="#66e6ff"/><stop offset=".4" stop-color="#195ddb"/><stop offset=".63" stop-color="#00297b"/><stop offset="1" stop-color="#49fcff"/></linearGradient>
<linearGradient id="brass" x2=".2" y2="1"><stop stop-color="#fff5c3"/><stop offset=".4" stop-color="#b79759"/><stop offset=".63" stop-color="#fff1bc"/><stop offset="1" stop-color="#7e5d38"/></linearGradient>
<radialGradient id="a"><stop stop-color="#f8ffff"/><stop offset=".11" stop-color="#20e7ff"/><stop offset=".36" stop-color="#0673ff" stop-opacity=".85"/><stop offset="1" stop-color="#1643ff" stop-opacity="0"/></radialGradient>
<radialGradient id="sun"><stop stop-color="#fffff8"/><stop offset=".16" stop-color="#ffdd91"/><stop offset=".51" stop-color="#d99741" stop-opacity=".39"/><stop offset="1" stop-color="#ffc376" stop-opacity="0"/></radialGradient>
<linearGradient id="beam"><stop stop-color="#15dcff" stop-opacity="0"/><stop offset=".4" stop-color="#88f8ff"/><stop offset=".5" stop-color="#fff"/><stop offset=".6" stop-color="#88f8ff"/><stop offset="1" stop-color="#15dcff" stop-opacity="0"/></linearGradient>`;
function svg(vb,art,stretch=false) {
  return 'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="${stretch?'none':'xMidYMid meet'}"><defs>${gradients}</defs>${art}</svg>`)+'")';
}

const diamond=`<ellipse rx="39" ry="33" fill="url(#a)"/>
  <path d="M0-21 22 1 0 23-22 1Z" stroke="#317fff" stroke-width="2" fill="#072688"/>
  <path d="M0-19 19 1 0 21-19 1Z" stroke="#64eaff" stroke-width=".7" fill="url(#ice)"/>
  <path d="M0-19 0-8-18 1Z" fill="#2575fe"/><path d="M0-19 19 1 0-8Z" fill="#79deff"/>
  <path d="M0-8 12 1 0 19-12 1Z" fill="#0051ee"/><path d="M0-8 12 1 0 19Z" fill="#092ba0"/>
  <path d="M-19 1 0 19-7 2Z" fill="#1965ea"/><path d="M19 1 0 19 7 2Z" fill="#267dfc"/>
  <path d="M0-10 8 1 0 14-8 1Z" fill="url(#a)"/>
  <ellipse cy="2" rx="18" ry="15" fill="url(#a)"/><path d="M-92 2 0 1 92 2 0 3Z" fill="url(#beam)"/>
  <g color="#f0ffff">${star(0,2,6)}${star(-9,-8,2.4)}${star(14,-6,2)}</g>`;
const cloud=`<g fill="none" stroke="#edc989" stroke-width="1.1">
 <path d="M4 23Q44 32 67 15C106-14 40-17 55 2C66 12 84-3 72-4C96-7 78 21 9 10Q-6 7-11-3"/>
 <path d="M38 43Q74 33 104 8C136-15 162-4 148 6C136 14 114 4 136 0C125 5 145 6 140 2C117-4 97 26 70 31"/>
 <path d="M71 32C152 13 150 56 202 12Q167 33 141 21Q170 25 193-10"/>
 <path d="M-5 33Q24 14 53 24Q6 35 33 47"/>
 </g>`;
const orbit=`<g fill="none" stroke="currentColor" stroke-width="1">
 <circle r="91" stroke-width="2"/><circle r="87"/><circle r="78" stroke-dasharray=".7 3.4" stroke-width="3"/><circle r="70"/>
 ${radial(12,'<path d="M0-96 4-87 0-78-4-87Z" fill="currentColor"/><path d="M0-70V-55L-4-49 0-45 4-49 0-55"/>')}
 <path d="M-64-37H64L0 74ZM-64 37H64L0-74Z"/><circle r="42"/>
 ${radial(8,'<path d="M0-60 8-24 0-9-8-24Z" fill="currentColor" fill-opacity=".12"/><path d="M0-60V-9"/>')}
 <path d="M-19 0 0-24 19 0 0 24Z" fill="currentColor"/></g>`;
const lattice=`<g fill="none" stroke="currentColor">
  <path d="M0-101 101 0 0 101-101 0ZM0-91 91 0 0 91-91 0ZM0-51 45 0 0 51-45 0Z" stroke-width="1.5"/>
  ${radial(4,'<path d="M0-84 27-43 0-17-27-43Z M0-84V-54L-30-13-52-26-26-52ZM-6-88 0-96 6-88 0-81Z" fill="currentColor" fill-opacity=".15"/><path d="M-5-53 0-68 5-53 0-45Z" fill="currentColor"/>')}
  <circle r="66" stroke-dasharray=".8 5" stroke-width="2.5"/><circle r="73"/><circle r="75"/>
  ${star(0,0,29)}
 </g>`;
const corners={
  azure:`<path d="M1 63V1H63L47 4H24L4 24V47Z" fill="url(#ice)" stroke="#82cdff"/><path d="M1 13 13 1 26 13 13 26Z" fill="#0b2856" stroke="#f9da91"/><path d="M5 13 13 4 21 13 13 22Z" fill="url(#ice)"/><circle cx="13" cy="13" r="13" fill="url(#a)"/>`,
  ink:`<g fill="none" stroke="url(#brass)"><path d="M1 62V1H62M5 41V5H41M29 5 5 29" stroke-width="2"/><path d="M41 3Q13 10 3 41" stroke-width="3"/><path d="M24 7 7 24V7Z" fill="#eee7d7"/><path d="M4 8 8 4 12 8 8 12Z" fill="#151313"/></g>`
};
function landscape(blue) {
 const range = many(3,i=>`<path transform="translate(0 ${i*19-9})" d="M-280 85V-15L-178 -56-149 -43-127 -55-112 -30-99 -41-61 -25-39 -5 0 -12 32 1 48 -22 80 -42 104 -23 135 -55 150 -40 181 -52 195 -39 239 -68 280 -25V85Z" fill="${['#417fc2','#1b539d','#0d336e'][i]}" opacity=".77"/>`);
 const spires=mirror(many(10,i=>`<path transform="translate(${56+i*21} ${10+Math.cos(i*53)*22})" d="M-12 72V0L-14-6H-8L-5-18 -4-19 -3-29 0-52 3-29 6-18 7-6 14-6 11 0V72Z" fill="#0a2351"/><path d="M${55+i*21} ${3+Math.cos(i*53)*22}v7" stroke="#94e9ff"/>`));
 const machine=mirror(`<path d="M100-125V125H270V-125Z" fill="#151417"/><path d="M122-125V125H134V-125M162-125V125H250V-125" fill="#242327" stroke="#876644"/><path d="M135-125V125M159-125V125" stroke="#c3a674" stroke-width="1.6"/>
  <path d="M151-125V12L145 33 139 12V-125" fill="#eee8d7" opacity=".8"/><path d="M145-102V12" stroke="#4b453f"/>
  <path d="M225-125V-48L192-68 163-74 160-125" fill="#434040" stroke="#b49462"/>
  <g transform="translate(200 -63) scale(.43)" color="#9d7c47" opacity=".6">${orbit}</g>`);
 const bg=blue ? `
 <rect x="-270" y="-125" width="540" height="250" fill="#0a2663"/>
 <ellipse cy="-19" rx="308" ry="169" fill="url(#a)"/>
 <g opacity=".8">${range}</g>${spires}
 <ellipse cy="-27" rx="105" ry="133" fill="url(#a)" opacity=".8"/>
 <g color="#84eeff" opacity=".8" transform="translate(0 -14) scale(.98)">${lattice}</g>
 <g transform="translate(0 -110)" opacity=".7">${mirror('<g transform="translate(100 0)">'+cloud+'</g>')}</g>
 <g color="#98ebff">${many(48,i=>star(Math.sin(i*8)*234,Math.cos(i*82)*92-13,i%6?1.35:4))}</g>
 <path d="M-260 63H260V125H-260Z" fill="#051c3c" opacity=".7"/>` : `
 <rect x="-270" y="-125" width="540" height="250" fill="#211e20"/>${machine}
 <circle cy="-12" r="123" fill="#100f11" stroke="#b09b78" stroke-width="6"/><circle cy="-12" r="112" fill="#29262a" stroke="#e9e3da" stroke-width="1"/>
 <circle cy="-12" r="97" fill="url(#sun)" opacity=".52"/>
 <g transform="translate(0 -12) scale(1.16)" color="#bda469">${orbit}</g>
 <g color="#fff4cf">${many(23,i=>star(Math.sin(i*8)*111,Math.cos(i*82)*84-13,i%6?1:4))}</g>
 <path d="M-270 70H270V125H-270Z" fill="#121113" opacity=".92"/>`;
 return svg('-270 -125 540 250',bg+`
  <ellipse rx="162" ry="34" cy="83" fill="url(#${blue?'a':'sun'})"/>
  <g stroke="${blue?'#6cdeff':'#efd891'}">
  <ellipse cy="83" rx="104" ry="17" fill="${blue?'#082968':'#1c1c20'}"/><ellipse cy="79" rx="104" ry="16" fill="none"/>
  <ellipse cy="77" rx="96" ry="14" fill="${blue?'#104692':'#403a33'}"/><ellipse cy="77" rx="87" ry="12" fill="url(#${blue?'a':'sun'})" stroke-width="3" stroke-dasharray="1 6"/>
  <ellipse cy="77" rx="72" ry="10" fill="none"/></g>
  <g color="${blue?'#4ef1ff':'#fff4c2'}">${star(-87,83,7)}${star(87,83,7)}${star(0,97,5)}</g>`,true);
}
export function palaceArt(key){
 const blue=key==='azure';
 const crest=svg('-130 -25 260 50',blue?
    `<path d="M-130 1H130" stroke="url(#l)"/>
    ${mirror('<g transform="translate(23 -10) scale(.49)" opacity=".9">'+cloud+'</g>')}${diamond}`:
    `<g fill="none" stroke="url(#brass)">${mirror('<path d="M19-4H64L74 0H120M19 4H60L70 0M38-7H100M38 7H100"/><path d="M22 0 33-4 49 0 33 4Z" fill="#ede3c8"/>')}</g>
     <g color="#faeac3" transform="scale(.25)">${orbit}</g><path fill="#f3eadc" d="M0-18 7 0 0 18-7 0Z"/><path fill="#171212" d="M0-8 3 0 0 8-3 0Z"/>`);
 const sigil=svg('-105 -105 210 210',`<g color="${blue?'#8ddfff':'#ebd396'}">${blue?lattice:orbit}</g>`);
 const edge=svg('0 0 64 64',corners[key]);
 return [crest,edge,sigil,landscape(blue)];
}
export function detail(key){
 const blue=key==='azure';
 const banner=svg('0 0 540 118',blue?
   `<g transform="translate(270 0)" opacity=".71">${mirror('<g transform="translate(90 18) rotate(-8)">'+cloud+'</g>')}</g>
   <g color="#d2f6ff">${many(23,i=>star(Math.abs(Math.cos(i*51))*538,Math.sin(i*3)*49+58,i%6?1:3.5))}</g>`:
   `<g color="#e5c28c" transform="translate(60 50) scale(1.45)">${orbit}</g><g color="#cca164" transform="translate(480 50) scale(1.45)">${orbit}</g>`);
 document.documentElement.style.setProperty('--s-banner',banner);
}
