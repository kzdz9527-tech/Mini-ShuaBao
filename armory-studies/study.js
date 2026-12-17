// Design study only. No imports in the live game.
import { variants, palaceArt, detail } from './palace.js';
const defs = {
  ...variants,
  violet: ['#080711','#181129','#2e1b4e','#6e389e','#ba76ff','#eddcff','#d8c5ed','#604879','#ba98ed','#b38bff'],
  grove: ['#05120f','#0d281f','#164937','#147553','#42e0a1','#fff0ad','#dfe7c8','#6b6334','#ceaa57','#7afaab'],
  frost: ['#060f1e','#102338','#133d61','#236a9a','#72ddff','#ecfdff','#c6e2fc','#3a6282','#a5d7ee','#88e9ff'],
  solar: ['#d3bf97','#f9ecc9','#20405b','#395f85','#ffdb82','#fff5cd','#392717','#ab8655','#c59747','#ffcd57'],
};

const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const radial=(n,mark)=>many(n,i=>`<g transform="rotate(${i*360/n})">${mark}</g>`);
const reflect=mark=>mark+`<g transform="scale(-1 1)">${mark}</g>`;
const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.1-.1.7 0Q.1.1 0 1Q-.1.1-.7 0Q-.1-.1 0-1" fill="currentColor"/>`;
const leaf='<path d="M0 0Q-10-10 0-26Q10-10 0 0M0-2V-21" fill="currentColor" fill-opacity=".52" stroke="currentColor"/>';
const crystal='<path d="M0-82 14-50 0-12-14-50Z M0-82V-12M-14-50 0-60 14-50" fill="currentColor" fill-opacity=".18"/>';
const symbols={
  violet:`<circle r="82"/><circle r="74" stroke-dasharray="1 5" stroke-width="4"/><circle r="68"/>
    ${radial(4,'<path d="M0-100 10-76 0-53-10-76Z" fill="currentColor" fill-opacity=".5"/>')}
    <path d="M-46-45Q-48 21 0 38Q48 21 46-45A57 57 0 1 1-46-45Z" fill="currentColor" fill-opacity=".4"/>
    <path d="M-15-16 0-53 15-16 0 23Z M0-53V23M-15-16H15"/>
    ${star(-31,-41,10)}${star(30,-29,7)}${star(0,-15,14)}`,
  grove:`<circle r="85"/><circle r="80" stroke-dasharray="1 6" stroke-width="3"/>
    ${reflect(`<path d="M0-74C-15-18-8 8-59-22Q-42 9-14 8Q-4 30-42 59Q-13 51 0 36" fill="currentColor" fill-opacity=".34"/>
      <path d="M0 18Q-22-14-52-45M-5-5Q-11-46-40-60M0 34Q-3 55-16 66M0 39Q-20 54-57 43M-11 7Q-34 25-64 17" stroke-width="3"/>
      ${many(9,i=>`<g transform="rotate(${-74+i*17}) translate(0 -57) scale(.8)">${leaf}</g>`)}
      ${many(7,i=>`<g transform="rotate(${198+i*15}) translate(0 -83) rotate(60) scale(.7)">${leaf}</g>`)}`)}
    <path d="M-8 19 0 6 8 19 0 34Z" fill="currentColor"/>`,
  frost:`<circle r="77"/>${radial(6,crystal+'<path d="M-30-63 0-40 30-63M-24-47 0-28 24-47M0-83V-100" stroke-width="3"/><path d="M0-99 4-89 0-83-4-89Z" fill="currentColor"/>')}${star(0,0,21)}`,
  solar:`<circle r="76"/><circle r="70" stroke-width="3"/><circle r="39"/>
    ${radial(12,'<path d="M0-98 8-64 0-43-8-64Z" fill="currentColor" fill-opacity=".23"/><path d="M0-44C-36-80-66-25 0-34Q60-44 0-44" />')}
    ${radial(8,'<path d="M-6-15 0-35 6-15 0 0Z" fill="currentColor" fill-opacity=".65"/>')}<circle r="11" fill="currentColor"/>`
};
function art(key, c) {
  const [base, inset, shade,lit,accent,bright,ink,line,metal,glow]=c;
  const svg=(vb,body)=>'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="${vb.startsWith('-108')?'xMidYMid meet':'none'}" color="${metal}">
  <defs>
    <linearGradient id="m" x2="0" y2="1"><stop stop-color="${bright}"/><stop offset=".34" stop-color="${metal}"/><stop offset=".48" stop-color="${bright}"/><stop offset=".74" stop-color="${line}"/><stop offset="1" stop-color="${metal}"/></linearGradient>
    <radialGradient id="h"><stop stop-color="${bright}"/><stop offset=".32" stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="${shade}"/><stop offset=".54" stop-color="${lit}"/><stop offset="1" stop-color="#08101d"/></linearGradient>
    <linearGradient id="g" x2="0" y2="1"><stop stop-color="${base}"/><stop offset=".36" stop-color="${glow}"/><stop offset=".73" stop-color="${lit}"/><stop offset="1" stop-color="${bright}"/></linearGradient>
  </defs>${body}</svg>`)+'")';
  const wings={
    violet:'<path d="M13 1Q46-5 60-19L54-8 104-14 78-3 94-2 42 5 54 13 16 6Z" fill="url(#m)"/><path d="M25 1 84-10 55-2 29 1 55 3 35 4Z" fill="#281244"/><path d="M37 3V14M64 2V9"/>'+star(37,13,5)+star(64,9,3),
    grove:`<path d="M10 8 Q60-16 112 4M14 6Q43 23 72-1Q95-20 102-4" stroke-width="1.7"/>${many(6,i=>`<g transform="translate(${24+12*i} ${2-5*Math.sin(i*.65)}) rotate(${i%2?124:41}) scale(${.87-i*.083})">${leaf}</g>`)}`,
    frost:'<path d="M6 4 41-21 36-9 85-18 54-6 114-4 60 2 64 6 32 7 38 14Z" fill="url(#m)"/><path d="M16 3 64-12 37 0 81-3 45 4Z" fill="#147caf"/><path d="M26 5 33 20 34 8 52 13 43 4Z" fill="#a2e8ff"/>',
    solar:'<path d="M6 0C48-27 53 24 95-7C61 31 44-1 16 9Q32 5 52 15Q30-4 16 3L58-16 38-1Z" fill="url(#m)"/><path d="M21 5Q64-15 108 1M63-3Q93 16 109 1" stroke-width="1.6"/>'+star(78,-7,7),
  };
  const crest=svg('-130 -25 260 50',`<g stroke="url(#m)" fill="none">${reflect(wings[key])}</g>
    <circle r="24" fill="url(#h)" opacity=".55"/>
    <g transform="scale(.25)" stroke="${bright}" color="${bright}" fill="none" stroke-width="4">${symbols[key]}</g>
    <path d="M0-15 10 0 0 16-10 0Z" fill="url(#g)" stroke="${bright}"/><path d="M0-13 0 0 8 0Z" fill="${bright}"/><path d="M-8 0H0V14Z" fill="${shade}"/>`);
  const sigil=svg('-108 -108 216 216',`<g color="${key==='solar'?'#90622b':accent}" stroke="currentColor" fill="none" stroke-width="1.1">${symbols[key]}</g>`);
  const corner=svg('0 0 66 66',`<path fill="url(#m)" d="M0 65V0H65L36 5H17L5 17V36Z"/><path d="M4 35V4H35L17 8 8 17Z" fill="${shade}"/>
    <path d="M3 9 9 3 15 9 9 15Z" stroke="${bright}" fill="url(#g)"/><g transform="translate(9 9) scale(.067)" stroke="${bright}" stroke-width="6" fill="none">${symbols[key]}</g>`);
  const sides={
    violet:`<path fill="#0b0615" d="M-280-125H-106L-142-76-115 40-87 90H-280Z"/>
      ${many(6,i=>`<path transform="translate(${-108-i*23} 0)" d="M0 87 -19-42 0 ${-83-i*9} 14-35Z" fill="#251244" stroke="#7642a8"/><path transform="translate(${-108-i*23} 0)" d="M0 87 0-80 14-35Z" fill="#10091e"/>`)}
      <path d="M-143-125Q-56-94-91-30T-83 82" stroke="#d1acff" stroke-width="2" fill="none"/>`,
    grove:`<path d="M-280 90V-125H-173Q-110-19-40-108Q-58-42-130-42Q-105 50-54 76Q-120 82-280 90" fill="#0a251b"/>
      ${many(5,i=>`<path d="M${-188-18*i} 90 Q${-91-14*i} 28 ${-162-14*i} -125" fill="none" stroke="${i%2?'#254536':'#50391e'}" stroke-width="14"/>`)}
      <path d="M-85 88Q-178-5-112-68T-71-125M-184-98Q-110-10-51-110" fill="none" stroke="#bd9b55" stroke-width="2"/>
      ${many(33,i=>`<g transform="translate(${-82-i*4.8} ${-78+Math.sin(i*8)*26}) rotate(${i*31})" color="${['#417336','#99b753','#11744d'][i%3]}">${leaf}</g>`)}
      ${many(18,i=>`<g transform="translate(${-104-i*6} ${71+Math.sin(i*8)*18}) rotate(${i*21-65})" color="#459355">${leaf}</g>`)}`,
    frost:`<path d="M-273 80V-105L-181-75-146-98-82-23-61-32 0 12V80Z" fill="#4376a2" opacity=".52"/>
      <path d="M-260 71 -174-114-125 6-84-33-42 38-15 17 10 70Z" fill="#153b60" opacity=".78"/>
      <path d="M-238 66 -146-98 -82-23 -116-45 -101-15 -144-50 -182 58Z" fill="#c6f5ff"/>
      ${many(7,i=>`<g transform="translate(${-90-i*25} ${i%3*12}) rotate(${-11-i*3}) scale(1.7 1.25)" stroke="#94ebff" color="#62b3e4">${crystal}</g>`)}
      <path d="M-250 80 -175-96-98 80Z" fill="#07203c"/>`,
    solar:`<path d="M-270 90V-126H-28Q-119-85-117-25V90Z" fill="#302b3a"/>
      ${many(5,i=>`<g transform="translate(${-125-i*36} -13)"><path d="M-13 95V-49L0-69 13-49V95Z" fill="#ffe1a3" stroke="#c5863c" stroke-width="4"/><path d="M0-65V94M-13-37H13" stroke="#65421b" stroke-width="2"/></g>`)}
      <path d="M-25-125Q-121-88-117-25V88M0-125Q-113-84-108-23V80" stroke="url(#m)" stroke-width="6" fill="none"/>`
  };
  const stage=svg('-270 -125 540 250',`<rect x="-270" y="-125" width="540" height="250" fill="url(#night)"/>
    <circle cy="-23" r="141" opacity=".8" fill="url(#h)"/>
    <g transform="translate(0 -18) scale(1.16)" stroke="${bright}" color="${bright}" fill="none" opacity=".67">${symbols[key]}</g>
    ${reflect(sides[key])}
    ${many(72,i=>star(Math.sin(i*151)*204,Math.cos(i*405)*92-20,i%5?1.5:4.7))}
    <path d="M-270 63Q0 77 270 63V130H-270Z" fill="#080818" opacity=".8"/>
    <ellipse cy="82" rx="151" ry="33" fill="url(#h)" opacity=".45"/>
    <g stroke="url(#m)"><ellipse cy="85" rx="104" ry="16" fill="url(#m)"/><ellipse cy="81" rx="104" ry="15" fill="${shade}"/>
    <ellipse cy="77" rx="95" ry="14" fill="#10101e"/><ellipse cy="77" rx="86" ry="11" fill="url(#h)" stroke="${bright}" stroke-dasharray="2 5" stroke-width="2"/></g>
    <g transform="translate(0 100) scale(.5)">${reflect('<path d="M0-6 80 0 0 5Z" fill="url(#m)"/>')}${star(0,0,15)}</g>`);
  return [crest,corner,sigil,stage];
}
export function showStudy(key) {
  const root=document.documentElement;
  root.dataset.study=key;
  const swatch=defs[key];
  const names=['base','inset','shade','lit','accent','bright','ink','line','metal','glow','crest','corner','sigil','stage'];
  const extra = Object.hasOwn(variants,key);
  if(extra) detail(key);
  [...swatch,...(extra ? palaceArt(key) : art(key,swatch))].forEach((value,i)=>root.style.setProperty('--s-'+names[i],value));
}
