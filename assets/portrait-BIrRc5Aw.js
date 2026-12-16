import{t as e}from"./rolldown-runtime-P3Pd_6ND.js";import{$ as t,B as n,C as r,Ct as i,E as a,L as o,Q as s,R as c,T as l,V as u,W as d,Z as f,_ as p,_t as m,a as h,b as g,c as _,ct as v,d as y,dt as b,f as x,ft as S,i as C,l as w,lt as T,mt as E,n as D,o as O,pt as ee,q as te,st as k,t as A,tt as ne,u as re,ut as ie,vt as ae,wt as j,y as M,z as oe}from"./three-BwUlB-bb.js";import{o as se,r as N,t as P}from"./math-BeznQeaw.js";import{o as ce}from"./formation-BJ2HbTJH.js";import{n as le}from"./models-Dr93gRH9.js";import{s as ue}from"./index-BUc-f9XV.js";var de=(e,t,n)=>(1-n)*e+n*t,fe=(e,t,n)=>Math.min(Math.max(e,t),n),F={death:1.6,blinkD:.12,hasteF:.42,recall:6,celebrate:2.8,defeat:2.8},I={sola:{...F,attack:.55,Q:.34,W:.4,E:.384,R:2.55,contact:{attack:.26,Q:.2,W:.24,E:.304,R:1},beamEnd:2.2},vesk:{...F,attack:.6,Q:.5,W:.42,E:.63,R:1.15,contact:{attack:.3,Q:.3,W:0,E:.45,R:.8}},kiri:{...F,attack:.46,Q:.28,W:.48,E:.265,R:.61,contact:{attack:.21,Q:.11,W:0,E:.217,R:.48}},orro:{...F,attack:.46,Q:.384,W:.38,E:.395,R:.885,contact:{attack:.21,Q:.204,W:.22,E:.36,R:.64}},vela:{...F,attack:.46,Q:.313,W:.335,E:.344,R:1.526,contact:{attack:.21,Q:.148,W:.21,E:.322,R:.56},beamEnd:1.33},pip:{...F,attack:.46,Q:.35,W:.37,E:.432,R:.68,contact:{attack:.21,Q:.19,W:.2,E:.34,R:.47}},rook:{...F,attack:.43,Q:.63,W:.4,E:.36,R:1.42,contact:{attack:.2,Q:.42,W:.22,E:.29,R:1.08},beamEnd:1.29},ossa:{...F,attack:.69,Q:.68,W:.54,E:.485,R:1.1,contact:{attack:.34,Q:.39,W:0,E:.36,R:.76}},luma:{...F,attack:.46,Q:.39,W:.48,E:.62,R:1.05,contact:{attack:.23,Q:.19,W:.26,E:.36,R:.71}},nix:{...F,attack:.376,Q:.38,W:.42,E:.414,R:.82,contact:{attack:.156,Q:.17,W:0,E:.32,R:.44},beamEnd:.75}};function pe(e){return/^[qwer]$/.test(e)?e.toUpperCase():e.startsWith(`cast`)||e.startsWith(`dash`)?e.charAt(4).toUpperCase():e===`A`?`attack`:e===`B`?`recall`:e===`D`?`blinkD`:e===`F`?`hasteF`:e}function me(e,t,n){let r=t.cast,i=I[e],a=r.key===`A`?`attack`:r.key,o=i.contact[a],s=Math.max(0,r.total-n);if(r.wu>0&&s<=r.wu)return s*o/r.wu;let c=s-r.wu,l=r.key===`A`?void 0:t.def.skills[r.key].effect;return l?.kind===`beam`&&`beamEnd`in i?c<=l.duration?de(o,i.beamEnd,c/l.duration):de(i.beamEnd,i[a],fe((c-l.duration)/Math.max(l.end,1e-6),0,1)):de(o,i[a],fe(c/Math.max(r.rec,1e-6),0,1))}var he=[`calm`,`watch`,`focus`,`call`,`grit`,`wince`,`startled`,`tired`,`proud`,`rest`,`loss`,`half`,`blink`],ge={calm:[0,0,0,.9,.21],watch:[0,2,0,1.04,.13],focus:[1,1,1,.46,.4],call:[6,1,3,1.18,.39],grit:[1,4,2,.51,.47],wince:[5,4,2,.15,.33],startled:[4,3,4,1.62,.012],tired:[2,5,5,.51,-.1],proud:[7,6,6,.75,-.26],rest:[3,0,0,.06,.05],loss:[2,5,7,.34,-.25],half:[2,0,0,.4,.12],blink:[3,0,0,.048,.08]};function _e(e,t,n,r,i,a,o=!1){if(n===`death`)return r<.142?`wince`:`rest`;if(n===`celebrate`||a===`victory`)return`proud`;if(n===`defeat`||a===`defeat`)return`loss`;if(n===`stunned`)return`startled`;if(a===`hurt`)return`wince`;if(n===`attack`||n===`Q`||n===`W`||n===`E`||n===`R`){let i=I[e],a=i.contact[n]||i[n]*.135;return r<a*.66||r>i[n]-.045?`focus`:n===`R`?r<a+.316?`call`:`grit`:n===`W`?t===8||t===4?`watch`:`grit`:n===`E`?t===8?`focus`:`grit`:n===`Q`?[1,3,5,7,9].includes(t)?`call`:`grit`:r<a+.132?`grit`:`focus`}if(n===`recall`)return r<.32?`watch`:`rest`;if(n===`blinkD`||n===`hasteF`||a===`aim`)return`focus`;if(a===`proud`)return`proud`;if(o)return`tired`;if(n===`run`||n===`carryRun`)return`watch`;let s=3.158+t*17%7*.159,c=(i+t*.629)%s;if(c>s-.168)return c>s-.048||c<s-.13?`half`:`blink`;if(n===`pose`){let e=i%8.78;if(e>.29&&e<1.13)return[1,4,6,7,8,9].includes(t)?`focus`:`watch`;if(e>2.23&&e<3.65)return`proud`;if(e>5.31&&e<6.11)return`watch`}return`calm`}var ve=40.5*Math.PI/180,L=Math.sin(ve),ye=Math.cos(ve),be={sola:62,vesk:72,kiri:60,orro:74,vela:65,pip:54,rook:66,ossa:80,luma:61,nix:64,melee:29,caster:32,siege:36,guardian:47,core:169,pylon:132,relay:69,fountain:0};function xe(e){return e.kind===`champion`?be[e.champId]:`neutral`in e&&e.neutral?e.r>27?103:50:be[e.kind]}var Se=class{camera;battle=new f(31,1,6,9400);distance=1600;cx=470;cy=3370;width=1440;height=900;zoom=563;zoomTarget=563;nx=0;nz=0;effects=!0;impulses=[];clock=0;locked=!0;handheld=!1;touchFocus={x:0,y:0};touchSpan=1;castFrame;peek=!1;tracking=!1;constructor(e){this.camera=e}frame(e=this.handheld&&this.locked&&!this.peek?this.touchSpan:1){let t=this.width/this.height,n=this.zoom*e*(this.handheld?Math.max(.85,t*.91):Math.max(1.34,t));return{viewW:n,viewH:n*this.height/this.width/L}}get scale(){return this.width/this.frame().viewW}project(e,t,n=0){let r=t-this.cy-this.nz,i=this.scale*this.distance/Math.max(1,this.distance-r*ye-n*L);return{x:this.width*.5+(e-this.cx-this.nx)*i,y:this.height*.5+(r*L-n*ye)*i}}cssToWorld(e,t){let n=(t-this.height*.5)/this.scale,r=n/(L+n*ye/this.distance),i=(e-this.width*.5)*(1-r*ye/this.distance)/this.scale;return{x:this.cx+this.nx+i,y:this.cy+this.nz+r}}worldToCss(e,t,n=0){return this.project(e,t,n)}zoomBy(e){this.zoomTarget=P(this.zoomTarget*1.15**e,246,1020)}pan(e,t){this.locked||this.peek||(this.cx+=e,this.cy+=t/L,this.clamp())}resize(e,t){this.width=e,this.height=t}clamp(){let{viewW:e,viewH:t}=this.frame(),n=Math.min(255,e*.235),r=Math.min(224,t*.2);this.cx=P(this.cx,n,3840-n),this.cy=P(this.cy,r,3840-r)}clearMotion(){this.impulses.length=0,this.nx=this.nz=0}kick(e,t,n=this.cx,r=this.cy){if(!this.effects||!Number.isFinite(e)||e<=0||!Number.isFinite(t)||t<=0)return;let i=this.cx-n,a=(this.cy-r)*L,o=Math.hypot(i,a),s=o/this.zoom,c=Math.min(8,e)/(1+s*s*2.4),l=o>20?i/o:.32,u=o>20?a/o:.947,d=this.impulses.at(-1);if(d?.age===0){if(d.amount>=c)return;this.impulses.pop()}this.impulses.length>=4&&this.impulses.shift(),this.impulses.push({x:l,y:u,amount:c,age:0,length:P(t,.12,.42)})}motion(e){if(!this.effects||!this.impulses.length){this.clearMotion();return}let t=0,n=0,r=0;for(let i of this.impulses){i.age+=e;let a=i.age/i.length;if(a>=1)continue;let o=P(a/.146,0,1),s=o*o*(3-2*o)*(1-a)**2*i.amount*.49,c=Math.cos((a-.154)*Math.PI*3.35)*s,l=Math.sin(a*Math.PI*4.16)*s*.163;t+=c*i.x-l*i.y,n+=c*i.y+l*i.x,this.impulses[r++]=i}this.impulses.length=r;let i=Math.max(1e-6,Math.hypot(t,n)),a=Math.min(this.zoom*.0054,3.16)*Math.tanh(i/3.16)/i;this.nx=t*a,this.nz=n*a/L}aim(e,t,n,r){let i=n>0?1-Math.exp(-r*n):1;this.handheld&&this.locked&&!this.peek&&(e+=this.touchFocus.x,t+=this.touchFocus.y,this.castFrame&&(e=N(e,this.castFrame.x,this.castFrame.weight),t=N(t,this.castFrame.y,this.castFrame.weight))),this.cx=N(this.cx,e,i),this.cy=N(this.cy,t,i)}tick(e){this.zoom=N(this.zoom,this.zoomTarget,1-Math.exp(-e*12)),this.clock+=e,this.motion(e),this.apply()}apply(){let e=this.camera,{viewW:t,viewH:n}=this.frame();e.left=-t*.5,e.right=-e.left,e.top=n*L*.5,e.bottom=-e.top,e.updateProjectionMatrix();let r=this.cx+this.nx,i=this.cy+this.nz;e.position.set(r,1700*L,i+1700*ye),e.lookAt(r,0,i),e.updateMatrixWorld();let a=this.battle;a.aspect=this.width/this.height,this.distance=e.top/Math.tan(a.fov*Math.PI/360),a.near=this.distance*.1,a.far=Math.max(9400,this.distance*1.7),a.position.set(r,this.distance*L,i+this.distance*ye),a.lookAt(r,0,i),a.updateProjectionMatrix(),a.updateMatrixWorld()}};function Ce(e){let t=e.impulses;if(!t)return;let n=0;for(let e of t)++e.age<e.duration+14&&(t[n++]=e);t.length=n,n||(e.impulses=void 0)}function we(e,t,n,r){let i=t-e.x,a=n-e.y;i*i+a*a<1||(e.impulses??=[]).push({dx:i,dy:a,age:0,duration:r===`pull`?6:7,mode:r})}function Te(e,t){let n=Math.max(0,Math.min(1,(e.age+t)/e.duration));return e.mode===`pull`?n*n*(3-2*n):n*(1.6-n*(.2+.4*n))}var R=new WeakMap;function Ee(e,t){let n=e.dash;if(!n)return;let r=e.def.skills[n.key].effect;if(r.kind!==`dash`||!r.toPoint||R.get(e)?.dash===n)return;let i=e.champId===`vesk`||e.champId===`ossa`,a=Math.min(i?25:21,.142*Math.hypot(n.toX-n.fromX,n.toY-n.fromY));if(a<1)return;let o=t.tick;for(let e=n.t;e<n.dur&&o<t.tick+60;e+=t.dt)o++;R.set(e,{sim:t,dash:n,end:o,stride:a,sample:t.tick-1,prevX:0,prevY:0,x:0,y:0})}function De(e,t){let{sim:n,dash:r}=t,i=n.tick-t.sample;if(t.sample=n.tick,t.prevX=t.x,t.prevY=t.y,e.dash!==r){(e.dead||e.cast||e.impulses||e.stunT>0||e.moving||n.tick<t.end)&&(t.cancel??=n.tick);return}if(r.t<.28*r.dur)return;let a=0,o=0,s=0;if(n.visibleTo(n.playerTeam,e))for(let i of n.champions){if(e.team===i.team||!n.visibleTo(n.playerTeam,i)||i.dead||i.dash)continue;let c=r.toX-i.x,l=r.toY-i.y,u=Math.hypot(c,l),d=c*r.dx+l*r.dy,f=t.stride*(1-se(2,23,u))*(1-se(.25,6,d));if(f<=a)continue;a=f;let p=u>1e-5?c/u:e.id<i.id?-1:1,m=u>1e-5?l/u:0,h=-r.dy*p+r.dx*m,g=Math.atan2(-r.dy,-r.dx)-Math.sign(h||1)*1.32*se(.12,.94,r.dx*p+r.dy*m);o=Math.cos(g)*f,s=Math.sin(g)*f}let c=1-Math.exp(-.518*i);t.x=N(t.x,o,c),t.y=N(t.y,s,c)}function Oe(e,t){let n=N(e.prevX,e.x,t),r=N(e.prevY,e.y,t);if(e.impulses)for(let i of e.impulses){if(i.age>=i.duration)continue;let e=Te(i,t)-(i.age===0?t:1);n+=i.dx*e,r+=i.dy*e}let i=R.get(e);if(!i)return{x:n,y:r};let{sim:a,dash:o}=i,s=a.tick-i.end-1+t;if(a.tick-i.end>12||a.tick<i.sample||e.dash&&e.dash!==o)return R.delete(e),{x:n,y:r};a.tick!==i.sample&&De(e,i);let c=N(i.prevX,i.x,t),l=N(i.prevY,i.y,t),u=Math.hypot(c,l);if(u<.01)return{x:n,y:r};let d=Math.min(.172,.393*o.dur),f=se(-d,0,s*a.dt),p=1-se(3.25,10.75,s),m=i.cancel===void 0?1:1-se(.63,5.54,a.tick-i.cancel+t),h=s<0?t*((e.x-o.toX)*c+(e.y-o.toY)*l):(n-o.toX)*c+(r-o.toY)*l,g=(e.dash?1:Math.max(0,1-Math.max(0,h)/(u*u)))*f*p*m;return{x:n+c*g,y:r+l*g}}var ke={sola:[100,.55,.308],vesk:[108,.66,.335],kiri:[104,.65,.312],orro:[145,.714,.267],vela:[106,.512,.304],pip:[70,.401,.36],rook:[108,.65,.314],ossa:[104,.78,.345],luma:[96,.612,.314],nix:[112,.517,.321]},Ae=(e,t)=>Math.max(0,e.runDist-e.movedDist*(1-t)),je=(e,t)=>Math.floor(Ae(e,t)*2/ke[e.champId][0]),Me=new WeakMap;function Ne(e,t,n,r,i){let a=Ae(e,t),o=ke[e.champId][0],s=Me.get(e);s||(s={distance:a,phase:a/o},Me.set(e,s));let c=a-s.distance;return r||c<0||c>o*.6?s.phase=a/o:s.phase+=c/(o*(n+(1-n)*i)),s.distance=a,s.phase}function Pe(e,t){return(t%2?-1:1)*(Me.has(e)?1:-1)}function Fe(e,t){let n=Me.get(e);return n&&Math.abs(Ae(e,t)-n.distance)<1e-4?Math.floor(n.phase*2):je(e,t)}function Ie(e,t,n,r){if(e.champId!==`nix`||e.dead||e.cast||e.dash||e.stunT>0||e.landT>0||e.recallT>=0)return r.leap=void 0,!1;let i=e.def.skills.W.effect,a=I[e.champId].W,o=i.kind===`shield`&&e.shieldT>0?Math.max(0,i.sec-e.shieldT-(1-t)/60):1/0,s=n<r.time-.01||n-r.time>.17||r.time===-1/0;if(s&&(r.leap=void 0),o<a&&(o<.11||s)&&(r.leap=n-o),r.leap===void 0)return!1;let c=(n-r.leap)/a;return c>=.918?(r.leap=void 0,!1):c>.094}function Le(e,t,n,r){let i=Fe(t,n),a=e.get(t.id);a||(a={beat:i,air:!1,moving:!1,time:-1/0},e.set(t.id,a));let o=Ie(t,n,r,a),s=t.moving&&t.movedDist>0&&!t.dash&&t.airborneT<=0,c=a.air&&r-a.time<=.17&&r>=a.time,l=!t.dead&&!o&&!t.dash&&t.champId!==`orro`&&(c||s&&(!a.moving||i!==a.beat));return a.beat=i,a.air=o,a.moving=s,a.time=r,l}var Re=new WeakMap,ze=e=>Math.max(0,Math.min(1,e)),Be=(e,t,n)=>e+(t-e)*n;function Ve(e,t){let n=e.impulses;if(!n?.length||e.dead||e.dash)return;let r=n[n.length-1],i=r.age+t;return[r.dx,r.dy,ze(i/r.duration),ze((i-r.duration)/14),+(r.mode===`push`)]}function He(e,t,n,r,i){let a=e.champId,o=I[a];n=ze(n);let s=(1-n)/60,c=e.shieldT>0?e.def.skills.W.effect:void 0,l=c?.kind===`shield`?c.sec-e.shieldT:1/0,u=pe(e.anim),d=Math.max(0,t-e.animStartTick/60);if(e.dead)u=`death`,d=Math.max(0,t-e.deathTick/60);else if(e.stunT>0&&!e.dash)u=`stunned`;else if(e.recallT>=0)u=`recall`,d=Math.max(0,e.recallT-s);else if(e.dash){let t=e.dash.key||`E`;Re.set(e,t),u=t,d=o.contact[t]*ze((e.dash.t-s)/e.dash.dur)}else if(e.cast)u=e.cast.key===`A`?`attack`:e.cast.key,d=me(a,e,s);else if(e.landT>0){let t=Re.get(e)??(u===`R`?`R`:`E`),n=e.def.skills[t].effect,r=o.contact[t],i=o[t],a=n.kind===`dash`?n.landSec:i-r;u=t,d=Be(i,r,ze((e.landT+s)/Math.max(a,1e-6)))}else if(e.moving){u=`run`;let[t,r,i]=ke[a];d=(Ae(e,n)/t+i)*r}else u===`blinkD`?d=o.blinkD-e.blinkAnimT:u===`hasteF`&&(d=o.hasteF-e.hasteAnimT);let f=Number.isFinite(l)?Math.max(0,l-s):void 0,p=e.dash?0:ze(e.airborneT/.88),m=196*p*(1-p),h=0,g=0,_=i?i.owner:e.lastHurtTick===e.hurtByTick?e.hurtBy:void 0;if(r&&_!==void 0&&r.tick-e.lastHurtTick<20){let t=r.get(_);if(t&&r.visibleTo(r.playerTeam,t)){let n=t.x-e.x,r=t.y-e.y,i=Math.hypot(n,r);i>.001&&(h=n/i,g=r/i)}}r&&Ee(e,r);let v=Oe(e,n),y=u===`E`&&(a===`vesk`||a===`ossa`)&&!e.impulses?ze(Math.hypot(v.x-Be(e.prevX,e.x,n),v.y-Be(e.prevY,e.y,n))/14.6):void 0;return{id:e.id,champId:a,time:t,action:u,seconds:d,h:m,...v,landing:y,facing:e.facing,impulse:Ve(e,n),speed:e.moving?Math.min(1.8,e.movedDist*60/e.def.base.speed):0,hurt:e.lastHurtTick,hitX:h,hitZ:g,charged:e.empowerT>0||e.shield>0,guard:f}}var z=Math.PI,B=2*z,Ue=2301490,V=0xe6a850,We=0xfff3d6,H=(e,t=0,n=0,i=0)=>{let a=new r;return e&&e.add(a),a.position.set(t,n,i),a},Ge=((e,t)=>new d({vertexColors:!0,shininess:e,specular:t}))(7,1316389),Ke=new Map;function qe(e){if(typeof e!=`number`)return e;let t=Ke.get(e);return t||(t=Ge.clone(),t.color.setHex(e),Ke.set(e,t)),t}function Je(e,t,n,r=!1){let i=document.createElement(`canvas`);i.width=e,i.height=t,n(i.getContext(`2d`));let a=new _(i);return a.colorSpace=k,a.anisotropy=4,r&&(a.magFilter=te),a}var Ye=new Map;function Xe(e,t){let n=Ye.get(e);return n||(n=t(),Ye.set(e,n)),n}function Ze(e,t,r,i=0,a=0,o=0,s=1,c=1,l=1){let u=new n(t,qe(r));return u.position.set(i,a,o),u.scale.set(s,c,l),e.add(u),u}function U(e,t,n,r,i,a,o,s,c=0){return Ze(e,Xe(`b`+c,()=>c?new le(1,1,1,1,c):new C),t,n,r,i,a,o,s)}function W(e,t,n,r,i,o,s=o,c=o,l=12){return Ze(e,Xe(`s`+l,()=>l<=2?new a(1,l):new E(1,l,Math.max(5,Math.round(l*.65)))),t,n,r,i,o,s,c)}function Qe(e,t,n,r,i,a,o,s,c=12){let l=a/Math.max(.001,o);return Ze(e,Xe(`c`+c+`,`+l.toFixed(3),()=>new x(l,1,1,c)),t,n,r,i,o,s,o)}function $e(e,t,n,r,i,a,o,s=16,c=B){return Ze(e,Xe(`o`+[o/a,s,c].join(),()=>new m(1,o/a,6,s,c)),t,n,r,i,a,a,a)}function et(e,t,n,r,i,a,o,s=16){let c=$e(e,t,n,r,i,a,o,s);return c.rotation.x=z/2,c}function tt(e,t,n,r,a,o=a,s=7){let c=new i(r[0]-n[0],r[1]-n[1],r[2]-n[2]),l=Qe(e,t,(n[0]+r[0])/2,(n[1]+r[1])/2,(n[2]+r[2])/2,o,a,c.length(),s);return l.quaternion.setFromUnitVectors(new i(0,1,0),c.normalize()),l}function G(e,t,n,r,a=12){let o=new w(n.map(e=>new i(...e)));return Ze(e,new ae(o,a,r,6),t)}var nt=new u({color:2365745,side:1});nt.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,`vec3 transformed = position + normal * .009;`)};function rt(e,t,r){let a=[];e.updateMatrixWorld(!0);let s=0,l=0;e.traverse(e=>{e instanceof n&&(e.material.map?(e.material.vertexColors=!1,e.geometry.setAttribute(`alloy`,new h(new Float32Array(e.geometry.attributes.position.count),1)),e.castShadow=!0,e.receiveShadow=!0):(a.push(e),s+=e.geometry.attributes.position.count,l+=e.geometry.index?.count??e.geometry.attributes.position.count))});let u=t.map(e=>{let t=new D;return e.add(t),t}),d=new i,f=new c,p=new Float32Array(s),m=new Float32Array(s*3),g=new Float32Array(s*3),_=new Float32Array(s*3),v=new Uint16Array(s*4),x=new Float32Array(s*4),C=s>65535?new Uint32Array(l):new Uint16Array(l),w=0,T=0,E=e.matrixWorld.clone().invert(),te=new oe,k=new y;for(let e of a){let n=e.parent;for(;!t.includes(n);)n=n.parent;let i=t.indexOf(n),a=e.geometry,s=a.attributes;te.multiplyMatrices(E,e.matrixWorld),f.getNormalMatrix(te);let c=e.material.color,l=c.getHex(),u=l===0xe6a850||l===0xfde5ac?1:l===9037036?2:0;for(let e=0;e<(a.index?.count??s.position.count);e++)C[T++]=w+(a.index?a.index.getX(e):e);for(let e=0;e<s.position.count;e++,w++){d.fromBufferAttribute(s.position,e).applyMatrix4(te).toArray(m,w*3);let t=d.y-r,n=(1-.33*Math.exp(-((t-.74)**2)*59))*(1-.24*Math.exp(-((t+.08)**2)*28)),a=.812+.263*o.smoothstep(d.y,0,r+1.711);k.copy(c).multiplyScalar(n*a),k.b+=.021*(1-n*a),k.toArray(_,3*w),d.fromBufferAttribute(s.normal,e).applyNormalMatrix(f).toArray(g,w*3),v[4*w]=i,x[4*w]=1,p[w]=u}e.removeFromParent()}let A=new O;for(let[e,t]of Object.entries({position:m,normal:g,color:_}))A.setAttribute(e,new h(t,3));A.setAttribute(`alloy`,new h(p,1)),A.setAttribute(`skinIndex`,new h(v,4)),A.setAttribute(`skinWeight`,new h(x,4)),A.setIndex(new h(C,1));let ne=new b(u),re=new S(A,Ge),ie=new S(A,nt);re.castShadow=re.receiveShadow=!0,e.add(re,ie),e.updateMatrixWorld(!0),re.bind(ne),ie.bind(ne,re.bindMatrix);for(let e of[re,ie])e.boundingSphere=new ee(new i(0,r+.48,0),4.72);return{body:re,edge:ie,skeleton:ne}}var K=0xfde5ac,it=1578794,at=9037036,q=[-1,1],ot=new WeakSet;function st(e,t=!1){return ot.has(e)||(ot.add(e),e.customProgramCacheKey=()=>t?`portrait-3`:`enamel-3`,e.onBeforeCompile=e=>{e.vertexShader=`attribute float alloy;varying float vAlloy;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vAlloy=alloy;`),e.fragmentShader=`varying float vAlloy;
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
    vec3 nC=normal;
    vec3 eyeC=normalize(vViewPosition);
    float diffuseC=dot(nC,normalize(vec3(-.463,.813,.52)));
    float AA=clamp(fwidth(diffuseC)*.52,.012,.155);
    float volt=smoothstep(.083-AA,.083+AA,diffuseC);
    float top=smoothstep(.64-AA,.64+AA,diffuseC);
    float side=smoothstep(-.55-AA,-.55+AA,diffuseC);
    float rimC=clamp(dot(eyeC,nC),.0,1.);
    vec3 pigment=diffuseColor.rgb;
    vec3 c=mix(vec3(.198,.195,.379),vec3(.495,.473,.675),side);
    c=mix(c,vec3(.949,.853,.857),volt);
    c=mix(c,vec3(1.327,1.214,1.151),top*.92);
    vec3 inked=pigment*c;
    vec3 source=mix(inked,outgoingLight,.139);
    vec3 vr=reflect(-eyeC,nC);
    float trim=smoothstep(.32,.36,vr.x*.49+vr.y)*.62+smoothstep(.79,.85,vr.y);
    float grazing=1.-smoothstep(.093,.149,rimC);
    float brightRim=(1.-smoothstep(.23,.29,rimC))*smoothstep(.01,.44,nC.x+.9*nC.y);
    float metal=step(.7,vAlloy);
    source+=vec3(.94,.626,.267)*trim*metal*.481;
    source+=vec3(.08,.37,.52)*step(1.7,vAlloy);
    // A cooler bank of reflected sky separates dark cloth from lane shadows.
    float bounce=(1.-smoothstep(.136,.4,rimC))*smoothstep(.03,.68,-nC.x+.45*nC.y);
    source+=vec3(.096,.237,.326)*bounce*(1.-brightRim);
    source+=vec3(.49,.359,.264)*brightRim*.59;
    source=mix(source,source*.157+vec3(.016,.011,.031),grazing*(1.-brightRim*.7));
    outgoingLight=${t?`mix(source,pigment*vec3(1.03,.965,.981),.64)`:`source`};
    #include <opaque_fragment>`)}),e}function ct(e){e.traverse(e=>{e instanceof n&&e.material instanceof d&&st(e.material,!!e.material.map)})}function J(e,t,n,r=16){let i=[],a=[],o=[];for(let e=0;e<n.length;e++){let[t,s,c,l=0,u=0]=n[e];for(let d=0;d<=r;d++){let f=(d/r-.5)*B;i.push(l+s*Math.sin(f),t,u+c*Math.cos(f)),a.push(d/r,e/(n.length-1));let p=e*(r+1)+d;e&&d&&o.push(p-r-2,p-r-1,p,p-r-2,p,p-1)}}let s=new O;return s.setAttribute(`position`,new g(i,3)),s.setAttribute(`uv`,new g(a,2)),s.setIndex(o),s.computeVertexNormals(),Ze(e,s,t)}function Y(e,t,n,r,a=.55,o=0,s=!0){let c=n.map(e=>new i(...e)),l=new w(c),u=[],d=[],f=new i,p=new i,m=new i,h=new i,_=new i(Math.cos(o),0,-Math.sin(o));for(let e=0;e<=8;e++){let t=e/8;l.getPoint(t,f),l.getTangent(t,p),m.copy(_).addScaledVector(p,-_.dot(p)).normalize(),m.length()<.001&&m.set(0,1,0),h.crossVectors(p,m).normalize();let n=r*(s?e===8?.003:Math.sin(Math.PI*(.192+.808*t))**.716:1);for(let t=0;t<7;t++){let r=t*B/7,i=Math.cos(r)*n,o=Math.sin(r)*n*a;if(u.push(f.x+i*m.x+o*h.x,f.y+i*m.y+o*h.y,f.z+i*m.z+o*h.z),e){let n=e*7+t,r=e*7+(t+1)%7;d.push(n-7,r-7,r,n-7,r,n)}}}let v=new O;return v.setAttribute(`position`,new g(u,3)),v.setIndex(d),v.computeVertexNormals(),Ze(e,v,t)}function X(e,t,n,r,i,a){let o=W(e,V,n,r,i,a,a*1.3,a*.581,0);o.rotation.z=.096,W(e,t,n,r,i+a*.332,a*.763,a*1.021,a*.573,0)}var Z=(e,t)=>new y(e).multiplyScalar(t).getHex(),lt=e=>`#`+e.toString(16).padStart(6,`0`),ut=`#211524`,dt=2048,ft=720;function pt(e){function t(t,n,r){e.strokeStyle=n,e.lineWidth=r,e.lineJoin=e.lineCap=`round`,e.stroke(new Path2D(t))}function n(t,n){e.fillStyle=n,e.fill(new Path2D(t))}function r(t,n,r,i,a){e.beginPath(),e.ellipse(t,n,r,i,0,0,2*z),e.fillStyle=a,e.fill()}return{draw:t,shape:n,oval:r}}function mt(e,t){let n=e.face;return Je(1536*t,640*t,r=>{r.scale(t,t);let{draw:i,shape:a,oval:o}=pt(r),s=r.createLinearGradient(0,0,0,640);for(let[t,n]of[[0,.49],[.275,.68],[.348,.83],[.352,.982],[.697,1.069],[.916,.905],[1,.6]])s.addColorStop(t,lt(Z(e.skin,n)));r.fillStyle=s,r.fillRect(0,0,1536,640),r.translate(768,16);for(let t of q){if(r.save(),r.scale(t,1),r.translate(111,334),n!==7&&n!==9){let e=r.createRadialGradient(22,49,0,22,49,77);e.addColorStop(0,`#cf514338`),e.addColorStop(1,`#c7423300`),o(22,49,84,59,e)}(n===7||n===1)&&(i(`M 48 40 Q54 36 71 32`,`#3f2022`,3),i(`M 45 52 Q56 42 74 39`,lt(Z(e.skin,.49)),4)),n===9&&a(`M51 44 L154 19 L87 52 L143 44 L79 70`,lt(e.hair)),r.restore()}if((n===1||n===7)&&i(`M139 212L114 292 M94 378L80 434`,`#6d2828`,5),n===5||n===2)for(let e=0;e<11;e++)o((e%2?1:-1)*(55+e*47%118),407+Math.sin(e*3.745)*11,3.28,3.18,`#8843259c`);(n===4||n===8)&&(a(`M0 201 L10 227 L0 249 L-10 227`,n===8?`#a42148`:`#af793f`),o(-96,405,3.5,3.4,`#351923`)),n===9?a(`M-23 397 Q-12 390 23 397 L0 413Z`,`#191325`):(a(`M3 377 L-8 398 L9 399`,lt(Z(e.skin,.561))),i(`M-2 392 L1 386`,lt(Z(e.skin,1.3)),4.2))})}function ht(e,t){let n=e.face,r=n===7||n===1,i=r||n===6||n===9||n===8,a=n===7?`#ffe7cf`:n===2?`#855937`:n===1?`#512127`:lt(Z(e.hair,.56)),o=n===7||n===1||n===6?`#250e18`:`#401d26`;return Je(dt*t,ft*t,s=>{s.scale(t,t);let{draw:c,shape:l,oval:u}=pt(s);function d(e,t,n){s.save(),s.translate(128+256*e,t),n(),s.restore()}[[-6,-56,-47,58,13],[9,-28,-41,37,17],[6,-6,-5,41,13],[0,0,0,0,0],[-8,-74,-46,65,10],[0,0,0,0,0],[4,-55,-58,55,18],[-4,-41,-39,36,15]].forEach(([t,a,u,f,p],m)=>d(m,100,()=>{if(m===3||m===5){let t=m===5;c(t?`M-69 9 Q-19 -6 62 -42 M-60 10 Q2 9 69 14`:`M-64 3 Q-3 42 71 -12`,ut,t?12:11),c(t?`M-24 21 Q17 25 40 33`:`M-51 -9 Q-18 4 26 -5`,lt(Z(e.skin,.48)),3.4),i||l(t?`M33 9 L87 9 L47 20Z`:`M36 2 L86 -19 L57 10Z`,ut);return}let d=`M-66 ${t} Q-24 ${a} 70 ${u}`,h=d+` C72 ${f*.48} 52 ${f} -3 ${f} Q-57 ${f} -66 ${t}Z`,g=s.createLinearGradient(0,u,0,f);g.addColorStop(0,`#988399`),g.addColorStop(.39,`#fbebe0`),g.addColorStop(.72,`#fffdf6`),l(h,g),c(`M-30 ${f-4} Q-10 ${f+3} 21 ${f-3}`,o,3.3),c(`M-47 ${t-29} Q-12 ${a-21} 50 ${u-17}`,lt(Z(e.skin,.5)),3.4),l(d+` L${76+p} ${u-p} L70 ${u+12} Q-12 ${a+4} -66 ${t+7}Z`,ut),c(d,ut,r?9:10),i&&n!==8||l(`M55 ${u} L99 ${u-4} L63 ${u+18}Z`,ut)})),[`M-79 20 Q-26 -7 38 -19 L73 -13 C9 -14 -36 20 -79 20`,`M-83 31 Q-56 24 27 -22 L70 -20 Q-1 -6 -58 36Z`,`M-78 8 Q-11 -28 41 -15 L74 -4 Q11 -17 -78 18`,`M-75 11 Q-13 -43 50 -23 L81 -4 Q12 -31 -60 20Z`,`M-81 26 L-62 30 L26 -25 L73 -19 C12 -12 -38 43 -73 41Z`,`M-76 -25 Q-58 -5 36 3 L78 23 Q-72 7 -76 -25`,`M-79 12 Q-21 -22 40 -15 L72 -2 Q23 -13 -71 23Z`].forEach((t,i)=>d(i,280,()=>{l(t,a),c(t,a,r?9:n===6?6:3),(i===4||i===1)&&c(`M-83 34 L-74 44`,lt(Z(e.skin,.41)),4),r&&c(`M-38 10 l10 -4`,i===5?a:lt(Z(e.skin,.88)),3)}));function f(e,t,n){l(e,`#5d1b30`),s.save(),s.clip(new Path2D(e)),l(t,`#fff6dc`),l(n,`#ed8376`),s.restore(),c(e,o,5.35)}let p=n===5||n===2?`M-36 -4 Q3 18 45 -13`:`M-36 4 Q2 -5 36 4`;d(0,440,()=>c(p,o,6)),d(1,440,()=>c(`M-45 8 Q-18 -6 17 -4 L43 -1`,o,7)),d(2,440,()=>{let e=`M-54 9 Q-44 -19 -5 -19 Q37 -20 53 -5 L56 14 Q23 4 -1 9 L-39 18 Q-55 22 -54 9Z`;l(e,`#fff4dc`),c(`M-44 1 Q-30 -1 -24 0 M37 -2 L50 -2`,`#c79688`,3),c(e,o,5)}),d(3,440,()=>f(`M-52 14 Q-47 -35 -12 -39 C25 -46 49 -21 52 5 L53 25 Q35 20 14 31 Q-10 40 -47 27 Q-55 26 -52 14Z`,`M-58 -49 L55 -50 L54 -11 Q9 -24 -58 -6Z`,`M-52 48 Q-3 -15 47 37 L21 52Z`)),d(4,440,()=>f(`M-27 10 Q-29 -21 -3 -25 Q23 -28 28 7 Q24 22 1 19 Q-23 22 -27 10Z`,`M-25 -24 L30 -35 L30 -21 L-26 -17Z`,`M-28 21 Q-4 -2 24 17 L20 34Z`)),d(5,440,()=>f(`M-39 7 Q-18 -16 15 -9 Q30 -9 38 3 Q1 11 -39 7Z`,`M-31 -17 L31 -18 L33 -8 L-28 -5Z`,`M-19 11 L21 11 L11 4Z`)),d(6,440,()=>{n===5||n===2?f(`M-47 -7 Q-2 3 54 -16 Q24 26 -11 20 Q-30 20 -47 -7Z`,`M-56 -20 L60 -25 L48 -2 Q0 10 -50 0Z`,`M-24 26 Q1 3 30 22Z`):c(`M-46 -3 Q-7 18 34 -2 L55 -16`,o,6.4)}),d(7,440,()=>c(`M-32 9 Q-4 -11 29 4 L42 12`,o,6)),d(0,620,()=>{let t=s.createLinearGradient(0,-50,0,55);t.addColorStop(0,ut),t.addColorStop(.5,lt(e.iris)),t.addColorStop(.938,lt(Z(e.iris,2.2))),u(0,0,44,63,ut),u(0,0,38,59,t);for(let e=0;e<11;e++){let t=(.145+.071*e)*z;c(`M${Math.cos(t)*27} ${Math.sin(t)*34} l${Math.cos(t)*6} ${Math.sin(t)*12}`,`#fff1b929`,2.6)}u(0,-4,n===9?7:19,38,ut),c(`M-29 22 Q-13 50 21 35`,`#fff4c790`,5),u(-17,-17,9.5,10.1,`#ffffed`),u(17,21,4.2,4.4,`#fff9c5`)})})}var gt=`
uniform sampler2D uFeatures;
uniform vec4 uParts;
uniform vec4 uLook;
vec4 plate(vec2 xy,float col,float row,float r){
 vec2 corner=vec2(116.,r);
 vec2 uv=vec2(128.+256.*col,row)+clamp(xy,-corner,corner);
 vec4 pix=texture2D(uFeatures,vec2(uv.x/2048.,1.-uv.y/720.));
 pix.a*=step(abs(xy.x),corner.x)*step(abs(xy.y),corner.y);
 return pix;
}
`,_t=`
 #include <map_fragment>
 vec2 uvFace=vec2((vMapUv.x-.5)*1536.,(1.-vMapUv.y)*640.-16.);
 float sideEye=sign(uvFace.x);
 vec2 eyePos=vec2(abs(uvFace.x)-111.,(uvFace.y-334.)/uLook.w);
 vec4 eyeInk=plate(eyePos,uParts.x,100.,91.);
 vec2 gaze=vec2(sideEye*(eyePos.x+7.),eyePos.y+6.)-uLook.xy;
 vec4 pupil=plate(gaze/uParts.w,0.,620.,84.);
 float white=smoothstep(.045,.215,dot(eyeInk.rgb,vec3(.3,.61,.09)));
 eyeInk.rgb=mix(eyeInk.rgb,pupil.rgb,white*pupil.a);
 vec2 browPos=vec2(eyePos.x,uvFace.y-250.-uLook.z);
 if(uParts.y==6.||uParts.y==2.)browPos.y-=sideEye*11.;
 vec4 browInk=plate(browPos,uParts.y,280.,67.);
 vec4 mouthInk=plate(uvFace-vec2(0.,455.),uParts.z,440.,68.);
 diffuseColor.rgb=mix(diffuseColor.rgb,eyeInk.rgb,eyeInk.a);
 diffuseColor.rgb=mix(diffuseColor.rgb,browInk.rgb,browInk.a);
 diffuseColor.rgb=mix(diffuseColor.rgb,mouthInk.rgb,mouthInk.a);
`;function vt(e,t){let n=e.face,r=t?.5:1,i=n===3?Je(1,1,()=>{}):mt(e,r),a=n===3?void 0:ht(e,r),o=st(new d({map:i,specular:525833}),!0),s=new j,c=new j;if(a){let e=o.onBeforeCompile;o.customProgramCacheKey=()=>`starglade-features-1`,o.onBeforeCompile=(t,n)=>{e.call(o,t,n),t.uniforms.uFeatures={value:a},t.uniforms.uParts={value:s},t.uniforms.uLook={value:c},t.fragmentShader=gt+t.fragmentShader.replace(`#include <map_fragment>`,_t)}}let l=[1,.78,1.012,1,1.025,1.038,.812,.78,.867,.81][n];if(e.id==="quin"||e.id==="eira")l=1.04;return{material:o,pose(e,t,r,i){let[a,o,u]=ge[e];s.set(a,o,u,e===`startled`?.632:e===`call`?.872:1),c.set(t,r,(n===2?6:n===4?3:0)+i,l)},dispose(){i.dispose(),a?.dispose(),o.dispose()}}}function yt(e,t,n,hotel=false){let r=H(e),i=H(e),a=t.face,o=t.hair,s=t.light,c=vt(t,n),l=[],u=[],d=H(e);d.scale.x=a===7?1.08:a===1?1.07:1;let f=a===7?1.08:a===1?1.07:.999;r.scale.x=f;let p=J(r,c.material,[[-.451,.025,.06,0,.195],[-.402,.178,.246,0,.146],[-.34,.288,.339,0,.094],[-.262,.384,.402,0,.052],[-.176,.433,.454,0,.016],[-.081,.461,.481],[.027,.471,.486],[.128,.477,.481],[.229,.452,.442],[.326,.391,.392],[.392,.318,.315],[.458,.171,.189],[.481,.006,.024]],n?22:44),m=H(e);if(t.id)secondHead(m,p,i,l,hotel?palmaHead(t):t,n);else{m.scale.x=f,W(m,o,0,.101,-.131,.512,.519,.458,n?16:26),W(m,o,0,.339,-.042,.509,.312,.493,n?16:26);let h=(e,t,r,i=!1,a=o,c=0,l=.47)=>{if(Y(e,a,t,r,l,c),!n&&i){let n=t.map(([e,n,i],a)=>[e-r*.165,n+.007,i+l*r*(a===t.length-1?.108:.946)]);Y(e,s,n,r*.132,.58,c)}};for(let e of q)W(m,t.skin,.455*e,-.109,.031,.106,.141,.088,10),(a===2||a===4)&&Y(m,t.skin,[[e*.423,-.124,0],[e*.562,-.036,-.024],[e*.701,.106,-.113]],.11,.62,.37),(a===2||a===6||a===4||a===8)&&X(m,t.accent,.492*e,-.258,.067,.051);if(a===3){for(let t of q){let n=H(e,t*.222,-.071,.438);l.push(n),n.rotation.set(-.04,t*.534,t*.227),W(n,Ue,0,0,0,.218,.085,.043),W(n,at,0,.002,.031,.169,.052,.039),W(n,0xe8ffff,-t*.013,0,.062,.047,.046,.021);for(let n=0;n<4;n++){let r=n*.118,i=t*(.16+.076*n);Y(e,n===1?V:We,[[i,.493,.154],[i+t*.051,.276-r*.516,.416-n*.031],[i-t*.083,.031-r*.964,.512-n*.039]],.16-n*.011,.48)}Y(e,We,[[t*.472,.072,.124],[t*.413,-.217,.319],[t*.096,-.506,.324]],.199,.59),Y(e,V,[[t*.436,.083,.188],[t*.342,-.226,.466],[t*.077,-.524,.386]],.046,.559);for(let e=0;e<3;e++){let n=t*(.11+.084*e);h(m,[[n,.363,-.11],[n,.684+.06*e,-.27],[n+t*.247,.937-.117*e,-.52]],.135,!0)}}X(e,3039421,0,.227,.501,.108),Y(e,V,[[0,.089,.502],[0,-.23,.546],[0,-.545,.352]],.155,.847),r.visible=!1}else{for(let e of q){let t=H(m);t.scale.x=1;let r=[.359,.071,.207,0,.597,.311,.093,.14,.393,.286][a],s=e===1?.029:-.004;h(t,[[e*.186,.526,.166],[e*.394,.294,.289],[e*(.437+s),-.01,.247],[e*(.395+s),-r,.244]],.122,!0,o,e*.433,.827);for(let r=0;r<(n?3:5);r++){let s=r*(n?.8:.526),c=Math.cos(s)*e,l=-Math.sin(s),u=[.21,.091,.336,.22,.766,.402,.23,.164,.121,.414][a]*(.77+.34*Math.sin(15*r+a+e));h(a===4?i:t,[[c*.34,.326,l*.328-.135],[c*.459,.019,l*.429-.114],[c*.432,-.154,l*.36-.184],[c*(.463+.073*Math.cos(r)),-.191-u,l*.467-.247-u*.41]],.175,r%2==0,r%3==1?Z(o,1.16):o,e*s,.765)}}let e=(e,t,n,i,a,o,s)=>{let c=Math.abs(e/.464),l=.65-.157*c*c,u=.489-.177*c*c,d=Math.max(t+.134,l-.195),f=[[i*.57,.523-.088*c,-.185],[i,l,.031],[r(i,e,.53),d+.068,.338-c*.066],[e,r(d,t,.36),u],[n,t,u+.043]];h(m,f,a,s,o,-e*.811,.716)};function r(e,t,n){return e+(t-e)*n}if(a===1||a===7){for(let e=-3;e<=3;e++){let t=e/3,n=Math.abs(t),r=a===1?.999-.423*n:.748-.188*n,i=t*.416;h(m,[[i,.194+.091*(1-n),.418-.195*n],[i,.464,.258-.098*n],[i*.82,r-.131,-.036],[i*1.29,r,-.378],[i*1.43,r-.07,-.704]],.152,e%2==0,e%2?Z(o,1.142):o,-t*.48,.82),a===1&&h(m,[[i,.363,.186],[i*.9,r-.094,.031],[i*1.58,r+.107,-.222]],.099,!1,e%2?o:s,-t*.471,.86)}a===7&&e(.286,.176,.354,.016,.123,s,!0)}else if(a===0){e(-.421,-.22,-.424,-.117,.147,o,!0),e(-.325,.185,-.427,-.043,.158,Z(o,1.24),!0),e(-.162,.099,-.05,-.19,.151,o,!1),e(.404,-.295,.412,.155,.129,o,!0),e(.304,.025,.393,.052,.156,Z(o,1.42),!1),e(.171,.154,.319,-.023,.163,o,!0),e(.034,.023,.006,.103,.119,Z(o,1.4),!0);for(let e of q)h(m,[[.061*e,.544,-.102],[.047*e,.748,.022],[.196*e,.807,.152]],.045,!1,o,0,.542)}else if(a===6){for(let e=0;e<6;e++){let t=(e-2.5)*.143,n=.266+.242*Math.sin(e*.602);h(m,[[t*.816,.349,-.251],[t*.88,.533+.164*Math.sin(e*.74),-.047],[t-.056,n+.227,.277],[t-.171,n,.387-t*t],[t-.25,n-.11,.251]],.153,e%2==0,o,-.345,.781)}for(let e of q)for(let t=0;t<3;t++)h(m,[[e*.351,.046*t,.211],[e*.544,.064+.119*t,-.074],[e*.463,.171*t,-.52]],.119,t===1,t===2?s:o,e*.791)}else if(a===5)for(let t=-3;t<=3;t++){let n=t*.125;e(n,.179-.053*Math.cos(t*2.95),n+.036*t,n*.41,.128,t%2?o:Z(o,1.245),t%2==0)}else if(a===9)for(let t=-3;t<=3;t++){let n=t*.132;e(n,.112+.085*Math.sin(t*2.57)-.021*Math.abs(t),n-.089,n*.89+.106,.13,t===0?s:o,t%2==0),h(m,[[n*.448,.511,-.16],[n,.691,-.206],[n*1.284,.763-.142*Math.abs(t),-.566]],.176,!1,o,-n*.7,.618)}else{let t=a===2?.249:a===8?-.202:-.068;for(let n=-3;n<=3;n++){let r=n*.132,i=r<t?-1:1;e(r,(a===4?.245:a===2?.227:.235)-.18*Math.abs(n/3)**2+.064*Math.sin(n*3.761),r+.103*i,r*.538+t,.133,n%3?o:Z(o,1.125),n%2==0)}a===8&&e(.321,-.136,.361,-.181,.142,Z(o,1.17),!0)}if(a===0||a===8){let e=a===8?.58:.713;if(W(m,o,.014,e,-.346,.231,.222,.256),et(m,V,0,e+.078,-.373,.216,.023),a===0){for(let e=-2;e<=2;e++)h(i,[[0,.666,-.312],[-.153+.066*e,.817,-.533],[-.444+.12*e,.506,-.743],[-.556+.118*e,-.115,-.863],[-.913+.114*e,-.402+e*.073,-.902]],.169,e%2==0,o,-.459*e,.682);for(let e of q)G(m,t.coat,[[.01,.727,-.35],[.239*e,.872,-.262],[.341*e,.713,-.362],[.023,.674,-.331]],.064),h(i,[[0,.723,-.35],[e*.484,.581,-.489],[e*.679,.163,-.639],[e*.798,.137,-.679]],.079,!1,t.coat)}else{for(let e=0;e<5;e++)W(m,e%2?0xb82345:0xe77193,-.379+.118*Math.cos(e*1.257),.292+.113*Math.sin(e*1.257),.37,.089,.108,.078,1);W(m,V,-.379,.294,.448,.059,.062,.057);for(let e of q)g(m,e)}}if(a===7||a===1){for(let e=-3;e<=3;e++){let t=e*.108,n=1-Math.abs(e)*.207,r=a===7?.349:.011,i=Math.max(0,1-Math.abs(e)*.58);h(d,[[t,-.238-.086*i,.42-.015*e*e-.031*i],[t,-.366,.389-.018*e*e],[t*.68,-.427-n*r,.344]],.105,e%2==0,o,e*.14,.853)}if(a===7)for(let e of q)h(m,[[e*.063,-.201,.472],[e*.167,-.221,.469],[e*.315,-.342,.367]],.064,!0,s);if(a===1)for(let e of q)Y(m,4731974,[[e*.46,.075,.029],[e*.682,.324,.028],[e*.736,.561,-.059],[e*.626,.802,-.192]],.187,.89),X(m,0xe74918,e*.502,.156,.223,.103)}if(a===9){for(let e of q){let t=H(m,.313*e,.423,-.135);t.rotation.z=-e*.321,u.push(t),J(t,o,[[0,.242,.184],[.22,.147,.108],[.473,.012,.007]],9),Y(t,0xc2797f,[[0,.054,.164],[0,.192,.127],[0,.386,.064]],.12,.32),Y(m,o,[[e*.378,-.007,.197],[e*.46,-.149,.164],[e*.332,-.418,.389]],.137,.84)}J(m,1841707,[[-.489,.252,.263,0,.105],[-.349,.409,.438],[-.173,.458,.496]],18)}if(a===4&&!hotel){for(let e of q)G(m,V,[[0,.201,.53],[.196*e,.316,.501],[.356*e,.405,.329],[.45*e,.42,.175]],.018),h(m,[[.319*e,.318,.34],[.39*e,.53,.287],[.571*e,.743,.094]],.08,!1,K,e*.34);X(m,9865469,0,.237,.53,.075);let e=$e(m,V,-.191,.42,-.445,.546,.04,36,z*1.57);e.rotation.z=.876,X(m,at,.418,.297,.357,.076);for(let e=0;e<4;e++)W(m,K,.443-e*.035,.184-e*.071,.334,.028,.028,.028,8)}if(a===5)for(let e of q){let t=H(m,e*.224,.523,.397);t.rotation.y=e*.321,$e(t,V,0,0,0,.177,.038),W(t,2508633,0,0,0,.168,.169,.084),U(t,at,-.043,.019,.084,.032,.237,.012).rotation.z=-.61}if(a===6&&($e(m,K,.219,-.048,.469,.165,.016).rotation.y=.352,G(m,V,[[.38,-.043,.412],[.51,-.282,.319],[.426,-.355,.112],[.462,-.083,.06]],.01,11)),a===2)for(let e=0;e<3;e++){let t=.931-.18*e;h(m,[[.382,.282,.259],[.622,.476,.047],[.81+e*.054,t,-.066]],.101,!1,e%2?3442806:K,.305)}}}function g(e,t){G(e,V,[[0,.428,-.263],[t*.36,.528,-.149],[t*.619,.583,-.21]],.015,4)}function _(e,t,n){let[,,r,i,o]=ge[e],s=e===`calm`||e===`watch`,f=(t+a*.217)%5.2,p=s&&f>1.36&&f<2.04?Math.min(1,(f-1.36)*8,(2.04-f)*10):0,m=(a%2?1:-1)*p,h=n*11+m*14,g=e===`loss`?11:e===`call`?-4:s?Math.sin(t*1.5+a)*2:0;c.pose(e,h,g,e===`startled`?-14:s?4*Math.sin(t*2+a)-p*5:0),d.position.y=r===3?-.048:r===2||r===4?-.023:0,l.forEach((t,n)=>{let r=n?1:-1;t.rotation.z=r*o,t.scale.set(e===`startled`?.76:1,i,1),t.position.y=-.071-g*.0013,t.position.x=r*.222+h*76e-5}),u.forEach((n,r)=>{let i=r?1:-1,a=e===`wince`||e===`loss`||e===`tired`;n.rotation.z=-i*(a?.938:e===`startled`?.088:e===`focus`?.548:.321)+.169*m,n.rotation.x=a?-.49:e===`proud`?.26:.031*Math.sin(3*t+r)})}return{surface:p,flow:i,emote:_,animated:[...u,...l,...a===1||a===7?[d]:[]],dispose:c.dispose}}var bt={sola:{skin:0xffc292,hair:2431786,light:5716026,iris:9589549,coat:0xb72729,trim:0xffe6b3,scarf:1661301,leather:5319975,accent:0xff963c,width:1,leg:.976,skirt:.44,face:0},vesk:{skin:0xa35941,hair:9841696,light:0xf9692b,iris:0xffaf35,coat:3421512,trim:9646632,scarf:5710380,leather:3613752,accent:0xf9421b,width:1.32,leg:.96,skirt:.19,face:1},kiri:{skin:0xbe805e,hair:0xe4c48b,light:0xffe9bf,iris:3638648,coat:1470316,trim:0xf7e2b7,scarf:0xe99233,leather:6566968,accent:6418123,width:.958,leg:1.067,skirt:.13,face:2},orro:{skin:0xe8e1cb,hair:1384008,light:3296388,iris:8972539,coat:0xe8e5cf,trim:2438262,scarf:2700119,leather:2237756,accent:3566570,width:1.19,leg:1.036,skirt:.39,face:3},vela:{skin:0xffd3aa,hair:0xb7adcc,light:0xffefef,iris:7692441,coat:4339077,trim:0xb2c1f2,scarf:3285327,leather:3546942,accent:0xc892ff,width:.972,leg:1.04,skirt:.708,face:4},pip:{skin:0xe59b69,hair:9780514,light:0xe77033,iris:4361350,coat:9979948,trim:0xe5ac57,scarf:2713457,leather:4007978,accent:0xff9135,width:1.035,leg:.852,skirt:.144,face:5},rook:{skin:8276019,hair:1513258,light:3683408,iris:0xc89155,coat:2373226,trim:0xe7e1c3,scarf:5849480,leather:3219762,accent:4250623,width:1.017,leg:1.135,skirt:.61,face:6},ossa:{skin:8732971,hair:0xa99d99,light:0xf7eee0,iris:0xbda36a,coat:1397591,trim:2386280,scarf:2438205,leather:4533807,accent:5359534,width:1.441,leg:.986,skirt:.353,face:7},luma:{skin:0xf3bf99,hair:2169139,light:5453422,iris:9192554,coat:3549008,trim:0xe68c91,scarf:0xb52858,leather:1972276,accent:0xff80a4,width:.96,leg:1.07,skirt:.24,face:8},nix:{skin:8815514,hair:3355464,light:5854842,iris:0x9eeaf7,coat:2171958,trim:7834556,scarf:8071228,leather:2630196,accent:0x9d89ff,width:1.123,leg:1.018,skirt:.103,face:9}};function xt(e,t){let{face:n,leather:r,accent:i}=t,a=n===2?Z(r,1.65):V,o=n===1?0xa74a33:a,s=n===1?.071:.059,c=Z(r,.54);W(e,c,-.034,0,-.093,.109,s*2.08,.087,10),U(e,r,-.082,0,-.027,.105,s*3.98,.193,.39),U(e,o,-.126,0,-.025,.042,s*3.44,.158,.29),W(e,i,-.15,.018,-.026,.018,.049,.045,0);for(let t=0;t<4;t++){let n=(1.5-t)*s,i=s*(t===3?.459:.497),l=.041+i,u=H(e,0,n,0);u.rotation.z=(t-1.5)*-.024,G(u,c,[[-l,0,-.024],[-l,0,.012],[-.055,0,.052],[-.02,0,l],[.035,0,l],[l,0,.035],[l,0,-.023]],i*1.074,12);let d=t===3?o:a;G(u,d,[[-.097,0,.018],[-.075,0,.066],[-.039,0,l+.014],[.018,0,l+.015]],i*.962,6),W(u,d,.017,0,l+.014,i*.95,i*.943,i*.969,7),G(u,r,[[.03,0,l+.007],[l+.005,0,.051],[l+.005,0,-.02]],i,5),W(u,r,l+.005,0,-.021,i,i,i,7)}G(e,r,[[.009,s,-.104],[.079,1.19*s,-.066],[.112,s,.011],[.086,.49*s,.071]],s*.69,8),W(e,n===2?a:We,.089,.52*s,.075,.039,.043,.057,9).rotation.y=-.62}function St(e,t){let{leather:n,trim:r,accent:i}=t,a=Z(n,1.48);U(e,n,0,0,-.018,.209,.115,.198,.437),U(e,r,0,-.043,-.023,.185,.046,.152,.31);for(let t=0;t<4;t++){let n=.048*(t-1.5),r=[.153,.183,.194,.171][t],i=.083-.012*t;G(e,a,[[n,0,.015],[n*1.19,.003,r*.52],[n*1.38,.027,r*.907],[n*1.41,i,r]],.024,7),W(e,a,n*1.41,i,r,.024,.025,.024,7),(t===1||t===3)&&(Qe(e,V,n*1.407,i-.019,r-.004,.027,.027,.015,8).rotation.x=.35)}G(e,a,[[.039,0,-.067],[.107,.029,-.027],[.132,.061,.026],[.137,.093,.057]],.033,6),W(e,a,.137,.093,.057,.032,.034,.033,7),W(e,i,0,.053,.011,.042,.009,.042,9)}function Ct(e,t,n){let r=t.face,i=r===1||r===3||r===7,a=r===4||r===6,o=t.width,{coat:s,trim:c,leather:l,accent:u,scarf:d}=t,f=r<=2,p=[4,5,6,8].includes(r),m=H(e);m.scale.set(o,1,Math.sqrt(o));let h=H(m,0,.104,-.213),g=H(m,0,.776,-.19),_=H(m),v=[],y=[],b=H(m),x=-t.skirt;J(m,s,[[-.128,.341,.257],[.06,.282,.233],[.371,.266,.246],[.611,.344,.282],[.729,.345,.211],[.804,.132,.145],[.806,.03,.07]]),J(m,it,[[.663,.308,.171],[.737,.309,.235],[.854,.178,.15],[.94,.144,.14]]);for(let e of q){let i=H(h),o=a?.244:.169,l=t.skirt*(e===1?.98:1.14),u=-l-.109,d=e*(a?.225:r===0?.303:.275),f=r===0&&e===1?c:s;J(i,f,[[u,.015,.05,d,-.203],[u+.073,o*.75,.144,d,-.18],[-l*.53,o,.146,d*.926,-.087],[0,.145,.126,d*.747,.062]]),J(i,V,[[u+.069,o*.765,.15,d,-.18],[u+.109,o*.849,.16,d,-.16]]);let p=H(_);v.push(p),p.rotation.z=-e*.174;let g=a||r===0||r===7,y=e*(g?.332:.259);if(r!==4&&(J(p,f,[[x-.027,.009,.019,y,.281],[x+.051,g?.17:.098,.056,y*.92,.269],[-.062,g?.175:.124,.078,.211*e,.209],[.139,.141,.073,.129*e,.114]]),g&&Y(p,f,[[.19*e,.058,.099],[.316*e,-.199,.045],[.54*e,x-.063,-.113]],.181,.716,-e*.962),G(p,V,[[e*.079,.118,.201],[e*.146,-.043,.301],[y*.934,x+.043,.321]],.012,6),X(p,K,y*.961,x+.104,.324,.039)),Y(m,r===0&&e===1?We:c,[[e*.241,.774,.129],[e*.158,.644,.25],[e*.03,.291,.262]],.081,.327,.1),G(m,V,[[.24*e,.731,.164],[e*.112,.527,.293],[e*.026,.286,.259]],.013,6),!n)for(let t=0;t<4;t++)W(m,V,e*(.145-t*.012),.553-t*.078,.246,.021,.021,.018,8)}if(J(m,l,[[.061,.327,.27],[.174,.329,.271]]),J(m,V,[[.056,.328,.272],[.071,.328,.272]]),U(m,V,0,.111,.279,.196,.147,.045,.129),U(m,Ue,0,.111,.305,.127,.073,.025),U(m,K,0,.109,.321,.059,.025,.011),i){J(m,s,[[.179,.279,.243],[.418,.363,.273],[.604,.377,.286],[.757,.236,.133]],10);for(let e of q){let t=H(m,e*.18,.563,.189);t.rotation.z=.2*e,W(t,c,0,0,0,.23,.189,.128,1),G(t,V,[[-.21,-.008,.039],[0,-.131,.11],[.209,-.068,.044]],.022,8)}X(m,u,0,.524,.349,.116)}else{let e=tt(m,l,[-.248,.188,.166],[.261,.807,.174],.046,.061);e.position.z=.278,X(m,u,.091,.604,.331,.061)}for(let[e,t]of[.724,.786,.839].entries()){let n=W(m,e===0?Z(d,.688):d,0,t,0,.368-e*.026,.117,.321-e*.017,14);n.rotation.z=e===2?.033:S(r)}function S(e){return e%2?.137:-.123}if(X(m,K,-.221,.756,.225,.05),[0,2,5,8,9].includes(r)&&(Y(g,d,[[.19,0,-.026],[.445,.062,-.208],[.737,-.068,-.497],[.904,-.324,-.673],[1.038,-.32,-.741]],.138,.319,-.491),Y(g,Z(d,1.222),[[.19,-.014,-.036],[.422,.084,-.246],[.522,-.16,-.524],[.557,-.282,-.832]],.111,.333,-.26)),r===0||r===5||r===6||r===8){let e=H(b,.273,.007,.18);e.rotation.set(-.094,.32,.037),U(e,l,.075,0,0,.239,.255,.15,.09),U(e,Z(l,1.47),.073,.067,.056,.238,.109,.103,.181),U(e,V,.077,.007,.12,.057,.065,.027)}if(r===2||r===5){U(b,l,0,.403,-.349,.68,.686,.369,.117);for(let e of q)U(b,V,e*.216,.408,-.352,.06,.681,.383);let e=Qe(b,c,0,.726,-.401,.099,.101,.836);e.rotation.z=z/2}if(r===3&&!t.id)for(let e of q){let t=H(b,e*.276,.636,-.354);y.push(t);for(let n=0;n<6;n++){let r=e*(1.045-.128*n),i=.384-n*.188;Y(t,n%2?We:c,[[0,0,0],[r*.572,i+.056,-.105],[r,i,-.411]],.143,.57,-.31*e),tt(t,V,[.151*e,.041,-.069],[r*.904,i,-.321],.027,.009)}X(t,at,.223*e,.139,-.052,.102)}if((r===4||r===6||r===7)&&(J(h,s,[[x-.038,.34,.142,0,-.271],[x+.195,.476,.145,0,-.215],[.307,.368,.128,0,-.087],[.677,.328,.096,0,.008]]),J(h,V,[[x-.022,.361,.148,0,-.27],[x+.013,.394,.156,0,-.252]]),X(h,u,0,.171,-.271,.118)),r===8)for(let e of q){let t=U(b,d,.2*e,.23,-.322,.381,.24,.118,.281);t.rotation.z=e*.379}if(r===0){for(let e of q){let t=H(h);Y(t,s,[[.261*e,.339,.038],[.347*e,-.137,-.127],[.486*e,-.439,-.394],[.724*e,-.774,-.518]],.235,.481,e*.664),G(t,V,[[.369*e,-.218,-.096],[.498*e,-.472,-.27],[.721*e,-.765,-.511]],.024,7)}for(let e=-2;e<=2;e++)tt(m,V,[.141,.619,.317],[.198+e*.057,.527-.034*Math.cos(e),.314],.015,.007);X(m,at,.148,.651,.317,.082)}else if(r===1){J(_,l,[[-.449,.276,.053,0,.336],[-.288,.292,.058,0,.31],[.098,.199,.073,0,.238]],8);for(let e of q)G(_,V,[[.146*e,.051,.283],[.25*e,-.314,.342],[0,-.429,.401]],.022,7),Y(_,u,[[.038*e,-.363,.414],[.122*e,-.223,.389],[.084*e,-.065,.343]],.052,.36)}else if(r===2){for(let e=0;e<3;e++)Y(m,e===1?d:c,[[.177,.752,.154],[.347+e*.077,.698,.052],[.517+.095*e,.749+e*.126,-.063]],.112,.72,-.512);Y(_,d,[[.187,.112,.234],[.104,-.066,.344],[-.071,-.299,.342]],.144,.516)}else if(r===4){J(_,s,[[x-.044,.543,.487],[x+.119,.542,.492],[-.34,.51,.485],[-.186,.461,.41],[.031,.311,.183]],20),J(_,K,[[x-.046,.551,.496],[x+.009,.553,.505]],20),J(_,c,[[x+.055,.551,.502],[x+.084,.552,.503]],20);for(let e=0;e<11;e++){let t=H(_);const angle=(e-5)*.571, side=Math.sin(angle)**2
t.rotation.y=angle
Y(t,c,[[0,-.141,.384+.048*side],[0,-.401,.491+.034*side],[0,-.61,.51+.052*side]],.102,.239)
X(t,V,0,-.433,.51+.039*side,.036)}for(let e of q)G(m,V,[[e*.272,.748,.242],[e*.142,.569,.321],[0,.508,.368]],.012);X(m,at,0,.506,.364,.077)}else if(r===5){J(m,c,[[-.2,.339,.263],[.036,.334,.273],[.409,.28,.254],[.475,.262,.257]],13),U(m,l,0,.301,.286,.298,.196,.08,.16);for(let e of q)tt(m,l,[e*.227,.723,.321],[e*.136,.372,.31],.039,.062),W(m,V,e*.141,.401,.383,.039),Qe(b,c,e*.39,.426,-.326,.123,.117,.661,10)}else if(r===6){Y(b,s,[[-.27,.724,0],[-.564,.508,.086],[-.585,-.03,.033],[-.621,-.581,-.239]],.301,.607,-.942);for(let e of q)G(m,K,[[.261*e,.679,.242],[0,.412,.364],[-.269*e,.506,.223]],.013),Y(m,c,[[e*.329,.546,.057],[e*.379,.73,.048],[e*.435,.975,-.095]],.093,.72);for(let e=0;e<3;e++)U(m,V,-.178,.482-e*.063,.28,.092,.028,.025);X(m,at,0,.405,.352,.068)}else if(r===7)for(let e=-2;e<=2;e++){let t=H(_);t.rotation.y=e*.623;let n=.521-.061*Math.abs(e);J(t,c,[[-n,.078,.036,0,.362],[-n+.084,.144,.043,0,.389],[-.063,.126,.066,0,.305],[.016,.088,.057,0,.213]],8),G(t,K,[[-.125,-n+.132,.413],[0,-n+.063,.436],[.125,-n+.132,.413]],.016),X(t,u,0,-n+.237,.391,.053)}else if(r===8){J(m,d,[[.029,.349,.285],[.221,.319,.273]]),G(m,K,[[-.314,.115,.154],[0,.16,.286],[.304,.137,.169]],.018);for(let e=0;e<5;e++)W(m,e%2?c:d,.076*e-.208,.109+.023*Math.sin(e),.306,.04);for(let e=0;e<3;e++)Y(g,e%2?d:c,[[.198,-.089,-.264],[.505,-.383,-.596],[.872+.139*e,-.549-e*.06,-.681],[1.135+e*.06,-.438-e*.162,-.592]],.084,.248,-.683)}if(r===9){for(let e of q)Y(m,d,[[e*.275,.709,.204],[e*.375,.571,.143],[e*.398,.312,.181]],.147,.491,-e*.367),G(m,c,[[.232*e,.433,.188],[.085*e,.283,.301],[0,.255,.274]],.016);if(t.id==="ibis")ribbonPlumes(h,t);else G(h,t.hair,[[0,0,-.009],[.31,-.276,-.514],[.582,-.291,-.827],[.81,.066,-.912],[.892,.411,-.881]],.084),Y(h,c,[[.899,.22,-.881],[.896,.423,-.883],[.768,.712,-.813]],.143,.881)}let C=H(e.parent,0,t.leg),w=q.map(d=>{let m=t.leg*.5,h=H(C,.171*o*d,.006,0),g=H(h,0,-m,0),_=H(g,0,-m+.159,0),v=i?.182:.167;if(J(h,a?c:r===5?7623485:Ue,[[-m-.092,.001,.001],[-m-.071,.138,.129],[-.321,.161,.153],[-.191,.176,.161],[-.058,.158,.152],[.058,.105,.128]],10),J(g,l,[[-m+.144,.106,.113],[-m+.241,.139,.145],[-.1,.149,.153],[.044,v,.184],[.119,.153,.161],[.152,.115,.123],[.166,.066,.071],[.17,.001,.001]],12),J(g,i?s:c,[[.012,v,.179],[.014,v+.019,.206],[.079,v+.013,.196],[.108,v,.181],[.121,.146,.154]],12),et(g,V,0,.018,0,v+.009,.019,13),X(g,i?u:c,0,r===5?-.01:-.038,r===5?.155:.168,r===5?.063:.076),et(g,Z(l,1.791),0,-m+.224,0,.144,.029,12),J(_,it,[[-.154,.001,.001,0,.084],[-.154,.168,.259,0,.084],[-.082,.184,.282,0,.096]],12),J(_,i?s:l,[[-.089,.181,.275,0,.092],[-.023,.183,.262,0,.094],[.051,.164,.201,0,.047],[.154,.125,.142],[.207,.101,.111],[.209,.001,.001]],12),tt(_,V,[-.134,.009,.216],[.134,.009,.216],.025),U(_,i?K:V,0,-.04,.351,.135,.064,.042,.156),(r===5||r===8||r===1)&&J(h,r===5?c:Ue,[[-m+.018,.141,.144],[-m+.127,.218,.21],[-.15,.194,.199],[0,.117,.134]],12),r===2||r===8||r===9)for(let e=0;e<3;e++)et(g,r===2?We:r===8?c:5589091,0,-.046-e*.069,0,.142,.028,12).rotation.z=.23*d*(e%2?1:-1);r===1||r===7?(J(g,s,[[-m+.171,.135,.132],[-m+.251,.174,.17],[-.127,.19,.191],[.027,.218,.237],[.08,.18,.184]],8),X(g,u,0,-.009,.217,.08),_.scale.set(1.176,1.07,1.126)):(a||r===8)&&_.scale.set(.878,.95,.928);let y=H(e,d*(r===1?.422:i?.392:r===0?.404:.38)*o,r===1?.644:r===0?.665:.682,0),b=H(y,0,-.361,.032),x=H(b,0,-.31,.056),S=i?.178:.14;J(y,s,[[-.416,.001,.001],[-.412,.112,.111],[-.229,S,.159],[-.104,S*.93,S],[.012,.148,.155],[.097,.082,.096]],12);let w=H(y,0,.054,0);w.rotation.z=-.215*d;let T=i?.285:r===2?.145:.188;if(J(w,i?c:s,[[-.169,.086,.096],[-.167,T,.203],[-.066,T*.962,.207],[.033,T*.798,.164],[.107,.088,.09],[.111,.009,.008]],10),J(w,V,[[-.172,T+.006,.211],[-.14,T+.004,.215]],10),(i||!n)&&X(w,u,.035*d,-.068,.2,.062),r===7)for(let e=0;e<5;e++)W(w,e%2?We:0xc1ada1,.151*d,.021-e*.051,(e-2)*.071,.128,.111,.119,1);if(r===1)for(let e=0;e<3;e++){let t=H(w,.131*d,.032-e*.084,.03);Y(t,3416889,[[0,0,0],[d*.16,.084,.034],[d*(.243+e*.054),.232-.041*e,.021]],.123,.891),Y(t,u,[[.021*d,0,.085],[d*.167,.086,.143],[d*(.249+e*.047),.224-.055*e,.071]],.041,.477)}else if(r===3||r===7)for(let e=0;e<3;e++)Y(w,e===1?K:s,[[0,.097,0],[.188*d,.026,.113-e*.11],[d*.404,.082-e*.039,.217-e*.196]],.134,.814,d*.762);else if(r===0&&d===1)J(w,We,[[-.213,.091,.106],[-.211,.237,.26],[-.089,.22,.231],[.072,.127,.158],[.129,.061,.063]],10),X(w,u,0,-.073,.233,.073);else if(r===5)W(y,c,0,-.134,.016,.207,.211,.182);else if(r===8)for(let e=0;e<3;e++)et(y,Z(c,.7),0,-.177-e*.061,.018,.148,.019,12);let E=a?.222:i?.213:.148;if(J(b,a?s:i?c:l,[[-.31,.001,.001,0,.043],[-.308,E,E,0,.043],[-.237,E+.011,E+.006,0,.026],[-.098,E*.851,E*.874],[.057,.112,.121]],10),et(b,V,0,-.264,.036,E,.021,10),et(b,i?V:c,0,-.047,.004,E*.861,.016,10),r===4&&Y(b,s,[[0,-.069,-.051],[d*.16,-.289,-.013],[d*.218,-.549,-.174]],.181,.82),r===9)for(let e=-1;e<=1;e++)Y(x,c,[[e*.071,-.074,.059],[e*.082,-.149,.233],[e*.079,-.233,.354]],.038,.763);if(d===-1&&(f||p))return W(x,l,0,0,0,i?.129:.095,i?.134:.101,.112,10),{thigh:h,shin:g,foot:_,shoulder:y,elbow:b,palm:x};let D=i?.183:.137;U(x,i?l:Ue,0,-.044,.019,1.72*D,1.76*D,1.75*D,.266);for(let e=0;e<4;e++){let t=(e-1.5)*D*.406;U(x,i||r===0?V:l,t,-.075,D*.752,.391*D,.171,.105,.173)}return W(x,i?K:l,-d*D*.714,-.014,D*.728,.058,.087,.064,9),{thigh:h,shin:g,foot:_,shoulder:y,elbow:b,palm:x}}),T=H(w[0].palm,f?.016:p?0:-.032,f||p?0:-.034,f?r===1?.26:.201:p?.168:.121),E=H(T),D=H(T),O=(e,t,n)=>{for(let r=0;r<t;r++){let i=H(e);i.rotation.z=r*B/t,Y(i,r%2?K:u,[[0,n*.417,0],[.029,n*.782,0],[0,n*1.301,0]],.071,.365)}};if(f){xt(T,t);let e=r===0?1.297:r===1?.642:.76,n=H(T);tt(n,Ue,[0,-.54,0],[0,e,0],.043,.043,10);for(let e of q){let t=r===1?.173:.153;Qe(n,V,0,e*t,0,.055,.055,.029,10),et(n,V,0,e*(t+.047),0,.045,.008,10)}if(r===0){J(n,V,[[e-.46,.049,.051],[e-.228,.077,.081],[e,.029,.009]],8),$e(n,K,0,e,0,.166,.036),X(n,at,0,e,0,.104);for(let t of q)Y(n,V,[[0,e-.141,0],[t*.173,e+.026,0],[t*.087,e+.368,0]],.094,.529);Y(n,We,[[0,e+.081,0],[0,e+.232,0],[0,e+.623,0]],.074,.849),E.position.set(0,e+.623,0)}else if(t.id==="tor"){passBell(n,e);E.position.set(0,e,0)}else if(r===1){U(n,it,0,e,0,.81,.528,.504,.091);for(let t of q)U(n,l,.301*t,e,0,.243,.579,.612,.077),U(n,V,.216*t,e,0,.055,.61,.639,.118);X(n,u,0,e,.312,.177),E.position.set(0,e,0)}else O(D,5,.274),$e(D,V,0,0,0,.24,.022),D.position.y=e,E.position.copy(D.position)}else if(p)St(T,t),D.position.set(r===4?-.12:-.062,.448,.119),$e(D,V,0,0,0,.223,.018,20,r===4?z*1.54:B),r===4&&$e(D,K,0,0,0,.273,.017,20,z*.96),(r===6||r===8)&&O(D,r===6?4:5,.237),X(D,u,0,0,0,.134),E.position.copy(D.position);else if(r===7)for(let e of q){let t=H(w[e<0?0:1].elbow,e*.189,-.178,0);t.rotation.y=z*.5*e;for(let e of[.421,.343,.16])$e(t,e>.37?V:K,0,0,.083,e,.034,16);Qe(t,s,0,0,0,.408,.408,.152,14).rotation.x=z/2,X(t,at,0,0,.118,.144),e===-1&&(t.add(E),E.position.set(0,0,.166))}else r===9?E.position.set(.032,-.199,.233):E.position.set(.032,-.042,.067);return{tail:h,neck:g,limbs:w,held:f,cast:p,wand:T,tip:E,emitter:D,pack:b,panels:v,front:_,stance:C,wings:y}}var wt=e=>e===`attack`||e===`Q`||e===`W`||e===`E`||e===`R`,Tt={sola:{attack:[[[-29,-4,-7,9,-8],[-32,14,18],[29,14,11],19,7],[[44,16,7,16,17],[69,-9,-31],[-50,18,-8],83,-8],.46,.12],Q:[[[-34,2,-12,13,-7],[-43,29,24],[46,-7,33],10,23],[[53,10,12,8,14],[62,5,-26],[-31,33,5],67,-16],.54,.17],W:[[[24,5,-4,10,3],[13,29,14],[18,-11,51],24,22],[[-33,-6,-14,4,-4],[11,43,16],[88,16,4],-15,34],.39,.32],E:[[[-19,18,-6,21,0],[-44,11,13],[31,-4,33],46,25],[[23,25,16,18,16],[42,1,-16],[-72,22,-8],66,7],.26,.19],R:[[[-48,-10,-13,16,-13],[-32,27,27],[78,22,10],-22,35],[[41,8,7,23,11],[73,-2,-41],[46,-19,13],78,-14],.67,.24]},vesk:{attack:[[[-39,-6,-9,12,-11],[-14,36,30],[22,3,31],-3,24],[[61,19,16,22,17],[43,11,-23],[-41,22,-8],58,-6],.59,.2],Q:[[[-20,-9,-5,6,-5],[58,39,24],[1,7,21],-13,27],[[27,26,9,26,17],[27,8,-16],[-15,35,-9],91,5],.61,.22],W:[[[-14,11,5,17,-5],[24,16,24],[15,19,18],-1,16],[[-32,6,-12,23,-3],[14,23,11],[65,-6,48],5,14],.32,.48],E:[[[-37,-7,-15,12,-5],[47,48,14],[39,31,3],-13,32],[[33,21,17,29,11],[22,17,-22],[0,41,-11],75,9],.49,.23],R:[[[-27,-14,-13,7,-13],[106,45,17],[61,15,26],-33,14],[[33,32,9,31,20],[29,8,-24],[-29,36,9],112,2],.73,.36]},kiri:{attack:[[[-25,7,-11,12,-4],[-16,8,24],[34,24,24],42,23],[[53,10,12,8,12],[55,12,-27],[-47,34,9],46,-12],.39,.08],Q:[[[13,3,-22,6,-3],[11,49,9],[4,-6,38],58,31],[[69,4,22,12,9],[68,-12,-36],[-29,49,-7],47,-31],.27,.05],W:[[[-21,3,-9,11,-7],[1,21,28],[18,4,13],19,14],[[12,-11,15,4,0],[48,42,-28],[16,64,-18],-11,36],.18,.43],E:[[[27,23,27,17,4],[38,26,-13],[-42,55,1],57,21],[[-31,12,-15,16,6],[-26,26,18],[53,19,-6],19,36],.48,.15],R:[[[-32,-13,-29,4,-5],[105,23,8],[31,62,-12],-29,4],[[61,27,22,26,15],[19,22,-23],[-26,45,4],99,-16],.61,.18]},orro:{attack:[[[-17,-7,-6,1,-4],[20,-8,48],[7,15,17]],[[38,13,7,4,13],[92,6,-20],[-38,19,5]],.5,.16],Q:[[[-30,-3,8,4,-7],[5,47,18],[42,8,22]],[[19,14,-3,7,6],[69,49,-17],[52,46,-31]],.43,.26],W:[[[31,-5,7,0,-1],[93,9,23],[-4,34,11]],[[-21,9,-12,15,3],[-8,28,-12],[89,9,-9]],.59,.24],E:[[[-24,33,-28,7,5],[-56,35,-11],[63,21,-24]],[[19,2,24,4,7],[66,47,-19],[-5,53,5]],.63,.12],R:[[[4,17,0,20,-6],[38,-18,66],[62,-22,57]],[[0,-14,0,0,2],[74,61,-19],[77,60,-35]],.69,.31]},vela:{attack:[[[18,-7,-6,4,-4],[-16,31,14],[17,-13,45],-19,36],[[-36,7,14,6,10],[47,12,-42],[-9,20,-8],53,-21],.4,.22],Q:[[[-46,-4,-16,7,-7],[-53,43,22],[24,24,15],7,39],[[44,8,25,10,6],[61,-6,-43],[8,53,-4],61,-18],.46,.09],W:[[[21,6,13,9,-4],[1,21,28],[35,35,19],19,18],[[-49,-9,-14,3,2],[25,45,4],[72,-6,-21],-9,53],.54,.22],E:[[[-17,11,-16,12,0],[-22,29,14],[37,9,35],19,24],[[41,12,13,17,9],[25,33,-34],[-31,54,-12],37,34],.53,.08],R:[[[-56,-11,-28,4,-7],[57,31,-8],[-27,51,-6],-35,11],[[20,-4,8,5,1],[51,6,-36],[56,22,-18],45,-8],.67,.21]},pip:{attack:[[[-17,13,7,12,-4],[8,16,16],[5,-7,16],21,11],[[24,-11,-8,9,4],[63,-4,-23],[9,3,32],46,-8],.62,.11],Q:[[[-31,9,-19,14,-9],[-22,15,33],[53,18,-4],26,11],[[17,-13,19,4,7],[99,5,-13],[-21,27,6],16,1],.42,.09],W:[[[15,5,11,5,0],[21,24,22],[0,-4,28],2,33],[[-19,28,-7,28,11],[7,7,-12],[18,12,-14],81,-19],.57,.29],E:[[[-13,20,-9,23,5],[37,-5,21],[6,6,42],44,5],[[18,17,8,19,11],[-21,38,4],[67,29,-16],56,39],.47,.23],R:[[[-43,10,-9,23,-4],[46,31,22],[37,-4,12],15,24],[[36,-15,13,16,-7],[88,15,-9],[27,15,36],17,-7],.57,.26]},rook:{attack:[[[-32,-2,-4,8,-6],[-21,15,27],[47,-7,12],4,9],[[29,2,8,4,7],[44,1,-37],[7,-12,18],68,-18],.61,.15],Q:[[[-61,3,-8,11,-8],[-38,16,11],[83,9,-25],44,19],[[48,7,5,12,12],[71,6,-54],[-31,18,17],66,-11],.67,.24],W:[[[17,11,4,14,2],[9,18,14],[26,4,33],21,11],[[-21,-9,-12,0,-4],[87,19,-24],[4,3,32],-36,6],.46,.24],E:[[[18,5,18,9,0],[-23,38,11],[76,2,-19],11,22],[[-36,9,-17,14,1],[31,19,-33],[-17,37,11],51,-9],.58,.09],R:[[[-53,2,5,11,-6],[-34,12,34],[78,-1,-28],39,-5],[[28,12,-7,23,3],[54,-1,-41],[52,-6,-16],69,-20],.78,.31]},ossa:{attack:[[[-34,-7,-9,15,-9],[-9,25,18],[28,-4,44]],[[58,11,15,14,14],[65,4,-21],[-23,18,16]],.54,.19],Q:[[[17,-11,6,4,-7],[89,26,0],[48,36,3]],[[-22,24,-11,29,16],[29,8,-26],[11,19,-22]],.58,.17],W:[[[0,2,0,6,-6],[-11,33,15],[-6,31,17]],[[0,12,0,27,-4],[55,-17,46],[57,-17,45]],.26,.54],E:[[[-47,25,-22,21,7],[-37,27,3],[57,-11,38]],[[-62,11,9,25,16],[11,26,25],[79,-17,-23]],.55,.31],R:[[[2,-13,0,9,-5],[101,47,8],[98,45,9]],[[3,27,0,34,7],[21,5,-27],[20,6,-29]],.7,.32]},luma:{attack:[[[-12,1,8,8,-3],[14,-4,39],[42,-6,12],14,-9],[[51,13,-9,9,9],[74,3,-17],[-38,15,18],34,2],.51,.17],Q:[[[-45,12,-16,17,-7],[-34,25,37],[33,6,31],21,22],[[67,22,18,17,17],[65,11,-11],[-66,23,-17],56,-15],.5,.08],W:[[[22,18,7,16,4],[22,-7,33],[33,-6,41],27,-9],[[-13,-11,-12,6,-3],[64,36,-7],[76,18,-5],-18,29],.56,.32],E:[[[52,9,-14,11,7],[48,-5,24],[22,26,37],37,-21],[[-42,12,21,18,-8],[2,48,-15],[20,49,-17],22,34],.66,.18],R:[[[-48,13,16,19,-5],[16,-5,35],[20,-8,44],19,-6],[[9,-14,-6,6,1],[87,36,-1],[74,32,12],-22,23],.63,.21]},nix:{attack:[[[-31,11,6,14,-7],[1,26,32],[41,-5,14]],[[63,17,24,16,16],[78,5,-23],[-51,26,1]],.36,.08],Q:[[[0,5,2,13,-5],[35,58,7],[37,56,8]],[[14,24,-8,22,15],[69,-17,-23],[88,-18,-25]],.37,.12],W:[[[-49,14,9,24,-4],[56,6,18],[36,11,29]],[[39,12,-15,13,1],[17,47,-9],[8,51,-14]],.22,.44],E:[[[22,32,-15,17,7],[-61,25,2],[-43,39,8]],[[-17,31,12,26,16],[56,1,-28],[71,-4,-33]],.49,.19],R:[[[-63,9,-14,14,-3],[-25,36,37],[71,-4,11]],[[53,25,21,23,15],[76,14,-24],[-11,32,-17]],.62,.11]}},Et=Math.PI/180,Dt=Math.PI*2;function Ot(e){return e<=0?0:e>=1?1:e*e*(3-2*e)}var kt=class{turn=0;bow=0;bank=0;lower=0;forward=0;tilt=0;twist=0;raise=[0,0];open=[0,0];bend=[0,0];coil=0;hit=0;follow=0;amount=0;wave=0;clear(){this.turn=this.bow=this.bank=this.lower=this.forward=this.tilt=this.twist=0,this.coil=this.hit=this.follow=this.amount=this.wave=0,this.raise.fill(0),this.open.fill(0),this.bend.fill(0)}sample(e,t,n,r=!1){let i=I[e],a=i[t],[o,s,c,l]=Tt[e][t],u=i.contact[t]||a*(e===`nix`?.56:.228),d=t===`R`&&`beamEnd`in i?i.beamEnd:u,f=n/u,p=(n-d)/(a-d),m=Ot(f/c),h=Math.sin(Math.PI*Ot(Math.max(0,p)/(.55+.3*l))),g=Ot((f-c*.71)/(1-c*.71)),_=Ot((f-c)/(1-c)),v=Ot((f-c*.89-.11)/((1-c)*.89)),y=1-Ot((p-l)/(1-l)),b=1-Ot((p-l*.46)/(1-l*.46)),x=m*(1-g)*b,S=g*b,C=m*(1-_)*y,w=_*y,T=m*(1-v)*y,E=v*y,D=Math.max(0,Math.min(1,(n-u)/Math.max(.001,d-u)));this.coil=C,this.hit=w,this.follow=h,this.amount=C+w,this.wave=D,this.turn=(o[0][0]*x+s[0][0]*(S+.145*h))*Et,this.bow=(o[0][1]*x+s[0][1]*S)*Et,this.bank=(o[0][2]*x+s[0][2]*(S+.24*h))*Et,this.lower=(o[0][3]*x+s[0][3]*S)*.01,this.forward=(o[0][4]*x+s[0][4]*(S+.08*h))*.01,this.tilt=((o[3]??0)*T+(s[3]??0)*(E+.18*h))*Et,this.twist=((o[4]??0)*T+(s[4]??0)*E)*Et;for(let e=0;e<2;e++){let t=e?2:1,n=e?S:w,r=e?x:C;this.raise[e]=(o[t][0]*r+s[t][0]*n)*Et,this.open[e]=(o[t][1]*r+s[t][1]*n)*Et,this.bend[e]=(o[t][2]*r+s[t][2]*n)*Et}if(t===`attack`&&r){let t=e===`nix`||e===`kiri`||e===`sola`?1:-1;this.turn+=t*(C*.38-w*.29),this.bank-=.23*w,this.raise[0]+=t*(.293*C-.202*w),this.raise[1]+=.29*w,this.open[0]+=.17*C+.08*w,this.tilt+=.16*C-.153*w,this.lower+=.068*w}if(t===`R`){if(e===`sola`){let e=Math.sin(D*6*Math.PI)**2*w;this.forward-=.047*e,this.bow-=.048*e,this.bend[0]+=.106*e,this.raise[1]-=.131*e}else if(e===`vela`){let e=Math.sin(D*Dt)*w;this.raise[0]+=.62*e,this.raise[1]-=.74*e,this.turn+=.351*e,this.twist+=.58*e,this.open[0]+=.235*(1-Math.cos(D*Dt))*w}else if(e===`nix`){let e=Math.sin(D*Dt*1.5)**2*w;this.turn-=1.686*e,this.bank-=.632*e,this.raise[0]-=1.54*e,this.raise[1]+=1.762*e,this.open[0]+=.405*e,this.open[1]-=.537*e}else if(e===`rook`){let e=Math.sin(Math.PI*D)*w;this.bow-=.239*e,this.forward-=.097*e,this.tilt-=.157*e}else if(e===`pip`){let e=Math.sin(Math.PI*3*Ot((n/u-.81)/.52))**2;this.bow-=.148*e,this.bend[0]+=.248*e,this.lower+=.049*e}else if(e===`ossa`){let e=Math.sin(Dt*f)*x;this.raise[1]-=.62*e,this.raise[0]+=.57*e,this.turn+=.415*e}else e===`vesk`&&(this.lower+=.071*h,this.bow+=.086*h)}else if(e===`sola`&&t===`W`){let e=Math.sin(Dt*n/a)*this.amount;this.twist+=.62*e,this.raise[0]-=.44*e}else e===`luma`&&t===`E`?(this.raise[0]-=.41*h,this.raise[1]+=.49*h):e===`kiri`&&t===`Q`&&(this.open[0]+=.487*h,this.twist-=.47*h)}},At={sola:{walk:[.347,.114,.42,.044,.052,.107,.061,.035,.127,.042,.112,.413,.13,.13],run:[.464,.407,.94,.037,.069,.215,.156,.246,.258,.085,.273,.823,.17,.05],stroll:[.035,.048,.086,.032,.059,.188,.07,.026,-.086],sprint:[-.244,.183,.272,.033,.065,.65,.84,.308,-.206],seconds:1.07,step:.309},vesk:{walk:[.364,.164,.49,.141,.102,.168,.085,.061,.153,.096,.133,.257,-.26,.29],run:[.436,.326,.76,.123,.102,.234,.122,.218,.184,.111,.202,.501,-.19,.24],stroll:[.095,.142,.114,-.049,.125,.179,.015,.11,.018],sprint:[.22,.205,.135,.151,.148,.413,.282,.226,.014],seconds:1.28,step:.364},kiri:{walk:[.342,.205,.59,.038,.069,.125,.104,.027,.174,.085,.226,.472,.31,.32],run:[.494,.506,1.09,.043,.095,.23,.219,.166,.263,.136,.477,.802,.28,.27],stroll:[.186,.035,.118,-.08,.241,.066,.126,.19,.08],sprint:[.046,.269,.391,-.168,.416,.357,.511,.391,.156],seconds:.926,step:.292},orro:{walk:[.138,.086,.27,.084,.037,.018,.026,.012,.06,.035,.109,.157,.15,.05],run:[.177,.125,.46,.054,.082,.039,.086,.466,.077,.137,.096,.158,.54,.12],stroll:[-.075,.253,.158,.184,.28,.068,0,0,-.102],sprint:[-.538,.447,-.147,.79,.194,.092,0,0,-.315],seconds:1.241,step:.383},vela:{walk:[.291,.098,.322,.025,.05,.082,.039,-.039,.121,.033,.037,.264,.39,.069],run:[.373,.253,.57,.03,.047,.143,.064,.113,.148,.049,.091,.348,.513,.079],stroll:[.052,.127,.045,-.126,.171,.033,.13,-.086,-.11],sprint:[.118,.267,.049,-.467,.454,-.124,.258,-.105,-.259],seconds:1.27,step:.241},pip:{walk:[.355,.23,.626,.087,.069,.143,.107,.102,.181,.117,.287,.472,.01,.21],run:[.457,.479,1.11,.075,.077,.222,.174,.341,.267,.159,.45,.81,.032,.197],stroll:[.061,.019,.233,.2,.013,.303,.099,.044,.124],sprint:[.177,.098,.214,.031,.061,.561,.375,.123,.113],seconds:.826,step:.368},rook:{walk:[.374,.113,.427,.055,.045,.103,.047,.009,.117,.045,.089,.357,.199,.042],run:[.456,.314,.769,.048,.062,.193,.113,.151,.156,.068,.163,.669,.314,.082],stroll:[-.074,.093,.005,-.076,.122,.095,.01,.005,-.091],sprint:[-.329,.123,.357,.097,.145,.563,.392,-.087,-.316],seconds:1.145,step:.33},ossa:{walk:[.36,.116,.344,.152,.127,.185,.072,.042,.162,.088,.207,.175,-.162,.035],run:[.451,.289,.727,.145,.138,.263,.147,.212,.227,.139,.317,.328,-.214,.063],stroll:[.121,.095,.141,.121,.038,.093,0,0,-.095],sprint:[.352,.152,.381,.595,.068,.117,0,0,-.123],seconds:1.396,step:.406},luma:{walk:[.33,.172,.585,.036,.059,.182,.052,.153,.133,.045,.103,.33,.25,.108],run:[.493,.344,.978,.037,.039,.272,.073,.423,.114,.052,.202,.241,.347,.06],stroll:[.038,.007,.246,-.184,.041,.189,.213,.103,.13],sprint:[-.643,.134,-.163,-.921,.209,-.137,.772,.154,.234],seconds:1.019,step:.305},nix:{walk:[.369,.154,.49,.067,.091,.226,.034,.218,.225,.081,.385,.472,.303,.184],run:[.527,.497,1.12,.076,.115,.309,.176,.532,.318,.158,.937,.974,.14,.112],stroll:[.113,.012,.249,.196,.129,.175,0,0,-.184],sprint:[.26,.1,.398,.194,.085,.311,0,0,-.171],seconds:1.12,step:.325}};function jt(e,t,n,r){return Ne(e,t,n,r,At[e.champId].step)}var{sin:Mt,cos:Nt,sqrt:Pt,atan2:Ft}=Math,{lerp:It,clamp:Lt,euclideanModulo:Rt}=o,zt=()=>({x:0,y:0,z:0,pitch:0,roll:0,turn:0}),Bt=class{feet=[zt(),zt()];axis=new ne;angles=new M;plant=0;lift=0;center=0;wave=0;contact(e,t,n){this.plant=2*n/t,this.center=e*B-this.plant*z,this.lift=.5-.5*Nt(2*this.center),this.wave=Mt(this.center)}targets(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=t.face===3&&!t.id,_=t.leg-.161;u=Math.max(u,t.leg*.75+(t.face===1||t.face===7?.084:t.face===5?.039:0)+c*(t.face===9?.1:t.face===5?.067:.036));for(let t=0;t<2;t++){let v=2*t-1,y=this.feet[t],b=e[t].foot.scale,x=Rt(n+t*.5,1),S=Lt((x-this.plant)/(1-this.plant),0,1),C=S*(1-S),w=r*(1-this.plant)*C*(1-2*S)*Math.exp(-6.8*C),T=x<this.plant?i-r*x:i*(2*S*S*(3-2*S)-1)-w,E=Mt(z*S)**2,D=Mt(B*S),O=o*E*(1.15-1.39*S),ee=a*E*(1.19-.45*S),te=It(.067+.042*h,s+.028*E,c),k=Lt(p,0,1);if(y.x=v*te-d,y.z=It(-v*(.111+m),T,c)-f+v*k*.203,y.pitch=O*c+.345*k,y.roll=-v*.033*E*c,y.turn=v*(.122+.065*h-.081*c),y.y=.154*b.y+ee*c+(t?.115:.272)*k,g){let e=Mt(B*n+t*z);y.z=It(-v*.153,-.146-.24*l+e*.112,c),y.y+=.087+.118*l*c+(t?.049:.012)+.034*e*c,y.pitch=.231+(.21+.429*l+.12*e)*c}else{let e=Math.max(.17*b.z*-Mt(y.pitch),.344*b.z*Mt(y.pitch));y.y=Math.max(y.y,.154*b.y*Nt(y.pitch)+e+.159*Math.abs(y.roll)),y.z=Lt(y.z,-_*.854,_*.854)}y.turn+=v*.084*D*c;let A=y.y+Pt(Math.max(.02,_*_-y.x*y.x-y.z*y.z))-.006;u=Math.min(u,A)}for(let n=0;n<2;n++){if(!g)limitFold(t.leg,this.feet[n],u,e[n].foot.scale);rollFoot(this.feet[n],e[n].foot.scale,u,t.leg*.5,t.leg*.5-.159)}return u}solve(e,t,n,r){let i=t.leg*.5,a=i-.159;for(let t=0;t<2;t++){let{thigh:o,shin:s,foot:c}=e[t],l=this.feet[t],u=Math.max(.142,n+.006-l.y),d=Math.hypot(u,l.x),f=Math.acos(Lt((d*d+l.z*l.z-i*i-a*a)/(2*i*a),-.984,.999)),p=-Ft(l.z,d)-Ft(a*Mt(f),i+a*Nt(f));o.rotation.set(p,0,Ft(l.x,u),`ZXY`),s.rotation.x=f,c.quaternion.copy(o.quaternion).multiply(s.quaternion).invert().multiply(this.axis.setFromEuler(this.angles.set(l.pitch,l.turn,l.roll,`YXZ`))),r[t].rotation.x=-Math.max(0,-p)*.526}}},{sin:Q,cos:Vt}=Math,{clamp:Ht,lerp:Ut,smoothstep:$}=o,Wt=e=>Math.atan2(Q(e),Vt(e)),Gt=class{id;match;release;root=H();rig=H(this.root);hips=H(this.rig);crown=H(this.hips,0,1.324,.024);outfit;skull;sockets;costume;bones=[];previous=[];history=[];tangent=[];lead=new ne;rootVelocity=new i;lastRoot=new i;gesture=new kt;balance=new Bt;previousDt=0;previewClock=0;pace=1;blendSpan=.1;combo=!1;attackTick=-1/0;offset=new i;disposed=!1;carrying=!1;yaw=0;lean=0;time=-1/0;action=``;blend=0;phase=0;run=0;strafe=0;expression=`calm`;hurtTick=-1/0;achievement=-1/0;kills=0;level=0;recoil=0;constructor(e,t,n,hotel=false){this.hotel=hotel;this.id=e,this.match=t,this.release=n;let r=bt[e];this.hips.position.y=r.leg,this.rig.scale.setScalar(be[e]/(r.leg+1.922)),this.outfit=hotel?palmaSuit(this,r,e,t):Ct(this.hips,r,t),this.skull=yt(this.crown,r,t,hotel);if(hotel)palmaDetails(this,r,e,t);else if(r.id)secondOutfit(this,r);let{limbs:[i,a],wand:o,tip:s}=this.outfit,c=H(this.hips,0,.512,.134);this.sockets={hand:o,rightHand:o,offhand:a.palm,leftPalm:a.palm,leftHand:a.palm,elbow:i.elbow,chest:c,core:c,base:this.root,head:this.crown,tip:s,eyes:H(this.crown,0,-.018,.442),pommel:H(o,0,r.face<3?-.54:-.092,0),footL:a.foot,leftFoot:a.foot,footR:i.foot,rightFoot:i.foot,heel:i.foot,LeftToeBase:H(a.foot,0,-.154,.343),RightToeBase:H(i.foot,0,-.154,.343)},this.bones=[this.hips,this.outfit.stance,this.crown,this.skull.flow,this.outfit.tail,this.outfit.neck,this.outfit.front,...this.outfit.panels,this.outfit.pack,...this.outfit.wings,...this.outfit.limbs.flatMap(e=>Object.values(e))],this.costume=rt(this.rig,[...this.bones,o,this.outfit.emitter,...this.skull.animated],r.leg),this.ground=makeGroundTest(this),this.costume.edge.visible=!t,ct(this.rig),this.previous=this.bones.map(()=>new ne),this.history=this.bones.map(()=>new ne),this.tangent=this.bones.map(()=>new ne),this.show(`pose`,0)}socket(e){return(this.sockets[e]??this.root).getWorldPosition(new i)}carry(e){this.carrying=e}detail(e){this.costume.edge.visible=e===!0,this.costume.body.castShadow=e!==!1,this.skull.surface.castShadow=e!==!1}show(e,t){this.dropTick=-1;this.fallSide=this.rearHit=this.carryX=this.carryZ=0;this.time=-1/0,this.run=this.lean=this.recoil=this.strafe=this.phase=this.previousDt=0,this.previewClock=t,this.pace=1,this.combo=!1,this.attackTick=-1/0,this.pose(pe(e),t,t,0,!0)}preview(e,t,n){e===`attack`&&this.action!==`attack`&&(this.combo=this.previewClock-this.attackTick<1.65&&!this.combo,this.attackTick=this.previewClock),this.previewClock+=n,this.pose(pe(e),t,this.previewClock,n,!1)}update(e,t,n,r,i){let a=He(e,t,r),o=t<this.time||t-this.time>.25||(!e.dead&&this.action==="death");rememberMotion(this,e,a,n,o);this.time=t,this.root.position.set(a.x,a.h,a.y);let s=Wt(z/2-a.facing-this.yaw),c=I[this.id],l=wt(a.action)?c.contact[a.action]*.77-a.seconds:1/0,u=Ut(8,21,$(Math.abs(s),.18,1.41)),d=Math.max(n*u,Math.abs(s)*(l<=0?1:n/(n+l))),f=Ht(s,-d,d);this.yaw=Wt(this.yaw+(o?s:f)),this.root.rotation.y=this.yaw,this.lean=o?0:Ht(this.lean*Math.exp(-n*8)-f,-1,1),o?this.recoil=0:a.hurt>this.hurtTick?this.recoil=1:this.recoil*=Math.exp(-n*12),this.hurtTick=a.hurt,o?this.achievement=-1/0:(e.kills>this.kills||e.level>this.level)&&(this.achievement=t),this.kills=e.kills,this.level=e.level;let p=i===`victory`||i===`defeat`?i:t-a.hurt/60<.186?`hurt`:i??(t-this.achievement<.865?`proud`:void 0),m=a.guard!==void 0&&c.contact.W===0&&a.guard<c.W&&!e.dead&&!e.cast&&!e.dash&&!e.stunT,h=e.moving&&e.movedDist>0&&(!m||this.id!==`nix`)&&!e.dash&&!e.dead,g=h?$(a.speed,.56,.94):this.pace;this.pace=o?g:Ut(this.pace,g,1-Math.exp(-n*16)),h&&(this.phase=jt(e,r,this.pace,o)),a.action===`attack`&&this.attackTick!==e.animStartTick&&(this.combo=!o&&e.animStartTick-this.attackTick<167&&!this.combo,this.attackTick=e.animStartTick),this.pose(m?`W`:a.action,m?a.guard:a.seconds,t,n,o,a.speed,p,e.hp<.257*e.stats.hpMax,h)}begin(e,t){if(t)this.blend=0;else if(e!==this.action){let t=e==="death"?.076:wt(e)?Math.min(.092,(I[this.id].contact[e]||.103)*.42):e===`stunned`?.069:e===`run`||e===`walk`?.123:.156;this.blend=this.blendSpan=t;let n=this.previousDt?Math.min(3,.043/this.previousDt):0;this.rootVelocity.copy(this.hips.position).sub(this.lastRoot).multiplyScalar(n).clampLength(0,.128),this.offset.copy(this.hips.position);for(let e=0;e<this.bones.length;e++){let t=this.bones[e].quaternion,r=this.tangent[e].copy(this.history[e]).invert().multiply(t);r.w<0&&r.set(-r.x,-r.y,-r.z,-r.w);let i=Math.min(n,.295/Math.max(1e-4,2*Math.acos(Ht(r.w,-1,1))));r.copy(this.lead.identity().slerp(r,i)),this.previous[e].copy(t)}}this.action=e,this.lastRoot.copy(this.hips.position);for(let e=0;e<this.bones.length;e++)this.history[e].copy(this.bones[e].quaternion)}finish(e){if(this.previousDt=e,this.blend<=0)return;this.blend=Math.max(0,this.blend-e);let t=1-this.blend/this.blendSpan,n=1-$(t,0,1),r=1-Math.exp(-t*this.blendSpan/.043);for(let e=0;e<this.bones.length;e++)this.lead.identity().slerp(this.tangent[e],r).premultiply(this.previous[e]),this.bones[e].quaternion.slerp(this.lead,n);this.hips.position.lerp(this.offset,n).addScaledVector(this.rootVelocity,n*r)}pose(e,t,n,r,i,a=1,o,s=!1,c){let{id:l,hips:u,crown:d,skull:f,balance:p,gesture:m}=this,{limbs:h,tail:g,neck:_,emitter:v,pack:y,panels:b,front:x,stance:S,wings:C}=this.outfit,w=bt[l],T=w.face,E=At[l],D=I[l],O=T===1||T===7,ee=T===4||T===6,te=T===3&&l!=="brin",k=T===8||T===9;this.begin(e,i);let[A,ne,re]=ke[l],ie=c??(e===`run`||e===`carryRun`||e===`walk`);c===void 0&&ie&&(this.pace=e===`walk`?0:1,this.phase=e===`walk`?t/E.seconds:t/ne-re);let ae=this.pace;this.run=i?+ie:Ut(this.run,+ie,1-Math.exp(-r*(ie?31:26)));let j=this.run,M=e=>Ut(E.walk[e],E.run[e],ae),oe=e=>Ut(E.stroll[e],E.sprint[e],ae)*j,se=A/this.rig.scale.x*Ut(E.step,1,ae),N=w.leg*M(0);p.contact(this.phase,se,N);let P=p.wave*j,le=Vt(p.center)*j,ue=M(13)*le,de=p.lift*j*(1+ue),fe=Vt(p.center*2+.59)*j,F=Ht(a-1,0,.7)*j,pe=Q(n*(O?2.19:2.93)+T*2.1),me=n*1.93+T*.9,he=e===`death`?$(t,0,.67):0,ge=e===`defeat`?$(t,0,1.1):0,ve=e===`celebrate`?$(t,.1,.64):0,L=e===`recall`?$(t,0,.64):0,ye=+(e===`stunned`),be=this.carrying||e.startsWith(`carry`)?1:0;this.strafe=i?be:Ut(this.strafe,be,1-Math.exp(-r*17));let xe=0,Se=0,Ce=0,we=0;if(wt(e)){m.sample(l,e,t,this.combo);let n=D.contact[e],r=e===`attack`?void 0:ce[l].skills[e].effect,i=Ht(t/D[e],0,1);if(r?.kind===`dash`){let i=Ht(t/n,0,1);we=4*i*(1-i),xe=we*r.arc/this.rig.scale.x,(T===9||T===6)&&(Se=(T===6?-1:1)*B*$(i,.014,1)),(T===5||T===4)&&(Ce=(T===4?-1:1)*B*$(i,.035,.953)),T===2&&e===`R`&&(Se=-B*$(i,.065,.921)),(T===0||T===7)&&(we*=.27)}else e===`W`&&T===9?(Se=B*$(i,.07,.93),xe=.733*Q(z*i),we=Q(z*i)):e===`R`&&(O&&(xe=(T===1?.842:.374)*Q(z*$(t,.073,n))),ee&&(xe=(T===4?.439:.129)*(m.hit+.73*m.coil)),T===8&&(Se=B*$(t,0,n),xe=.38*Q(z*$(t,0,n))),we=Math.min(1,xe))}else m.clear();let Te=m.coil+(e===`hasteF`?Q(z*Ht(t/D.hasteF,0,1)):0),R=m.hit+(e===`blinkD`?Q(z*Ht(t/D.blinkD,0,1)):0),Ee=e===`W`?R:0,De=Q(4.8*n+.35+j*1.3),Oe=te?.169+.074*De+j*(.08+.125*ae):0,Ae=-M(9)*le+m.bank-.156*this.lean+.123*ye*Vt(n*5.83),je=(k?.094:.026)+M(7)*j+.101*F+.042*fe+m.bow+.177*ge-.144*this.recoil,Me=[-.331,-.177,-.379,.031,.385,-.198,-.257,.235,-.389,.237][T]+oe(8)-M(8)*le+m.turn,Ne=Ut(k?.095:.043,M(5),j)+m.lower+.225*ge+.026*F,Pe=Oe+xe+.173*L,Fe=w.leg-Ne+.012*pe+M(6)*de,Ie=.014*pe*(1-j)-M(4)*le-.087*this.lean-.067*m.bank,Le=m.forward-.066*this.recoil,Re=e===`attack`?.106*m.amount:e===`R`?.127*m.amount:.054*m.amount,ze=p.targets(h,w,this.phase,se,N,M(1)*w.leg,M(2),M(3),j,ae,Fe,Ie,Le,we,Re,m.amount),Be=T===4?.677:.59;u.position.set(Ie,ze+Pe+Be*(1-Vt(Ce)),Le-Be*Q(Ce)),u.rotation.set(je+Ce,Se+Me,Ae+.127*he,`YXZ`),d.rotation.set((this.match?-.187:0)-.765*je-.024*pe+.054*Te+.263*ge-.127*ve-.058*R+.024*fe,-.789*Me+.074*Q(me)+this.lean*.31,-Ae*.658+Q(me*.5)*.042+.16*ye),this.expression=_e(l,T,e,t,n,o,s),f.emote(this.expression,n,this.lean),this.expression===`wince`&&(d.rotation.x-=.09),this.expression===`proud`&&(d.rotation.z+=.05);let Ve=Q(p.center*2-.88)*j;if(f.flow.rotation.set(.079*pe+(.147+.219*ae)*j+.217*we+.187*R+.101*Ve,.139*Q(me)+.23*this.lean-.41*m.turn+.146*P,Ae*.46),g.rotation.set((.194+.315*ae)*j+.078*Ve+.064*pe+.219*we+.138*R+(T===0?.145:0),(T===9?.513:.185)*P-.27*m.turn+.223*this.lean,.046*Q(me)-.17*le),_.rotation.set((.118+.205*ae)*j+.158*Ve+.161*pe+.23*R,.271*P+.217*this.lean-.318*m.turn,-.161*le+.078*Q(me)),te){y.rotation.x=.159*De+.24*Te-.288*R;for(let t=0;t<2;t++){let r=t*2-1,i=C[t],a=e===`Q`?.56:e===`R`?.89:.371,o=De*(.247+.182*j)+a*R-.43*Te+.217*we;i.rotation.y=r*(.286+Vt(n*4.8)*.178+.42*j-.32*R+.24*Te),i.rotation.z=r*o+.27*this.lean+.16*m.bank}}else(T===5||T===2)&&y.rotation.set(.062*fe+.08*Te-.071*m.follow,.049*P,-Ae*.36);x.rotation.x=-.049*pe-(T===4?.383:.095)*j-.127*we,p.solve(h,w,ze,b);for(let e=0;e<2;e++){let{shoulder:t,elbow:n,palm:r}=h[e],i=e*2-1,a=!e,o=a?ve:Math.max(L,this.strafe),s=i*(Vt(p.center+M(12)+.14*ue)*j)*M(e+10)*(1+.171*F+.075*ue),c=(a?[.039,.016,.021,.179,-.276,.178,-.098,.01,.249,.341][T]:[.085,.233,-.123,.162,-.291,-.213,.323,.077,.249,-.306][T])-(m.raise[e]+oe(e*3)+s)-o*1.934,l=(a?[.53,.507,.527,.37,.551,.428,.332,.569,.491,.318][T]:[.311,.353,.391,.455,.503,.137,.26,.483,.392,.491][T])+.043*pe+oe(e*3+1)+.061*P*i+m.open[e]+.149*o,u=a&&this.outfit.held,d=a&&this.outfit.cast,f=d?.31+.163*Ee+.237*we:u?(T===1?.29+.271*Ee+.344*we:.123+.211*Ee)+.077*R:0;if(o>0&&!a){
  c=Ut(c,-1.78-.12*s,o)
  l=Ut(l,.83+.07*s,o)
}
if(!a)l=Math.max(l,T===6?.53:T===5?.518:T===9?.66:.31)
if(T===1&&a){
  c-=.24*$(je+.47*Math.max(0,Ae-.13),.31,.63)
  l=Math.min(l,1.27)
}
if(!a&&(T===0||T===5)){
  c=Math.max(c,-1.89)
  l+=.104*$(-c,.8,1.65)
}
if(a&&T===6)l+=.114*o
const reach=a?0:(T===9?.47:.32)*$(-c,.54,1.14)
t.rotation.set(c,-.147*i+.106*R-f+.27*i*o+reach,i*l,`YXZ`);let g=a?[.743,.583,.896,.436,1.024,.454,1.144,.576,.438,.639][T]:[.302,.481,.518,.71,.309,1.325,.759,.629,.361,.78][T];if(n.rotation.x=-Ht(g+oe(e*3+2)+m.bend[e]+.048*pe+.234*s-.109*i*P,.074,1.972),T===9&&!a&&(n.rotation.x=Math.max(n.rotation.x,-.98)),!a&&o&&(n.rotation.x=Ut(n.rotation.x,-.65,o)),r.rotation.set(-.094-.139*R-.129*s,.081*i*P,-.039*i-.115*i*m.bank),u||d){let e=c+n.rotation.x+r.rotation.x,t=(T===0?.127:T===1?.203:T===2?.364:-.201)+oe(6)+m.tilt-.259*ve-.104*s,i=(u?T===0?.622:T===2?.819:.651:.413)+oe(7)+m.twist,a=Ht(t-e,u?.68:.31,u?2.34:2.41);r.rotation.set(r.rotation.x+a,.071*Q(me)+.057*P,i,`XYZ`)}}v.rotation.z=(ee?.67:1.74)*n+R*2.235,S.rotation.set(Ce,Se,0,`YXZ`),e==="death"&&settleFall(this,t,w),this.finish(r),S.position.copy(u.position),fitCloth(this,w),this.ground(e==="death"?t:-1)}dispose(){this.disposed||(this.disposed=!0,this.costume.skeleton.dispose(),this.costume.body.geometry.dispose(),this.skull.surface.geometry.dispose(),this.skull.dispose(),this.root.removeFromParent(),this.release(this))}};
// Fit the visible costume after mixing actions. Use rig coordinates so grounding
// never moves the gameplay root, cancels an airborne arc, or feeds into the
// next frame's animation velocity. Every vertex in the costume has one pivot.
function makeGroundTest(actor) {
  const { body, skeleton } = actor.costume
  const { position, skinIndex } = body.geometry.attributes
  const spans = []
  for (let start = 0, end; start < position.count; start = end) {
    const index = skinIndex.getX(start)
    end = start + 1
    while (end < position.count && skinIndex.getX(end) === index) end++
    const low = new i(Infinity, Infinity, Infinity)
    const high = new i(-Infinity, -Infinity, -Infinity)
    const point = new i()
    for (let j = start; j < end; j++) {
      point.fromBufferAttribute(position, j)
      low.min(point)
      high.max(point)
    }
    spans.push({ pivot: skeleton.bones[index].parent, start: start * 3,
      end: end * 3, low, high, bind: skeleton.boneInverses[index].clone().multiply(body.bindMatrix) })
  }
  // Only the Y row is needed. Traverse once per pivot, with the actor's root
  // and scene transforms excluded. Reject whole spans above the contact plane.
  const transforms = new Map([[actor.rig, new oe()]])
  const nodes = []
  function local(pivot) {
    if (!transforms.has(pivot)) {
      const parent = local(pivot.parent)
      const matrix = new oe()
      transforms.set(pivot, matrix)
      nodes.push({ pivot, parent, matrix })
    }
    return transforms.get(pivot)
  }
  for (const span of spans) span.pose = local(span.pivot)
  const skin = new oe()
  const vertices = position.array
  return (deadTime) => {
    for (const { pivot, parent, matrix } of nodes) {
      pivot.updateMatrix()
      matrix.multiplyMatrices(parent, pivot.matrix)
    }
    let floor = deadTime > 0 ? Infinity : 0
    for (const { start, end, low, high, pose, bind } of spans) {
      const m = skin.multiplyMatrices(pose, bind).elements
      const x = m[1], y = m[5], z = m[9], h = m[13]
      const bound = h + x * (x > 0 ? low.x : high.x) +
        y * (y > 0 ? low.y : high.y) + z * (z > 0 ? low.z : high.z)
      if (bound >= floor - 1e-6) continue
      for (let j = start; j < end; j += 3) {
        floor = Math.min(floor, h + x * vertices[j] + y * vertices[j + 1] + z * vertices[j + 2])
      }
    }
    // Keep a sole, knee or the back planted throughout the transfer.
    if (floor > 0) floor *= Math.min(1,deadTime/(actor.id==="orro"?.29:.13))
    actor.rig.position.y = -floor * actor.rig.scale.y
  }
}

// Limit the heel lift on a folded leg. Otherwise the ankle folds into the
// thigh on a quick recovery. Keep the support foot's position and timing.
function limitFold(leg, target, base, boot) {
  const upper = leg * .5, lower = upper - .159
  const limit = upper*upper + lower*lower + 2*upper*lower*Math.cos(2.04)
  const minDrop = Math.sqrt(Math.max(.02, limit - target.z*target.z - target.x*target.x))
  const sole = .154 * boot.y
  const maxLift = Math.max(0, base + .006 - minDrop - sole)
  const lift = target.y - sole
  if (lift > maxLift && lift > 0) {
    target.pitch *= maxLift / lift
    target.roll *= maxLift / lift
    target.y = sole + maxLift
  }
}

// Time of the shoulder / back contact, twist, lateral travel and lead leg.
// The same clock drives mesh, ground debris and the landing sound.
const fallStyles = {
  sola: [0.64, 0.32, 0.22, 1],
  vesk: [0.59, -0.18, 0.12, -1],
  kiri: [0.62, 0.43, 0.33, 1],
  orro: [0.79, -0.21, 0.16, -1],
  vela: [0.73, 0.21, 0.18, 1],
  pip: [0.55, -0.31, 0.19, 1],
  rook: [0.71, -0.34, 0.22, -1],
  ossa: [0.6, 0.15, 0.15, 1],
  luma: [0.72, 0.21, 0.19, -1],
  nix: [0.61, -0.37, 0.31, -1],
  tor: [0.57, 0.18, 0.13, 1],
  brin: [0.58, -0.24, 0.18, -1],
  senn: [0.7, -0.18, 0.18, -1],
  eira: [0.68, 0.32, 0.27, 1],
  tarn: [0.63, -0.39, 0.29, -1],
  ibis: [0.69, 0.36, 0.28, 1],
  fen: [0.57, 0.25, 0.19, -1],
  quin: [0.66, -0.35, 0.32, 1],
  muir: [0.64, -0.17, 0.14, -1],
  rue: [0.67, -0.27, 0.23, 1],
};
const supports = {
  // Back, hips, right and left arm angles in the two costumes.
  sola: [
    [1.4, 1.06, 1.02, 1.59],
    [1.26, 1.34, 1, 1.11],
  ],
  vesk: [
    [1.4, 1.21, 0.93, 1.05],
    [1.31, 1.37, 0.83, 1.01],
  ],
  kiri: [
    [1.2, 1.23, 0.88, 1.59],
    [1.2, 1.26, 1.21, 1.46],
  ],
  orro: [
    [1.63, 1.07, 1.1, 1.18],
    [1.58, 1.2, 1.11, 1.21],
  ],
  vela: [
    [1.56, 1.08, 1.2, 1.3],
    [1.39, 1.4, 0.84, 0.94],
  ],
  pip: [
    [1.2, 1.1, 1.59, 1.59],
    [1.2, 1.13, 1.4, 1.46],
  ],
  rook: [
    [1.42, 1.15, 1.48, 1.59],
    [1.27, 1.41, 0.86, 1.12],
  ],
  ossa: [
    [1.53, 0.89, 1.49, 1.59],
    [1.63, 0.64, 1.59, 1.59],
  ],
  luma: [
    [1.32, 1.28, 1.26, 1.05],
    [1.27, 1.41, 0.89, 1],
  ],
  nix: [
    [1.27, 1.04, 1.59, 1.59],
    [1.37, 0.87, 1.59, 1.59],
  ],
  tor: [
    [1.54, 1.21, 0.92, 0.94],
    [1.47, 1.36, 0.83, 0.9],
  ],
  brin: [
    [1.7, 0.76, 1.33, 1.45],
    [1.6, 1.03, 1.25, 1.39],
  ],
  senn: [
    [1.62, 0.96, 1.52, 1.59],
    [1.62, 0.99, 1.45, 1.59],
  ],
  eira: [
    [1.62, 1.08, 1.2, 1.31],
    [1.47, 1.41, 0.83, 0.9],
  ],
  tarn: [
    [1.63, 1.02, 1.1, 1.39],
    [1.63, 1.04, 1.3, 1.51],
  ],
  ibis: [
    [1.38, 1.1, 1.59, 1.59],
    [1.26, 1.3, 1.35, 1.52],
  ],
  fen: [
    [1.63, 0.85, 1.55, 1.39],
    [1.47, 1.35, 0.82, 0.9],
  ],
  quin: [
    [1.62, 1.06, 1.37, 1.53],
    [1.62, 1.09, 1.37, 1.59],
  ],
  muir: [
    [1.84, 0.41, 1.39, 1.58],
    [1.84, 0.29, 1.59, 1.59],
  ],
  rue: [
    [1.52, 1.24, 0.95, 1],
    [1.47, 1.39, 0.8, 0.94],
  ],
};
const falls = new WeakMap();
export function registerFall(unit, source) {
  const style = fallStyles[unit.champId];
  if (!style) return 0.65;
  // A strike from the flank transfers the weight to the far shoulder.
  const lateral = source ? Math.sin(unit.facing - Math.atan2(source.y - unit.y, source.x - unit.x)) : 0;
  const rear = source ? Math.max(0, -Math.cos(unit.facing - Math.atan2(source.y - unit.y, source.x - unit.x))) : 0;
  falls.set(unit, {
    tick: unit.deathTick,
    rear,
    side: Math.abs(lateral) > 0.23 ? -Math.sign(lateral) : Math.sign(style[1]),
  });
  return style[0];
}

// Preserve the last rendered velocity through knock-ups and interrupted runs.
// Work in the local frame, leaving collision, tracking and the respawn point alone.
function rememberMotion(actor, unit, pose, dt, cut) {
  if (!unit.dead) {
    actor.fallSide = actor.rearHit = actor.dropFrom = actor.carryX = actor.carryZ = 0;
    actor.dropTick = -1;
    actor.stepX = cut ? 0 : pose.x - actor.root.position.x;
    actor.stepZ = cut ? 0 : pose.y - actor.root.position.z;
    actor.stepTime = dt;
    return;
  }
  const sample = falls.get(unit);
  actor.fallSide = sample?.tick === unit.deathTick ? sample.side : 0;
  actor.rearHit = sample?.tick === unit.deathTick ? sample.rear : 0;
  if (actor.dropTick !== unit.deathTick) {
    actor.dropTick = unit.deathTick;
    actor.dropFrom = cut ? 0 : Math.max(0, actor.root.position.y);
    const x = actor.stepX || 0,
      z = actor.stepZ || 0,
      step = actor.stepTime;
    const delta = Math.hypot(x, z);
    actor.carryX = actor.carryZ = 0;
    if (!cut && step > 0 && delta < Math.max(14, 420 * step)) {
      const gain = Math.min(0.3, (0.115 * delta) / (step * actor.rig.scale.x));
      const theta = Math.atan2(x, z) - actor.yaw;
      actor.carryX = gain * Math.sin(theta);
      actor.carryZ = gain * Math.cos(theta);
    }
  }
  if (actor.dropFrom > 0) {
    const u = Math.min(1, pose.seconds / (fallContact(actor.id) * 0.95));
    pose.h += actor.dropFrom * (1 - u * u);
  }
}
function settleFall(actor, t, style) {
  const { limbs, stance, wings, tail, neck, pack, emitter } = actor.outfit;
  const { hips, crown } = actor;
  const f = style.face,
    [contact, twist, reach, lead] = fallStyles[actor.id];
  const side = actor.fallSide || Math.sign(twist);
  const heavy = style.width > 1.15,
    hover = actor.id === "orro";
  const x = t / contact,
    age = t - contact;
  const agile = f === 2 || f === 6 || f === 9;
  const caster = f === 4 || f === 8;
  const shell = actor.id === "muir";
  const s = (v, a, b) => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const ease = (a, b) => s(x, a, b);
  const blend = ease(0, 0.24);
  const mix = (a, b) => a + (b - a) * blend;
  const hit = ease(0, 0.17) * (1 - ease(0.17, 0.42));
  const buckle = ease(0.13, 0.61) * (1 - ease(0.61, 1.09));
  const drift = ease(0.11, 1.09);
  // Accelerate under gravity. Keep a sharp change in velocity at contact.
  const fall = Math.max(0, Math.min(1, (x - 0.36) / 0.64));
  const down = fall * fall * (1.48 - 0.48 * fall);
  const bounce = age > 0 && age < 0.17 ? Math.sin((Math.PI * age) / 0.17) * (1 - age / 0.17) : 0;
  const flex = s(age, 0, 0.115) * (1 - s(age, 0.115, 0.3));
  const relax = s(age, 0.06, 0.38);
  const brace = ease(0.18, 0.64) * (1 - ease(0.64, 1.03));
  const rear = actor.rearHit || 0;
  const skid = 1 - (1 - Math.min(1, x / 1.12)) ** 2;
  const stagger = ease(0.14, 0.47) * (1 - ease(0.47, 0.94));
  const sweepTurn = agile ? side * 0.57 * ease(0.2, 0.77) * (1 - 0.47 * ease(0.77, 1.21)) : 0;
  const turn = side * Math.abs(twist) * (1.18 * drift - 0.47 * relax);
  const travel = (heavy ? 0.54 : 0.68) * style.leg;
  const [lie, rest, right, left] = supports[actor.id][Number(actor.hotel)];
  const yaw =
    turn + 0.13 * side * hit + sweepTurn + side * 0.38 * rear * stagger + side * (caster ? 0.22 : 0.09) * stagger;
  // First the sternum recoils. Hips retreat as the support leg folds.
  // The torso overtakes the pelvis only in the last third of the fall.
  const pitch =
    0.02 +
    rear * (0.43 * hit + 0.17 * stagger) -
    (caster ? 0.38 : 0.25) * hit +
    (heavy ? 0.43 : caster ? -0.08 : 0.15) * buckle -
    (lie + 0.04) * down +
    0.083 * bounce +
    0.02 * relax;
  hips.rotation.set(
    mix(hips.rotation.x, pitch),
    mix(hips.rotation.y, yaw),
    mix(hips.rotation.z, -side * (0.15 * hit + 0.29 * brace + 0.053 * down - 0.024 * relax)),
    "YXZ",
  );
  hips.position.set(
    mix(
      hips.position.x,
      side * (reach * (drift + (agile ? 0.86 : 0) * stagger) + 0.26 * rear * drift) + (actor.carryX || 0) * skid,
    ),
    mix(hips.position.y, style.leg - 0.052 - 0.305 * buckle - (style.leg - 0.38) * down),
    mix(
      hips.position.z,
      (actor.carryZ || 0) * skid +
        rear * (0.92 * skid + 0.43 * down) -
        0.091 * hit -
        (agile ? 0.13 * stagger : 0) -
        travel * (0.58 * ease(0.14, 0.7) + 0.42 * ease(0.58, 1.12)),
    ),
  );
  stance.rotation.set(
    mix(stance.rotation.x, -0.09 * buckle - rest * down + 0.045 * flex),
    mix(stance.rotation.y, 0.64 * turn + 0.62 * sweepTurn),
    mix(stance.rotation.z, -0.066 * side * buckle),
    "YXZ",
  );

  const lag = ease(0.19, 0.34) * (1 - ease(0.4, 0.7));
  crown.rotation.set(
    mix(crown.rotation.x, -0.07 + 0.25 * hit - 0.22 * lag + 0.29 * brace + 0.31 * down - 0.14 * flex),
    mix(crown.rotation.y, side * (-0.21 * hit + 0.14 * brace - 0.25 * down - 0.09 * relax)),
    mix(crown.rotation.z, side * (0.13 * hit - 0.16 * brace - 0.12 * down + 0.055 * flex)),
  );
  const drag = ease(0.44, 1.11);
  tail.rotation.set(
    mix(tail.rotation.x, 0.21 * hit - (f === 9 ? 0.18 : 0.48) * drag),
    mix(
      tail.rotation.y,
      actor.id === "tarn" ? -1.42 * ease(0.25, 0.82) : f === 9 ? -1.54 * drag : side * (0.27 * brace + 0.06 * drag),
    ),
    mix(tail.rotation.z, 0.13 * turn),
  );
  neck.rotation.set(
    mix(neck.rotation.x, 0.14 * hit - 0.25 * drag),
    mix(neck.rotation.y, -0.59 * drag),
    mix(neck.rotation.z, 0.08 * turn),
  );
  actor.skull.flow.rotation.set(
    mix(actor.skull.flow.rotation.x, 0.16 * lag - (f === 0 ? 0.18 : f === 4 ? 1.07 : 0.63) * drag + 0.09 * flex),
    mix(actor.skull.flow.rotation.y, -0.24 * turn),
    mix(actor.skull.flow.rotation.z, 0.08 * turn),
  );
  if (f === 0) actor.skull.flow.rotation.set(0.09 * drag, side * 1.42 * drag, side * 0.36 * drag, "YXZ");
  pack.rotation.x = mix(pack.rotation.x, 0.08 * brace + (hover ? 0.04 : shell ? 0.2 : 0) * down);
  pack.rotation.y = mix(pack.rotation.y, 0);
  pack.rotation.z = mix(pack.rotation.z, 0);
  emitter.rotation.z = 1.42 * (Math.min(t, contact) + 0.16 * relax);
  for (let j = 0; j < 2; j++) {
    const k = j * 2 - 1,
      close = k === side,
      bent = k === lead;
    const { thigh, shin, foot, shoulder, elbow, palm } = limbs[j];
    const bend = ease(close ? 0.14 : 0.22, close ? 0.6 : 0.7) * (1 - ease(0.64, 1.03));
    const fold = (shell ? 0.17 : bent ? 0.81 : 0.35) * down + (close ? 1.45 : 1.17) * bend + 0.12 * hit + 0.19 * flex;
    const kick = (!bent ? 0.26 : 0.11) * ease(0.64, 0.99) * (1 - s(age, 0, 0.22));
    const thighPitch = -0.45 * fold - (heavy ? 0.62 : 0.48) * bend - kick - 0.11 * hit;
    thigh.rotation.set(
      mix(thigh.rotation.x, thighPitch),
      mix(thigh.rotation.y, 0),
      mix(thigh.rotation.z, k * (0.09 + 0.08 * drift + 0.106 * bend)),
      "ZXY",
    );
    shin.rotation.x = mix(shin.rotation.x, fold);
    foot.rotation.set(
      mix(foot.rotation.x, -0.04 - 0.25 * bend + (bent ? -0.08 : 0.21) * down + 0.19 * kick),
      mix(foot.rotation.y, k * (0.09 + 0.29 * ease(0.66, 1.19))),
      mix(foot.rotation.z, k * 0.065 * ease(0.6, 1.09)),
    );
    // Let the near arm brace briefly. The other hand is still moving
    // when the shoulder touches, then its elbow and wrist go slack.
    const open = ease(close ? 0.19 : 0.28, close ? 0.74 : 0.92);
    const release = s(age, close ? -0.08 : 0.005, close ? 0.14 : caster ? 0.29 : 0.235);
    const sweep = open * (1 - release);
    shoulder.rotation.set(
      mix(
        shoulder.rotation.x,
        -0.03 -
          0.21 * hit -
          (close ? 0.04 : caster && actor.id !== "senn" ? 0.67 : 0.25) * sweep +
          (j ? left : right) * ease(close ? 0.66 : 0.76, close ? 1 : 1.16),
      ),
      mix(shoulder.rotation.y, -0.15 * k + 0.08 * turn),
      mix(
        shoulder.rotation.z,
        k *
          ((j ? 0.46 : 0.54) +
            0.21 * hit +
            (j ? 0.35 : 0.13) * open -
            (shell ? 0.41 : 0.19) * release +
            0.15 * sweep),
      ),
      "YXZ",
    );
    elbow.rotation.x = mix(
      elbow.rotation.x,
      -(0.74 - 0.18 * j) - 0.2 * hit + (actor.id === "senn" ? 0.36 : -0.09) * sweep + (j ? 0.39 : 0.49) * release,
    );
    const grip = !j && (actor.outfit.held || actor.outfit.cast);
    palm.rotation.set(
      mix(palm.rotation.x, (grip ? 0.96 : -0.06) + 0.14 * sweep - (grip ? 0.65 : 0.1) * open),
      mix(palm.rotation.y, 0.1 * k * drift),
      mix(palm.rotation.z, grip ? (actor.outfit.held ? 1.4 : 0.54) : -0.09 * k),
    );
    if (wings[j]) {
      wings[j].rotation.y = mix(wings[j].rotation.y, k * (0.49 + 0.35 * hit - 0.85 * drag));
      wings[j].rotation.z = mix(wings[j].rotation.z, k * (0.48 * brace + 0.13 * drag));
    }
  }
}
export function fallContact(id) {
  return fallStyles[id]?.[0] ?? 0.65;
}


// A long gown turns with the lower body. Short coats have separate halves
// so the lead knee lifts its own panel without moving the opposite hem.
function fitCloth(actor, style) {
  const { front, stance, limbs, panels } = actor.outfit
  const right = Math.max(0, -limbs[0].thigh.rotation.x)
  const left = Math.max(0, -limbs[1].thigh.rotation.x)
  const lift = Math.max(right, left)
  front.quaternion.copy(actor.hips.quaternion).invert().multiply(stance.quaternion)
  const f = style.face
  if (f === 4) {
    const folded = Math.max(0, Math.min(1, (.71 - actor.hips.position.y) / .39))
    let trail = 0
    for (const { thigh, shin } of limbs) {
      const back = .52*Math.sin(thigh.rotation.x) + .361*Math.sin(thigh.rotation.x+shin.rotation.x)
      trail = Math.max(trail, .71*thigh.rotation.x, 1.21*(back-.105))
    }
    front.rotateX(-.29*lift + .275*trail - .16*folded)
    front.scale.set(1+.135*lift+.071*trail, Math.min(1, Math.max(.768, (actor.hips.position.y-.042-.19*lift-.228*trail)/.754)), 1+.36*lift+.891*trail-.195*folded)
  } else {
    const apron = f === 1 || f === 7
    const angle = apron ? .7*lift : f === 2 ? .53*lift : 0
    front.rotateX(-angle)
    for (let j=0; j<2; j++) {
      const panel = panels[j]
      const knee = j ? left : right
      panel.rotation.x = angle - .93*knee
      panel.rotation.z = (j ? 1 : -1)*(.04 + .11*knee)
    }
  }
}

// Roll a trailing foot around the front edge of the sole instead of folding
// the toes through the knee. Re-solve the two-link leg at the lifted ankle.
// A supported toe keeps its world position until the stride releases it.
function rollFoot(target, boot, base, upper, lower) {
  const sole = .154*boot.y, toe = .343*boot.z
  const { x, y, z, pitch, turn, roll } = target
  const initial = toe*Math.cos(pitch) - sole*Math.sin(pitch)
  const contact = Math.max(0, Math.min(1, 1 - (y-sole)/.23))
  // The stride introduces lateral roll only once the foot leaves support.
  const recovery = Math.min(1, 1-contact+Math.abs(roll)*132)
  const limit = boot.z > 1 ? .5 : .56
  let tilt = pitch
  for (let n=0; n<5; n++) {
    const drop = Math.max(.142, base+.006-target.y)
    const across = Math.hypot(drop,target.x)
    const d2 = across*across + target.z*target.z
    const knee = Math.acos(Ht((d2-upper*upper-lower*lower)/(2*upper*lower),-.984,.999))
    const angle = Math.atan2(upper*Math.sin(knee), lower+upper*Math.cos(knee))-Math.atan2(target.z,across)
    const needed = Math.min(1.034 + .52*recovery, Math.max(pitch, angle-limit))
    if(Math.abs(needed-tilt)<.001) break
    tilt += (needed-tilt)*.82
    const c = Math.cos(tilt), s = Math.sin(tilt)
    const shift = contact*(initial - toe*c + sole*s)
    target.x = x + Math.sin(turn)*shift
    target.z = z + Math.cos(turn)*shift
    target.y = Math.max(y, Math.max(sole*c + toe*s, .082*boot.y*c + .378*boot.z*s) + 1.91*Math.abs(roll))
    target.pitch = tilt
  }
}

async function Kt(e=[`sola`,`vesk`],t=`full`){let n=new Set(e),r=new Set,i=!1;return{async load(e){if(i)throw Error(`Cast library has been disposed`);for(let t of e)n.add(t)},has:e=>n.has(e),unload(e){for(let t of r)if(t.id===e)return!1;return n.delete(e)},create(e,hotel=false){if(i)throw Error(`Cast library has been disposed`);if(!n.has(e))throw Error(`Pilot has not been loaded: `+e);let a=new Gt(e,t===`match`,e=>r.delete(e),hotel);return r.add(a),a},dispose(){if(!i){i=!0;for(let e of r)e.dispose();n.clear()}}}}var qt=e({Fitting:()=>en}),Jt={sola:[0xffca6c,8316415,-.143],vesk:[0xff8140,0xf8dc92,-.35],kiri:[0xaddde3,0xe3ba94,-.37],orro:[8834047,0xffe19f,-.08],pip:[0xf0bc7a,0xa8c9bd,-.38],vela:[0xbab2e3,0xa2b9eb,-.27],luma:[0xffc597,9091551,-.21],nix:[0xb7a5da,9746667,-.38],ossa:[0xadceae,0xf0c492,-.27],rook:[9563647,0xffcf8e,-.29]},Yt=`
varying vec2 uvx;
uniform vec3 hue;
uniform float u;
uniform float pulse;
uniform float wave;
uniform vec3 feet[4];
uniform vec3 track;
float foot(vec2 p, vec3 a, vec3 b){
 vec2 line=b.xy-a.xy;
 vec2 delta=p-a.xy;
 float d=clamp(dot(delta,line)/max(.00001,dot(line,line)),0.,1.);
 float high=clamp(mix(a.z,b.z,d),0.,.31);
 float r=length(delta-d*line);
 return exp(-r*r/(.0028+high*.052))*exp(-high*11.);
}
float band(float x,float y,float w){return 1.-smoothstep(.0,max(.002,fwidth(x))+w,abs(x-y));}
void main(){
 vec2 p=uvx*2.-1.;
 float r=length(p),a=atan(p.y,p.x);
 if(r>=1.)discard;
 float hatch=abs(sin(a*48.+.01*u)),index=abs(cos(a*8.+.015*u));
 float edge=band(r,.931,.002)+band(r,.855,.003)*.62+band(r,.632,.003)*.34;
 edge+=band(r,.89,.018)*band(hatch,.0,.12)*step(.3,index);
 float groove=band(r,.764,.05);
 float sun=smoothstep(.813,.98,cos(a*16.+u*.02));
 float arc=band(r,.729+.065*sun,.002)+band(r,.804-.061*sun,.002);
 float angle=sin(a-.31);
 float light=.35+.39*pow(abs(cos(2.*a+u*.022)),8.)+.26*angle;
 vec3 brass=mix(vec3(.17,.086,.04),vec3(1.3,.86,.41),light);
 vec3 lit=hue*(.96+.14*sin(a*3.+u))*(.72+1.1*pulse);
 float star=pow(max(.0,.5+.5*cos(a*8.)),11.);
 vec3 floorColor=mix(vec3(.033,.068,.104),vec3(.012,.029,.058),r);
 float sunlit=smoothstep(-.64,.86,p.y-p.x);
 floorColor+=vec3(.082,.089,.082)*sunlit*sunlit;
 float brushed=sin(a*16.)*.035+sin(278.*r)*.024;
 float inner=band(r,.669,.028);
 float key=band(r,.792+.01*cos(4.*a),.019)*band(hatch,.01,.2)*index;
 float bevel=max(0.,1.-smoothstep(.0,.067,abs(r-.922)));
 vec3 plate=mix(brass*vec3(.54,.42,.31),brass*(.68+.37*light)+.045,smoothstep(.894,.931,r));
 floorColor=mix(floorColor,plate*(.95+brushed),bevel*.76);
 floorColor+=vec3(.18,.31,.41)*light*inner;
 floorColor+=brass*(.91*edge+.46*arc+.16*band(r,.478,.003)+.19*band(r,.854,.009));
 floorColor+=lit*(.082*groove+.62*band(r,.820,.004)+.24*band(r,.560,.003)+.11*star*band(r,.561,.091)+.91*key);
 float drop=1.-smoothstep(.46,.87,r);
 floorColor+=lit*(.012+.046*pulse)*drop;
 floorColor+=lit*.46*band(r,.22+.66*wave,.031)*sin(wave*3.14159);
 vec2 path=vec2(dot(p,track.xy),dot(p,vec2(-track.y,track.x)));
 float tread=band(abs(path.y),.32,.022)*smoothstep(.03,.24,fract(1.8*path.x+abs(track.z)))*step(.28,fract(1.8*path.x+abs(track.z)));
 floorColor+=lit*tread*drop*.46*step(.0,track.z);
 float occlusion=max(foot(p,feet[0],feet[1]),foot(p,feet[2],feet[3]));
 float pool=exp(-4.7*dot(p,p));
 floorColor*=1.-.78*occlusion;
 floorColor*=1.-.39*pool;
 float alpha=1.-smoothstep(.95,.977,r);
 gl_FragColor=vec4(floorColor,alpha*.98);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,Xt={sola:{Q:1.24,W:1.26,R:1.331},vesk:{Q:1.32,E:1.667,R:1.543},kiri:{E:1.26,R:2.122},orro:{E:1.836,R:1.321},vela:{E:1.74,R:1.39},pip:{E:1.55},rook:{E:1.427,R:1.374},ossa:{R:1.393},luma:{R:1.239},nix:{W:1.408,E:1.72}},Zt=o.smoothstep;function Qt(){let e=new O,t=[],r=new g(132,3),i=new g(88,2);for(let e=0;e<22;e++){let n=e*2;i.setY(n+1,1),e&&t.push(n-2,n-1,n,n,n-1,n+1)}e.setAttribute(`position`,r),e.setAttribute(`uv`,i),e.setIndex(t);let a=new n(e,new T({transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,blending:2,uniforms:{hue:{value:new y},power:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform vec3 hue;uniform float power;
     void main(){
       float life=1.-smoothstep(0.,.15,v.x);
       float edge=1.-smoothstep(0.,.092,abs(v.y-.78));
       float band=smoothstep(.0,.76,v.y)*(1.-smoothstep(.78,1.,v.y));
       gl_FragColor=vec4(mix(hue,vec3(1.,.93,.78),edge*.57),life*power*(band*.42+edge*.57));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`}));return a.frustumCulled=!1,a.visible=!1,a}var $t=class{group=new r;frame={width:1,height:1,left:0,right:1,top:0,bottom:1};top=0;left=0;right=0;ribbon=Qt();flare=new n(new s(1,1),new T({transparent:!0,depthWrite:!1,blending:2,uniforms:{hue:{value:new y},power:{value:0},size:{value:0}},vertexShader:`varying vec2 v,clip;uniform float size;
     void main(){
       v=position.xy*2.;
       vec4 at=modelViewMatrix*vec4(0.,0.,0.,1.);
       // Bring the glint just in front of the surface along the view ray.
       // Advancing Z alone displaces it sideways at the edge of the frame.
       at.xyz*=1.+.12*size/at.z;
       at.xy+=size*position.xy;
       gl_Position=projectionMatrix*at;
       clip=gl_Position.xy/gl_Position.w;
     }`,fragmentShader:`varying vec2 v,clip;uniform vec3 hue;uniform float power;
     void main(){
       vec2 p=abs(v);
       float r=length(p);
       float core=exp(-r*13.);
       float halo=exp(-r*r*6.);
       float ray=exp(-min(p.x,p.y)*48.)*(1.-smoothstep(0.,1.,r));
       float edge=1.-smoothstep(.94,.999,max(abs(clip.x),abs(clip.y)));
       gl_FragColor=vec4(mix(hue,vec3(1.,.95,.81),core+.36*ray),edge*power*(.54*halo+.68*ray+core));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`}));floor=new n(new s(1,1),new T({uniforms:{track:{value:new i(0,1,-1)},u:{value:0},hue:{value:new y(9363455)},pulse:{value:0},wave:{value:0},feet:{value:Array.from({length:4},()=>new i)}},vertexShader:`varying vec2 uvx; void main(){uvx=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:Yt,transparent:!0,depthWrite:!1}));shadow=new n(new re(.476,96),new ie({opacity:.39,depthWrite:!1}));constructor(){this.floor.rotation.x=this.shadow.rotation.x=-Math.PI*.5,this.floor.position.y=-.2,this.shadow.position.y=-.13,this.floor.renderOrder=-10,this.shadow.renderOrder=-9,this.shadow.receiveShadow=!0,this.flare.visible=!1,this.flare.frustumCulled=!1,this.group.add(this.floor,this.shadow,this.ribbon,this.flare)}choose(e,t=Jt[e][0]){this.top=this.left=this.right=0,this.floor.scale.setScalar(be[e]*1.16),this.shadow.scale.copy(this.floor.scale),this.floor.material.uniforms.hue.value.setHex(Jt[e][0]),this.ribbon.material.uniforms.hue.value.setHex(t),this.flare.material.uniforms.hue.value.setHex(t),this.resetTrail()}resetTrail(){this.ribbon.visible=this.flare.visible=!1}gesture(e,t,n,r,i){let a=this.flare.material.uniforms,o=e.socket(`hand`),s=this.ribbon;this.flare.position.copy(t).lerp(o,.012),a.power.value=i,a.size.value=n*(.2+.18*i);let c=s.geometry.attributes.position,l=s.geometry.attributes.uv;if(s.visible)for(let e=c.count-1;e>=2;e--)c.copyAt(e,c,e-2),l.setX(e,l.getX(e-2)+r);if(o.lerp(t,.68),c.setXYZ(0,o.x,o.y,o.z),c.setXYZ(1,t.x,t.y,t.z),!s.visible)for(let e=2;e<c.count;e++)c.copyAt(e,c,e%2),l.setX(e,0);c.needsUpdate=l.needsUpdate=!0,s.material.uniforms.power.value=.46+.38*i,s.visible=this.flare.visible=!0}pose(e,t,n,r,i,a,s,c,l=-1){let u=a?s/I[n][a]:0,d=a===`R`&&n===`sola`;d&&(t.root.rotation.y-=.45*Zt(u,0,.19)*(1-Zt(u,.86,1.03)));let f=be[n],p=t.socket(`tip`),m=this.floor.material.uniforms;if(m.u.value=r,m.pulse.value=c,m.track.value.set(Math.sin(t.root.rotation.y),-Math.cos(t.root.rotation.y),l),m.wave.value=0,a){let e=s-I[n].contact[a],r=Math.exp(-e*e*96),c=Zt(s,0,.062)*(1-Zt(s,I[n][a]-.035,I[n][a]+.1));m.wave.value=o.clamp(e/.27,0,1),this.gesture(t,p,f,i,c*((d?.36:.15)+.68*r))}else this.resetTrail();let h=2/this.floor.scale.x,g=0;for(let e of[`footL`,`LeftToeBase`,`footR`,`RightToeBase`]){let n=t.socket(e);m.feet.value[g++].set(n.x*h,-n.z*h,Math.max(0,n.y/f-.051))}let{width:_,height:v,top:y,bottom:b,left:x,right:S}=this.frame,C=bt[n].id?1.244:n===`vesk`||n===`orro`?1.188:1.127,w=Zt(u,0,d?.17:.18)*(1-Zt(u,d?.31:.74,d?.49:1.1)),T=C+(a?(Xt[n]?.[a]??C+.045)-C:0)*w;d&&(T-=.082*Zt(u,.32,.52)*(1-Zt(u,.82,1.01)));let E=(n===`orro`||n===`pip`?.68:.612)+(n===`pip`?.17:n===`vela`?.1:.057)*c,D=E,O=E;if(n===`vesk`){let e=Math.cos(t.root.rotation.y);D+=.13*(1+e),O+=.13*(1-e)}d&&(D+=.31*w);let ee=.11,te=3.38,k=.56,A=Math.sqrt(1.0121),ne=p.z/f,re=p.y/f-k,ie=1-(ne+re*ee)/(te*A*A),ae=p.x/f/ie,j=n==="tor"||n===`vesk`?.205:n===`luma`||n===`kiri`?.14:.081;const clearance=bt[n].id?.37:.316;if(a)for(let e of[`head`,`footL`,`footR`]){let n=t.socket(e),r=n.y/f-k,i=n.z/f,a=1-(i+r*ee)/(te*A*A),o=e===`head`?clearance:.134;T=Math.max(T,k+(r-i*ee+o)/(a*A))}T=Math.max(T,k+(re-ne*ee)/(ie*A)+(n===`vesk`?.16:.06)),D=Math.max(D,-ae+j),O=Math.max(O,ae+j);let M=1-Math.exp(-i*9);this.left=Math.max(D,o.lerp(this.left,D,M)),this.right=Math.max(O,o.lerp(this.right,O,M)),this.top=Math.max(T,o.lerp(this.top,T,M));let oe=.195,se=Math.min(Math.max(1,b-y)/(this.top+oe),Math.max(1,S-x)/(this.left+this.right)),N=o.clamp(_*.5,x+this.left*se,S-this.right*se),P=(y+b)*.5+se*((this.top-oe)*.5-k);return e.position.set(0,f*.9318,f*te),e.lookAt(0,f*k,0),e.near=f,e.zoom=2*te*A*Math.tan(e.fov*Math.PI/360)*se/v,e.setViewOffset(_,v,_*.5-N,v*.5-P,_,v),e.updateMatrixWorld(),p}dispose(){for(let e of[this.floor,this.shadow,this.ribbon,this.flare])e.geometry.dispose(),e.material.dispose()}},en=class{canvas;reduce;render;scene=new v;camera=new f(29,1,1,500);sun=new p(0xffe4c4,2.6);edge=new p(9821439,3.22);shine=new t(0xffe5a2,390,147,1.55);face=new l(0xc7ddff,0x9d818b,1.07);stage=new $t;actor;library;which;gait=`pose`;movingTime=0;pending;key;time=0;elapsed=0;yaw=0;turn=0;pointer=-1;last=0;generation=0;playing=!0;dead=!1;raf=0;prev=0;focus=0;resized=new ResizeObserver(()=>this.resize());kills=new AbortController;limited=ue();constructor(e,t){this.canvas=e,this.reduce=t;let n=this.render=new A({canvas:e,alpha:!0,premultipliedAlpha:!0,antialias:!0,powerPreference:`low-power`});n.setClearColor(0,0),n.toneMapping=4,n.toneMappingExposure=1.02,n.shadowMap.enabled=!0,n.shadowMap.type=1,this.sun.castShadow=!0,this.sun.position.set(-99,117,103);let r=this.sun.shadow;r.mapSize.setScalar(this.limited?512:1024),Object.assign(r.camera,{left:-72,right:72,top:98,bottom:-38,near:10,far:280}),r.camera.updateProjectionMatrix(),r.bias=-19e-5,r.normalBias=.17,r.radius=2.4,this.edge.position.set(65,78,-120),this.scene.add(this.sun,this.edge,this.face,this.shine,this.stage.group),this.resized.observe(e),this.resize();let i={signal:this.kills.signal};e.addEventListener(`pointerdown`,t=>{this.pointer===-1&&(this.pointer=t.pointerId,this.last=t.clientX,e.setPointerCapture(t.pointerId),e.classList.add(`turning`))},i),e.addEventListener(`pointermove`,e=>{e.pointerId===this.pointer&&(this.turn+=(e.clientX-this.last)*5/Math.max(180,this.canvas.clientWidth),this.last=e.clientX)},i),e.addEventListener(`lostpointercapture`,()=>{this.pointer=-1,e.classList.remove(`turning`)},i),e.addEventListener(`keydown`,e=>{(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(this.turn+=e.key===`ArrowLeft`?-.4:.4,e.preventDefault(),e.stopPropagation())},i),this.raf=requestAnimationFrame(this.frame)}setMotion(e){this.reduce=e}sleep(e){this.playing=!e,this.prev=0}resize(){if(this.dead)return;let e=this.canvas.clientWidth,t=this.canvas.clientHeight;if(!e||!t)return;let n=Math.min(Math.max(devicePixelRatio,this.limited?1:1.42),Math.sqrt((this.limited?82e4:1792e3)/(e*t)),this.limited?2:1.88);this.render.setSize(Math.round(e*n),Math.round(t*n),!1);let r=this.canvas.closest(`.pick-body`),i=this.canvas.getBoundingClientRect(),a=r?.querySelector(`.pick-list`)?.getBoundingClientRect(),o=r?.querySelector(`.pick-about`)?.getBoundingClientRect(),s=a&&a.bottom>i.top+2?Math.max(0,a.right-i.left+6):0,c=o&&o.top<i.bottom-2?Math.min(e,o.left-i.left-5):e;Object.assign(this.stage.frame,{width:e,height:t,left:s,right:c,top:0,bottom:t})}clear(){this.actor&&=(this.scene.remove(this.actor.root),this.actor.dispose(),void 0),this.library?.dispose(),this.library=void 0}async choose(e,hotel=false){let t=++this.generation;this.key=this.pending=void 0,this.canvas.parentElement?.classList.remove(`rendered`),this.clear(),this.which=e;let n=await Kt([e],`full`);if(this.dead||this.generation!==t){n.dispose();return}this.library=n;let r=this.actor=n.create(e,hotel);r.detail(!0),r.root.visible=!0,this.scene.add(r.root),this.elapsed=this.time=this.focus=0,this.stage.choose(e);let[i,a,o]=Jt[e];this.yaw=this.turn=o,this.edge.color.setHex(a),this.shine.color.setHex(i),this.resize(),r.show(`pose`,0),this.pending&&this.perform(this.pending),this.draw(0),this.canvas.parentElement?.classList.add(`rendered`)}motion(e){if(this.gait=e,this.key=this.pending=void 0,this.elapsed=this.movingTime=0,this.stage.resetTrail(),this.which&&this.pointer===-1){let t=Jt[this.which][2],n=e===`run`||e===`walk`?-.925:e===`attack`?-.545:t;this.turn+=Math.atan2(Math.sin(n-this.turn),Math.cos(n-this.turn))}}perform(e){this.actor?(this.elapsed=0,this.key=e,this.stage.resetTrail()):this.pending=e}frame=e=>{if(this.dead||(this.raf=requestAnimationFrame(this.frame),!this.playing||!this.actor||document.hidden))return;let t=this.key||this.gait!==`pose`||this.pointer!==-1||Math.abs(this.turn-this.yaw)>.004?16:this.reduce?120:32;e-this.prev<t||(this.draw(Math.min(.09,(e-this.prev)*.001)),this.prev=e)};draw(e){let t=this.which,n=this.actor;if(!t||!n)return;this.elapsed+=e,this.reduce||(this.time+=e);let r=this.time,i=this.key,a=i?I[t][i]:0,o=this.elapsed*(i===`R`?.84:.61);i&&o>a+.15&&(this.key=void 0),this.key||(this.movingTime+=e);let s=this.gait,c=s===`run`||s===`walk`,l=I[t].attack,u=this.movingTime%(l+.32),d=this.key??(s===`attack`&&u>l?`pose`:s);n.preview(d,this.key?o:d===`attack`?u:c?this.movingTime:r,e);let f=c&&!this.key?this.movingTime*(s===`walk`?1.87:ke[t][0]/ke[t][1]/be[t]*3.1):-1;this.yaw+=(this.turn-this.yaw)*(1-Math.exp(-e*27)),n.root.rotation.y=this.yaw+.046*Math.sin(r*.74);let p=this.camera;this.focus+=(+!!this.key-this.focus)*(1-Math.exp(-9*e)),this.shine.position.copy(this.stage.pose(p,n,t,r,e,this.key,o,this.focus,f)),this.shine.intensity=(t===`luma`?.62:1)*(235+570*this.focus)*(1+.06*Math.sin(r*4)),this.render.render(this.scene,p)}dispose(){this.dead=!0,this.generation++,cancelAnimationFrame(this.raf),this.resized.disconnect(),this.kills.abort(),this.clear(),this.sun.shadow.dispose(),this.stage.dispose(),this.render.dispose(),this.render.getContext().isContextLost()||this.render.forceContextLoss()}};export{xe as _,Pe as a,I as b,Ie as c,Oe as d,Te as f,Se as g,L as h,Le as i,Ce as l,be as m,qt as n,Fe as o,ye as p,Kt as r,Ae as s,$t as t,we as u,he as v,me as y};

// Appearance, proportions and motion. Use the same skeleton in the gallery
// and on the field, and synchronize contact poses to each kit's actual timing.
{
  function fit(id,height,width,leg,colors,yaw){
    const def=ce[id], base=def.family;
    const [skin,hair,light,iris,coat,trim,scarf,leather,accent]=colors.split(" ").map(hex=>parseInt(hex,16));
    bt[id]={...bt[base],id,width,leg,skin,hair,light,iris,coat,trim,scarf,leather,accent};
    be[id]=height;
    ke[id]=[ke[base][0]*leg/bt[base].leg,ke[base][1],ke[base][2]];
    At[id]=At[base]; Tt[id]=Tt[base];
    Jt[id]=[parseInt(def.light.slice(1),16),trim,yaw];
    Xt[id]=Xt[base];
    const prior=I[base], timing=I[id]={...prior,contact:{...prior.contact}};
    for(const [key,{windup,recovery,effect:fx}] of Object.entries(def.skills)){
      if(fx.kind==="shield")continue;
      const contact=fx.kind==="dash"?fx.air:windup;
      timing.contact[key]=contact;
      if(fx.kind==="beam")timing.beamEnd=contact+fx.duration;
      const follow=fx.kind==="beam"?fx.duration+fx.end:Math.max(recovery,prior[key]-prior.contact[key]);
      timing[key]=contact+follow;
    }
  }
  fit("tor",74,1.38,.93, "784437 ecd7ac fff2cf f2b441 354249 d5b475 ac4627 382329 ff9c35",-.24);
  fit("brin",70,1.32,.94, "905039 213c48 6fb7be 85ffea 17666a e6b875 d86a2e 472b23 60feda",-.29);
  fit("senn",65,.98,1.06, "b97050 242036 59385a b34327 a42e37 fff1c7 25364b 542935 ffaf68",-.19);
  fit("eira",67,1,1.1, "754331 e5eff7 fffff7 8beafe 426585 f0fbff 1b2650 232444 76eaff",-.23);
  fit("tarn",59,1.025,1.01, "f1ba8b 993c23 e97532 8b5018 254a39 e8c289 dd5a22 38232a 9ce460",-.28);
  fit("ibis",68,1.045,1.12, "71382e 162032 29354d fabe44 18434a e7c885 c04936 272037 f59e46",-.28);
  fit("fen",54,1.08,.87, "9e5530 482336 813a26 9fd797 425f45 f7c676 f48d26 713c26 ffd345",-.33);
  fit("quin",65,.99,1.15, "edac84 182836 305052 38e7c4 194649 a2e4d7 9b4858 261f38 6bffd7",-.26);
  fit("muir",75,1.48,.94, "7fa070 346052 839550 f5c457 425633 c5b067 7d3425 462f28 c4da74",-.29);
  fit("rue",60,1,.99, "efbaa0 7a382f bc5635 a3372a 354639 f5d6a1 af3627 472c25 ffa066",-.23);
}

function secondHead(head,surface,flow,eyes,style,small){
  const {id,hair,light,skin,coat,trim,accent,scarf,leather}=style;
  const gold=0xe9b866, ivory=0xffefcc, black=0x1c1727, k=small?12:20;
  const ball=(...args)=>W(head,...args);
  const lock=(color,points,r,a=.54,turn=0)=>Y(head,color,points,r,a,turn);
  const crest=(color,x,y,z,r,h,d)=>W(head,color,x,y,z,r,h,d,1);
  const stem=(col,p,r)=>G(head,col,p,r,small?7:13);
  function cap(color,r=.53){
    ball(color,0,.112,-.155,r,.49,.449,k);
    ball(color,0,.335,-.043,r*.948,.28,.492,k);
  }
  function fringe(color,highlight,cut=.1){
    for(let j=-2;j<=2;j++){
      let t=j*.174,u=t+.111,tip=t-.098,depth=.505-.915*t*t;
      lock(j===-2?highlight:color,[[u,.52,-.01],[t+.057,.404,depth-.113],[t,.26,depth],[tip,cut+.05*Math.cos(j*2),depth+.016]],.145,.52,.41*t);
    }
    for(const side of q)lock(color,[[.29*side,.445,.183],[.44*side,.199,.287],[.452*side,-.092,.219],[.407*side,-.349,.186]],.113,.78);
  }
  function leaf(parent,color,start,tip,width){
     const mid=start.map((v,i)=>(v+tip[i])*.5+(i===1?.053:i===2?.049:0));
     Y(parent,color,[start,mid,tip],width,.42,.3);
     tt(parent,gold,start,mid,.011,.006);
  }
  if(id==="brin"){
    surface.visible=false;
    const brass=0xad6034,sea=0x10344a;
    ball(brass,0,.061,-.02,.637,.606,.606,k);
    et(head,leather,0,-.341,0,.429,.074);
    et(head,gold,0,-.318,0,.459,.033);
    et(head,gold,0,.496,0,.422,.027);
    for(const side of q){
      let tube=H(head,.558*side,.04,-.02);
      tube.rotation.y=side*1.57;
      ball(0x784331,.59*side,.038,-.02,.134,.224,.224);
      $e(tube,gold,0,0,.144,.179,.04);
      W(tube,sea,0,0,.159,.151,.151,.036);
      for(let j=-1;j<=1;j++) U(tube,brass,.063*j,0,.2,.024,.266,.027);
      stem(brass,[[side*.31,.54,.03],[side*.237,.751,.033],[side*0,.756,.033]],.047);
    }
    ball(sea,0,.032,.448,.43,.436,.239,k);
    $e(head,leather,0,.032,.443,.445,.064,k);
    $e(head,gold,0,.032,.498,.425,.044,k);
    $e(head,0x298286,0,.032,.538,.375,.017,k);
    for(let j=0;j<10;j++)ball(ivory,.433*Math.cos(j*B/10),.032+.433*Math.sin(j*B/10),.537,.021);
    for(let side of q){
      const eye=H(head,side*.175,-.05,.667);
      eyes.push(eye);eye.scale.x=.8;
      W(eye,0x46cecf,side*-.061,.058,-.039,.066,.141,.043);
      W(eye,0xe1ffed,side*-.061,.07,-.011,.042,.109,.022);
    }
    stem(0x649bb0,[[-.305,.163,.605],[-.219,.263,.611],[-.141,.291,.61]],.025);
    ball(0xb6e9ed,-.321,.108,.605,.026);
    return;
  }
  if(id==="tor"){
    cap(hair,.565);
    for(let j=-3;j<=3;j++){
      const x=j*.141;
      crest(j%2?hair:light,x,.438-.85*x*x,.354-x*x,.164,.187,.138);
      crest(hair,x,.555-x*x,.056,.2,.175,.223);
    }
    for(let side of q){
      let horn=H(head,side*.473,.181,-.019);
      horn.rotation.y=side*.48;
      const point=u=>[side*(.163-Math.cos(u*5.4)*(.31-.194*u)),.051+Math.sin(u*5.4)*(.32-.106*u),-.047+.36*u];
      for(let j=0;j<15;j++){
        const a=j/15,b=(j+1)/15;
        tt(horn,j===8||j===9?gold:j%3===0?0x674331:0x513433,point(a),point(b),.154-.117*a,.154-.117*b,9);
        if(j>1&&j<13&&j%2===0)tt(horn,0xa96d39,point(a),point(a+.012),.161-.117*a,.161-.117*a);
      }
      for(let j=0;j<3;j++)crest(hair,side*(.38-.124*j),-.229-.088*j,.224+.06*j,.133,.137,.121);
    }
    crest(light,0,-.36,.396,.124,.176,.117);
    return;
  }
  if(id==="senn"){
    cap(hair);
    for(let side of q){
      ball(hair,.45*side,-.03,-.122,.152,.365,.331);
      lock(hair,[[side*.27,.434,.295],[side*.449,.178,.271],[side*.422,-.36,.292]],.147,.68);
      X(head,accent,.499*side,-.296,.17,.056);
    }
    for(let j=-1;j<=1;j++){
      const y=.526+j*.089;
      lock(j===1?light:hair,[[.34,y,.046],[.047,y-.1,.369],[-.29,y-.298,.405],[-.495,y-.416,.247]],.138,.59);
    }
    ball(hair,-.21,.585,-.253,.243,.25,.232);
    et(head,scarf,-.206,.557,-.232,.235,.039);
    for(let j=0;j<5;j++){
      let a=-.43+.458*j,b=H(head,.34,.341,.246);
      b.rotation.z=-a;
      Y(b,j%2?coat:trim,[[0,0,0],[0,.269,0],[0,.503,0]],.117,.336);
      tt(b,gold,[0,0,.013],[0,.41,.022],.011,.005);
    }
    X(head,scarf,.354,.319,.377,.083);
    return;
  }
  if(id==="eira"){
    cap(hair,.552);
    for(let side of q){
      for(let j=0;j<4;j++){
        const dx=side*(.877-.074*j);
        lock([coat,0x96b1d1,hair,light][j],[[side*.311,.074,.128],[side*.496,.37,.112],[dx,.873-.075*j,-.159+j*.101]],.131,.83);
        lock(j%2?hair:0xbccfe6,[[side*.397,.269,-.006-j*.081],[side*.507,-.019,.14-j*.106],[side*(.474+.047*j),-.352-j*.045,.233-j*.144]],.149,.61);
      }
      lock(hair,[[0,.205,.45],[.267*side,.217,.449],[.609*side,.418,.287]],.156,.6);
      stem(gold,[[0,.15,.508],[.23*side,.178,.506],[.425*side,.275,.425]],.018);
      X(head,accent,side*.467,-.321,.222,.069);
    }
    X(head,accent,0,.231,.541,.103);
    return;
  }
  if(id==="tarn"){
    cap(hair);
    for(let side of q){
      let ear=H(head,.396*side,.39,-.09);ear.rotation.z=-.527*side;
      for(const [c,x,y,z] of [[0x3a2329,.234,.318,0],[ivory,.191,.257,.058],[0xc67548,.133,.186,.102]]){
        W(ear,c,0,.073,z,x,y,.127,1);
      }
      for(let j=0;j<3;j++)lock(j===1?ivory:hair,[[side*.397,.145-j*.096,.126],[side*.519,.019-j*.109,.15],[side*(.665-.048*j),-.026-j*.132,.134]],.127,.92);
      lock(ivory,[[side*.339,.23,.346],[side*.425,.068,.334],[side*.361,-.149,.347]],.093,.53);
    }
    fringe(hair,light,.117);
    et(head,0x366357,0,.361,-.022,.533,.036);
    X(head,accent,0,.36,.542,.058);
    return;
  }
  if(id==="ibis"){
    cap(hair);
    for(let side of q){
      for(let j=0;j<3;j++){
        lock(j===0?scarf:hair,[[side*.298,.41,.014],[side*.48,.07,.05-j*.132],[side*.535,-.345,-.094-j*.153],[side*.689,-.52,-.34-j*.132]],.143,.84);
      }
      lock(trim,[[0,.132,.499],[side*.277,.162,.425],[side*.568,.401,.092]],.108,.38);
      lock(0x2c3c50,[[0,-.213,.445],[side*.275,-.205,.378],[side*.484,.03,.162]],.153,.66);
      X(head,scarf,.461*side,.027,.275,.061);
    }
    for(let j=0;j<3;j++)lock([scarf,trim,hair][j],[[0,.412,.092],[.103*j,.731-.075*j,-.216],[.167*j,.946-.121*j,-.844]],.126,.57);
    J(head,0x102635,[[-.466,.185,.217,0,.177],[-.318,.374,.393,0,.076],[-.176,.451,.478,0,.04]]);
    lock(trim,[[0,-.17,.506],[0,-.242,.673],[0,-.486,.803]],.131,.69);
    X(head,scarf,0,.218,.49,.111);
    return;
  }
  if(id==="fen"){
    cap(hair);
    for(let j=0;j<15;j++){
      const a=j*B/15;
      crest(j%4?hair:light,.448*Math.sin(a),.178+.13*Math.cos(a),.342*Math.cos(a)-.066,.149,.173,.16);
    }
    for(let side of q)crest(hair,.449*side,-.085,.117,.092,.148,.109);
    const hat=H(head,0,.391,-.057);hat.rotation.z=-.195;
    W(hat,coat,0,.055,0,.58,.28,.54,k);
    W(hat,style.palma?0x0a6a6d:0x324431,0,-.035,.321,.553,.075,.433,k);
    et(hat,scarf,0,-.024,0,.52,.053);
    W(hat,scarf,0,.351,0,.164,.154,.161);
    leaf(hat,0x73a533,[0,.384,0],[.324,.577,.031],.13);
    X(hat,accent,-.263,.066,.478,.091);
    return;
  }
  if(id==="quin"){
    cap(hair);
    for(let side of q){
      for(let j=0;j<3;j++)lock(j%2?0x3a866f:hair,[[side*.33,.319,.148],[side*.456,.039,.187-j*.157],[side*(.521-.038*j),-.363,.169-j*.234]],.146,.61);
      stem(gold,[[.196*side,.41,.074],[.236*side,.71,.098],[.414*side,.901,.025]],.023);
      X(head,accent,side*.414,.901,.025,.066);
      for(let j=0;j<2;j++)leaf(head,j?0x63bca7:trim,[.417*side,.026,.167],[.77*side,.42-j*.279,.09],.088);
    }
    for(let j=0;j<4;j++)lock(j===2?light:hair,[[-.357,.424,.079],[-.177,.491-.062*j,.391],[.215,.396-.076*j,.44],[.482,.078-.06*j,.192]],.132,.61);
    X(head,accent,-.366,.246,.349,.068);
    return;
  }
  if(id==="muir"){
    cap(hair,.548);
    ball(hair,0,.309,.042,.568,.27,.462,k);
    for(let j=-2;j<=2;j++){
      crest(j%2?0x668043:light,.19*j,.45-.037*j*j,.232-.027*j*j,.19,.197,.202);
    }
    for(let side of q){
      crest(skin,.414*side,-.142,.064,.148,.144,.205);
      for(let j=0;j<3;j++)ball(0xb7bd70,side*(.29+j*.039),-.19+.046*j,.374-.036*j,.024);
      lock(ivory,[[side*.098,.021,.478],[side*.232,.108,.428],[side*.485,.166,.267]],.079,.63);
      leaf(head,0x729846,[side*.222,.499,0],[side*.588,.771,-.034],.144);
    }
    X(head,accent,0,.278,.497,.095);
    return;
  }
  if(id==="rue"){
    cap(hair);fringe(hair,light,.126);
    for(let side of q)for(let j=0;j<3;j++){
      crest(hair,side*(.472+j*.043),-.044-.138*j,.004-j*.042,.147-.016*j,.159,.195);
      if(j===2)X(head,accent,.557*side,-.441,.023,.045);
    }
    const hat=H(head,0,.349,-.029);hat.rotation.z=.118;
    W(hat,trim,0,.055,0,.763,.122,.707,k);
    if(style.palma){
      J(hat,0x238550,[[-.01,.704,.67],[.053,.787,.736],[.101,.79,.737]],k);
      J(hat,0xd9f2b3,[[.099,.79,.737],[.141,.765,.716]],k);
    }
    for(let j=0;j<20;j++){
      const a=j*B/20;
      tt(hat,0xc28f5a,[.411*Math.cos(a),-.012,.396*Math.sin(a)],[.734*Math.cos(a),.015,.682*Math.sin(a)],.016,.009);
    }
    J(hat,scarf,[[.04,.768,.718],[.112,.781,.726],[.234,.675,.629],[.445,.372,.353],[.513,.251,.229],[.548,.05,.057],[.547,.001,.001]],k);
    for(let j=0;j<12;j++){
      const a=j*B/12,s=j%2?.077:.108,r=j%2?.628:.404;
      const spot=W(hat,style.palma?0x372230:ivory,r*Math.sin(a),j%2?.258:.414,r*.936*Math.cos(a),style.palma?s*.49:s,.03,s,10);
      spot.rotation.order="YXZ";spot.rotation.y=a;spot.rotation.x=.603;
    }
    leaf(hat,0x769247,[.125,.506,.037],[.47,.725,.049],.115);
  }
}
function secondOutfit(actor,style){
  const {id,hair,coat,trim,scarf,leather,accent}=style;
  const {pack,limbs,wings,emitter}=actor.outfit;
  const seam=0xe6ae59;
  if(id==="brin"){

    for(const side of q){
      const tank=H(pack,side*.215,.389,-.378);
      Qe(tank,0x527777,0,0,0,.19,.19,.647);
      for(const k of q){
        W(tank,0xb36831,0,k*.315,0,.19,.099,.19);
        et(tank,seam,0,k*.214,0,.192,.022);
      }
      G(pack,leather,[[side*.204,.61,-.43],[side*.417,.792,-.338],[side*.38,.77,.052],[side*.263,.585,.269]],.055,10);
    }
  }
  if(id==="tor"){
    for(let j=-4;j<=4;j++){
      const a=j*.457;
      W(actor.hips,j%2?hair:0xd9b589,.49*Math.sin(a),.729+.062*Math.abs(j),.308*Math.cos(a),.14,.117,.126,1);
    }
  }
  if(id==="tarn"){
    if(!actor.hotel){emitter.clear();
    for(const side of q){
      Y(emitter,side>0?accent:0x508240,[[0,-.124,0],[side*.137,.139,0],[side*.168,.334,0]],.102,.51);
    }
    X(emitter,scarf,0,.081,.005,.115);
    }const tail=H(actor.outfit.tail,0,.031,-.153);
    const arc=f=>[.716*f,-.358*Math.sin(f*3.62),-.934*Math.sin(f*1.778)];
    for(let j=0;j<7;j++){
      const point=arc(j/7);
      W(tail,j===6?0xffd79e:j%2?0x673133:0xb44b24,...point,.168,.186,.179,1);
    }
  }
  if(id==="muir"){
    const shell=H(pack,0,.316,-.362);shell.scale.y=.86;
    W(shell,0x876235,0,0,0,.683,.62,.366,2);
    $e(shell,trim,0,0,-.06,.624,.059,16);
    for(let j=0;j<7;j++){
      const angle=j*B/6,r=j?.398:0;
      const plate=H(shell,r*Math.cos(angle),r*Math.sin(angle),j?-.24:-.357);
      plate.rotation.y=-.357*Math.cos(angle)*(j?1:0);
      plate.rotation.x=.41*Math.sin(angle)*(j?1:0);
      Qe(plate,j%2?0x466443:0x374e39,0,0,0,.224,.23,.094,6).rotation.x=z/2;
    }
  }
  if(id==="senn"||id==="quin"){
    for(let side of q){
      const root=H(pack,.165*side,.557,-.295);
      for(let j=0;j<2;j++){
        const long=id==="quin",x=(long?1.037:.801)*side*(1-.199*j),y=j?-.425:long?.57:.434;
        const end=[x,y,-.308];
        Y(root,j?coat:trim,[[0,0,0],[x*.629,y*.534,-.22],end],long?.179:.226,.337,.276);
        G(root,seam,[[0,.019,0],[x*.61,y*.593,-.148],end],.016,6);
        Y(root,j?accent:scarf,[[x*.213,y*.134,-.02],[x*.642,y*.482,-.119],[x*.916,y*.91,-.262]],.076,.307,.222);
      }
    }
  }
  if(id==="fen"||id==="tarn"){
    for(const side of q){
      const fruit=H(pack,side*.271,.631,-.462);
      W(fruit,id==="tarn"?0xbe5826:scarf,0,0,0,.153,.163,.142,1);
      Y(fruit,0x849c43,[[0,.089,0],[.106*side,.171,0],[side*.209,.18,-.022]],.063,.51);
    }
  }
  if(id==="rue"||id==="fen"){
    const apron=H(actor.outfit.front,0,.103,.255);
    J(apron,id==="fen"?leather:coat,[[-.27,.115,.061],[-.18,.158,.069],[.021,.15,.043],[.026,.054,.028]],10);
    X(apron,accent,0,-.147,.061,.048);
  }
  if(!actor.hotel&&(id==="eira"||id==="rue"||id==="senn"||id==="quin"||id==="fen")){
    // Keep the hand socket and its animated pivot, replace the old crest.
    emitter.clear();
    if(id==="eira"){
      for(let j=0;j<6;j++){
        const ray=H(emitter); ray.rotation.z=j*B/6;
        Y(ray,trim,[[0,.03,0],[0,.157,0],[0,.288,0]],.048,.687);
      }
    }else if(id==="senn"){
      for(let side of q)Y(emitter,side===1?coat:trim,[[0,-.24,0],[side*.107,.052,0],[0,.257,0]],.096,.45);
    }else if(id==="quin"){
      for(let side of q)$e(emitter,trim,side*.111,0,0,.119,.022,12);
    }else{
      for(let j=0;j<5;j++){
        let a=j*B/5;
        W(emitter,id==="fen"?scarf:trim,.151*Math.cos(a),.151*Math.sin(a),0,.099,.099,.049,1);
      }
    }
    X(emitter,accent,0,0,.074,.108);
  }
}

// Distinct fittings for the heavy and light travel kits.
function passBell(group,center){
  const bell=H(group,0,center,0);
  J(bell,0x805131,[[-.272,.333,.314],[-.21,.328,.31],[-.101,.251,.251],[.103,.237,.237],[.199,.175,.175],[.23,.04,.04],[.23,0,0]],12);
  for(const [y,r] of [[-.24,.337],[-.15,.278],[.094,.24]])et(bell,0xefba61,0,y,0,r,.023,12);
  $e(bell,0xe5ac58,0,.262,0,.105,.034);
  for(let j=0;j<6;j++){
    let plate=H(bell);
    plate.rotation.y=j*B/6;
    X(plate,j%2?0xffd992:0xfc8737,0,-.027,.238,.078);
  }
  W(bell,0x533637,0,-.251,0,.155,.141,.151,1);
}
function ribbonPlumes(tail,t){
  for(let side of [-1,0,1]){
    let length=side===0?1:.84;
    Y(tail,side===0?t.trim:t.hair,[[0,.01,-.03],[side*.176,-.143,-.448],[side*.295,-.113,-.766*length],[side*.398,.088,-1.071*length]],.146,.49,.03);
    G(tail,t.scarf,[[0,.021,-.045],[side*.176,-.095,-.448],[side*.319,-.048,-.813*length]],.017,8);
  }
}

// Hotel Palma wardrobe. Each suit uses the existing pose solver, sockets and
// costume batching so its silhouette never affects gameplay or targeting.
const palmaCloth = {
  // top, shorts, piping, accent, tailoring, equipment, headwear
  sola: [0xe83e35, 0x102f53, 0xffefca, 0xffb62c, 'guard', 'buoy', 'shades'],
  vesk: [0x116d66, 0x193647, 0xf8ce81, 0xff6643, 'aloha', 'mallet', 'shades'],
  kiri: [0x26c9bd, 0x174571, 0xffecb7, 0xff6438, 'surf', 'paddle', 'flower'],
  orro: [0x34538b, 0x152139, 0xffedcf, 0xffac38, 'sailor', 'ring', 'cap'],
  vela: [0xf9e4c5, 0xc85a45, 0xf57056, 0xb72e33, 'wrap', 'lime', 'sunhat'],
  pip: [0xffa520, 0x087c83, 0xfffbe6, 0xe44938, 'surf', 'ball', 'dive'],
  rook: [0x192d4c, 0x17243b, 0xffcc68, 0x1ca79d, 'staff', 'bell', 'pillbox'],
  ossa: [0x1f737b, 0x143957, 0xf6ebb8, 0xff7c44, 'surf', 'board', 'goggles'],
  luma: [0xe05e8f, 0x933365, 0xffefd5, 0x93eac8, 'aloha', 'float', 'flower'],
  nix: [0x272844, 0x121b30, 0x76e3e4, 0xff5395, 'surf', 'disc', 'shades'],
  tor: [0x9d273e, 0x421c31, 0xffd781, 0xf94935, 'staff', 'case', 'pillbox'],
  brin: [0xff6734, 0x113444, 0xffe391, 0x00bfb4, 'dive', 'tank', 'snorkel'],
  senn: [0x8b255a, 0x372342, 0xfbd27c, 0xff805a, 'wrap', 'fan', 'flower'],
  eira: [0xe9ffff, 0x6aacbc, 0x339bbb, 0xfac88b, 'robe', 'soap', 'spa'],
  tarn: [0xffc343, 0x512e27, 0xfff2cf, 0xf65028, 'aloha', 'racket', 'band'],
  ibis: [0xffecc7, 0x1e2841, 0x9a3032, 0xe5ab4b, 'staff', 'tray', 'cap'],
  fen: [0x7ed6a2, 0x177f79, 0x133656, 0xffad24, 'sailor', 'pop', 'shadecap'],
  quin: [0x178b9e, 0x1a3148, 0xb6fdf1, 0xe7ed58, 'surf', 'disc', 'goggles'],
  muir: [0xf58d31, 0x183d35, 0xffefcd, 0x218473, 'guard', 'ring', 'shades'],
  rue: [0xc93c3f, 0x76393b, 0xffebba, 0x85c36a, 'wrap', 'melon', 'flower'],
};
function palmaBloom(p, x, y, z, r, c, d = 0xffb328) {
  const bud = H(p, x, y, z);
  for (let j = 0; j < 5; j++) {
    const a = (j * B) / 5;
    W(bud, c, r * 0.53 * Math.sin(a), r * 0.53 * Math.cos(a), 0, 0.34 * r, 0.52 * r, 0.2 * r, 7).rotation.z = -a + 0.23;
  }
  W(bud, d, 0, 0, 0.22 * r, 0.28 * r, 0.28 * r, 0.2 * r, 8);
  return bud;
}
function palmaRing(p, r, t, c, d) {
  for (let j = 0; j < 8; j++) $e(p, j % 2 ? c : d, 0, 0, 0, r, t, 5, B / 8 + 0.001).rotation.z = (B * j) / 8;
}
function palmaSuit(actor, style, id, low) {
  const [top, pants, hem, trim, cut, gear] = palmaCloth[id],
    e = actor.hips,
    { leg, width, skin, face: f } = style;
  const staff = cut === 'staff',
    long = staff || cut === 'robe' || cut === 'dive',
    heavy = f === 3 || f === 7;
  const m = H(e),
    tail = H(m, 0, 0.104, -0.213),
    neck = H(m, 0, 0.776, -0.19),
    front = H(m),
    panels = [H(m), H(m)],
    pack = H(m),
    wings = [];
  m.scale.set(width, 1, Math.sqrt(width));
  const cream = 0xfff3d3,
    brass = 0xfbb956,
    dark = 0x17283c;
  Qe(m, skin, 0, 0.8, 0, 0.141, 0.162, 0.32);
  J(m, top, [
    [-0.085, 0.323, 0.239],
    [0.054, 0.312, 0.242],
    [0.297, 0.272, 0.232],
    [0.602, 0.352, 0.276],
    [0.716, 0.344, 0.223],
    [0.793, 0.151, 0.14],
    [0.8, 0.106, 0.111],
  ]);
  J(m, staff ? dark : trim, [
    [0.024, 0.323, 0.25],
    [0.109, 0.316, 0.247],
  ]);
  J(m, hem, [
    [0.093, 0.32, 0.25],
    [0.118, 0.318, 0.247],
  ]);
  W(m, pants, 0, -0.022, 0, 0.33, 0.14, 0.232);
  if (staff || cut === 'sailor') {
    for (const s of q) {
      U(m, hem, s * 0.241, 0.704, 0, 0.227, 0.054, 0.31, 0.016).rotation.z = -0.23 * s;
      for (let j = 0; j < 3; j++) W(m, brass, s * 0.089, 0.225 + 0.136 * j, 0.231 + 0.016 * j, 0.029, 0.03, 0.025, 8);
    }
    U(m, brass, 0, 0.056, 0.254, 0.156, 0.091, 0.028, 0.014);
    U(m, brass, 0.172, 0.579, 0.245, 0.119, 0.064, 0.021, 0.009).rotation.y = 0.36;
  }
  if (cut === 'wrap' || cut === 'robe') {
    const skirt = H(front);
    J(skirt, top, [
      [-0.384, 0.445, 0.358],
      [-0.259, 0.4, 0.323],
      [0.018, 0.316, 0.246],
    ]);
    J(skirt, hem, [
      [-0.377, 0.45, 0.364],
      [-0.324, 0.43, 0.353],
    ]);
    J(skirt, trim, [
      [-0.298, 0.418, 0.342],
      [-0.268, 0.407, 0.335],
    ]);
    G(
      m,
      hem,
      [
        [0.185, 0.747, 0.156],
        [0.056, 0.498, 0.273],
        [-0.19, 0.102, 0.205],
      ],
      0.042,
    );
    W(m, hem, -0.173, 0.067, 0.222, 0.088, 0.077, 0.07);
    for (let s of q) U(m, trim, -0.193 + s * 0.041, -0.041, 0.262, 0.08, 0.24, 0.05, 0.018).rotation.z = s * 0.33;
  } else if (cut === 'surf' || cut === 'dive') {
    for (let s of q)
      G(
        m,
        hem,
        [
          [s * 0.31, 0.688, 0.134],
          [s * 0.189, 0.481, 0.231],
          [s * 0.14, 0.159, 0.217],
        ],
        0.028,
      );
    G(
      m,
      dark,
      [
        [0, 0.235, 0.243],
        [0, 0.563, 0.278],
        [0, 0.769, 0.167],
      ],
      0.016,
    );
    U(m, trim, 0, 0.56, 0.294, 0.033, 0.087, 0.02, 0.009);
  } else {
    for (let s of q) {
      G(
        m,
        hem,
        [
          [s * 0.21, 0.763, 0.111],
          [s * 0.141, 0.638, 0.249],
          [0, 0.485, 0.268],
        ],
        0.04,
      );
      if (cut === 'aloha')
        for (let j = 0; j < 3; j++) {
          const x = s * (j % 2 ? 0.197 : 0.119);
          palmaBloom(m, x, 0.212 + 0.149 * j, j % 2 ? 0.177 : j ? 0.243 : 0.22, 0.074, j === 1 ? trim : hem).rotation.y =
            s * 0.51;
        }
    }
  }
  if (cut === 'guard') {
    U(m, cream, 0, 0.379, 0.256, 0.236, 0.074, 0.032, 0.008);
    U(m, cream, 0, 0.379, 0.255, 0.076, 0.23, 0.035, 0.008);
    G(
      m,
      dark,
      [
        [-0.151, 0.758, 0.186],
        [0, 0.519, 0.306],
        [0.151, 0.758, 0.186],
      ],
      0.012,
    );
    U(m, brass, 0, 0.488, 0.31, 0.064, 0.093, 0.044, 0.012);
  }
  if (cut === 'wrap' || cut === 'robe' || cut === 'aloha')
    palmaBloom(m, 0.191, 0.606, 0.245, 0.098, trim).rotation.y = 0.58;
  const stance = H(e.parent, 0, leg);
  const limbs = q.map((side) => {
    const half = leg * 0.5,
      thigh = H(stance, 0.171 * width * side, 0.006, 0),
      shin = H(thigh, 0, -half, 0),
      foot = H(shin, 0, -half + 0.159, 0);
    const shoulder = H(
      e,
      side * (f === 1 ? 0.422 : heavy ? 0.392 : f === 0 ? 0.404 : 0.383) * width,
      f === 1 ? 0.644 : f === 0 ? 0.665 : 0.682,
      0,
    );
    const elbow = H(shoulder, 0, -0.361, 0.032),
      palm = H(elbow, 0, -0.31, 0.056);
    const w = Math.min(1.19, width);
    for (const bone of [thigh, shin]) bone.scale.x = w;
    Qe(thigh, pants, 0, -half * 0.359, 0, 0.168, 0.144, half * 0.94);
    Qe(thigh, hem, 0, -half * 0.79, 0, 0.151, 0.151, 0.043);
    W(thigh, long ? pants : skin, 0, -half * 0.958, 0, 0.127, 0.14, 0.125, 9);
    Qe(shin, long ? pants : skin, 0, -half * 0.35, 0, 0.123, 0.096, half * 0.782);
    Qe(shin, staff ? pants : trim, 0, -half * 0.604, 0, 0.111, 0.121, 0.073);
    U(foot, staff ? dark : top, 0, -0.032, 0.069, 0.289, 0.218, 0.483, 0.072);
    U(foot, staff ? 0x422732 : cream, 0, -0.117, 0.075, 0.297, 0.074, 0.493, 0.033);
    U(foot, staff ? brass : hem, 0, 0.047, 0.15, 0.293, 0.067, 0.089, 0.027);
    W(shoulder, top, 0, -0.045, 0, 0.153, 0.166, 0.164, 10);
    tt(shoulder, long ? top : skin, [0, -0.152, 0.015], [0, -0.366, 0.032], 0.106, 0.097);
    Qe(shoulder, top, 0, -0.155, 0.013, 0.147, 0.15, 0.149);
    Qe(shoulder, hem, 0, -0.213, 0.014, 0.154, 0.154, 0.038);
    W(elbow, long ? top : skin, 0, 0, 0, 0.104, 0.104, 0.104, 8);
    tt(elbow, long ? top : skin, [0, 0.012, 0], [0, -0.301, 0.052], 0.101, 0.085);
    Qe(elbow, staff ? brass : trim, 0, -0.233, 0.043, 0.108, 0.106, 0.07);
    W(palm, staff ? cream : skin, 0, -0.033, 0.011, 0.123 * w, 0.136, 0.126, 10);
    W(palm, staff ? cream : skin, -side * 0.087, -0.018, 0.087, 0.058, 0.076, 0.071, 8);
    if (id === 'orro') {
      const wing = H(pack, side * 0.276, 0.636, -0.354);
      wings.push(wing);
      for (let j = 0; j < 3; j++)
        Y(
          wing,
          [top, hem, trim][j],
          [
            [0, 0, 0],
            [side * 0.413, 0.26 - j * 0.186, -0.137],
            [side * (0.796 - j * 0.123), 0.633 - j * 0.429, -0.307],
          ],
          0.137,
          0.38,
        );
    }
    return { thigh, shin, foot, shoulder, elbow, palm };
  });
  const held = f <= 2,
    cast = [4, 5, 6, 8].includes(f);
  const wand = H(
    limbs[0].palm,
    held ? 0.016 : cast ? 0 : -0.032,
    held || cast ? 0 : -0.034,
    held ? (f === 1 ? 0.26 : 0.201) : cast ? 0.168 : 0.121,
  );
  const tip = H(wand),
    emitter = H(wand);
  if (held) {
    Qe(wand, dark, 0, 0.103, 0, 0.04, 0.041, 0.74);
    for (const y of [-0.257, 0.128, 0.35]) Qe(wand, brass, 0, y, 0, 0.055, 0.055, 0.045);
    if (gear === 'buoy') {
      W(wand, top, 0, 0.56, 0, 0.148, 0.47, 0.123);
      Qe(wand, cream, 0, 0.629, 0, 0.15, 0.154, 0.116);
      for (const s of q)
        G(
          wand,
          top,
          [
            [0, 0.287, 0],
            [s * 0.196, 0.452, 0],
            [s * 0.181, 0.732, 0],
            [0, 0.898, 0],
          ],
          0.035,
        );
    } else if (gear === 'mallet') {
      const tub = H(wand, 0, 0.56);
      tub.rotation.x = Math.PI / 2;
      Qe(tub, 0xab6535, 0, 0, 0, 0.21, 0.21, 0.511);
      for (const s of q) Qe(tub, trim, 0, s * 0.231, 0, 0.224, 0.224, 0.084);
      palmaBloom(wand, 0, 0.565, 0.278, 0.157, hem);
    } else if (gear === 'case') {
      U(wand, 0x804022, 0, 0.531, 0, 0.265, 0.422, 0.601, 0.047);
      for (const s of q) U(wand, brass, 0, 0.528, s * 0.179, 0.278, 0.43, 0.051, 0.011);
      U(wand, cream, 0, 0.549, 0.312, 0.11, 0.126, 0.029, 0.018).rotation.z = 0.28;
    } else if (gear === 'racket') {
      $e(wand, top, 0, 0.594, 0, 0.26, 0.04).scale.y *= 1.13;
      for (const s of q)
        for (let j = -2; j <= 2; j++) {
          let x = 0.083 * j,
            l = Math.sqrt(0.26 ** 2 - x * x);
          tt(
            wand,
            cream,
            s === 1 ? [x, 0.594 - l * 1.13, 0] : [-l, 0.594 + x * 1.13, 0.004],
            s === 1 ? [x, 0.594 + l * 1.13, 0] : [l, 0.594 + x * 1.13, 0.004],
            0.009,
          );
        }
    } else {
      W(wand, top, 0, 0.621, 0, 0.165, 0.444, 0.066);
      for (let j = -1; j <= 1; j++) U(wand, j ? trim : hem, j * 0.055, 0.715, 0.061, 0.037, 0.452, 0.012);
    }
    tip.position.y = f === 1 ? 0.771 : 1;
  } else if (cast) {
    emitter.position.set(-0.077, 0.401, 0.144);
    tip.position.copy(emitter.position);
    if (gear === 'fan') {
      for (let j = -3; j <= 3; j++) {
        const rib = H(emitter, 0, -0.188);
        rib.rotation.z = j * 0.337;
        W(rib, j % 2 ? trim : top, 0, 0.273, 0, 0.086, 0.18, 0.029, 9);
        tt(rib, hem, [0, 0, 0.028], [0, 0.423, 0.028], 0.011);
      }
      W(emitter, brass, 0, -0.164, 0.016, 0.046);
    } else if (gear === 'bell') {
      W(emitter, brass, 0, 0, 0, 0.204, 0.163, 0.204);
      Qe(emitter, dark, 0, -0.102, 0, 0.221, 0.236, 0.072);
      Qe(emitter, hem, 0, 0.17, 0, 0.05, 0.037, 0.076);
    } else if (gear === 'disc') {
      $e(emitter, trim, 0, 0, 0, 0.208, 0.042);
      $e(emitter, top, 0, 0, 0, 0.161, 0.015);
      for (let j = 0; j < 3; j++) {
        const vane = H(emitter);
        vane.rotation.z = (B * j) / 3;
        W(vane, hem, 0, 0.091, 0, 0.046, 0.102, 0.025).rotation.z = 0.44;
      }
      W(emitter, top, 0, 0, 0, 0.047);
    } else if (gear === 'lime') {
      W(emitter, 0x91c631, 0, 0, 0, 0.228, 0.228, 0.049);
      $e(emitter, hem, 0, 0, 0.012, 0.231, 0.025);
      for (let j = 0; j < 8; j++)
        tt(emitter, cream, [0, 0, 0.05], [0.221 * Math.cos((j * B) / 8), 0.221 * Math.sin((j * B) / 8), 0.02], 0.012);
    } else if (gear === 'pop') {
      U(emitter, 0xe7a461, 0, -0.156, 0, 0.05, 0.231, 0.05, 0.019);
      for (let j = 0; j < 3; j++)
        U(emitter, [trim, cream, 0xff5c46][j], 0, j * 0.103 - 0.041, 0, 0.237, 0.121, 0.125, 0.033);
    } else if (gear === 'float') {
      palmaRing(emitter, 0.187, 0.065, top, hem);
      palmaBloom(emitter, 0.094, 0.151, 0.069, 0.081, trim);
    } else if (gear === 'melon') {
      W(emitter, 0x41a450, 0, 0, 0, 0.235, 0.235, 0.066);
      W(emitter, cream, 0, 0, 0.046, 0.212, 0.212, 0.049);
      W(emitter, top, 0, 0, 0.068, 0.192, 0.192, 0.057);
      for (let j = 0; j < 6; j++)
        W(emitter, dark, 0.105 * Math.cos((j * B) / 6), 0.105 * Math.sin((j * B) / 6), 0.116, 0.013, 0.021, 0.013, 7);
    } else {
      W(emitter, gear === 'soap' ? 0x6ce0f6 : cream, 0, 0, 0, 0.22);
      if (gear === 'soap') for (const s of q) W(emitter, 0x99edff, s * 0.18, s * 0.158, 0, 0.091);
      else
        for (let j = 0; j < 3; j++)
          $e(emitter, [trim, top, pants][j], 0, 0, 0, 0.187, 0.047).rotation.y = (j * Math.PI) / 3;
      W(emitter, 0xffffff, -0.068, 0.094, 0.178, 0.053, 0.054, 0.019);
    }
  } else tip.position.z = 0.14;
  return { tail, neck, limbs, held, cast, wand, tip, emitter, pack, panels, front, stance, wings };
}
function palmaHead(style) {
  if (style.id === 'rue') return { ...style, palma: true, scarf: 0xe94750, trim: 0x8ccb52 };
  if (style.id === 'fen') return { ...style, palma: true, coat: 0x6fd8b3, scarf: 0xf9a721, accent: 0xfff0ce };
  return style;
}
function palmaDetails(actor, style, id, low) {
  const [top, pants, hem, trim, cut, gear, hat] = palmaCloth[id];
  const head = actor.crown,
    { pack, limbs } = actor.outfit;
  const brass = 0xffc55a,
    white = 0xfff4da,
    navy = 0x15253a;
  if (['quin', 'senn', 'muir', 'tarn'].includes(id))
    secondOutfit(actor, { ...style, coat: top, accent: trim, trim: hem, scarf: trim });
  if (hat === 'shades' || hat === 'goggles') {
    const swim = hat !== 'shades',
      y = swim ? 0.162 : -0.045;
    for (let s of q) {
      const frame = H(head, s * 0.215, y, 0.461);
      frame.rotation.y = s * 0.34;
      if (swim) {
        W(frame, navy, 0, 0, 0, 0.196, 0.141, 0.056);
        W(frame, 0x0087a5, 0, 0, 0.037, 0.173, 0.117, 0.048);
        $e(frame, hem, 0, 0, 0.054, 0.144, 0.02).scale.set(0.167, 0.111, 0.121);
      } else {
        U(frame, hem, 0, 0, 0, 0.385, 0.232, 0.082, 0.04);
        U(frame, id === 'nix' ? 0x662258 : 0x112039, 0, -0.003, 0.03, 0.36, 0.215, 0.062, 0.03);
      }
      U(frame, 0x8ecfdf, -0.062, 0.032, swim ? 0.079 : 0.064, 0.034, 0.107, 0.011).rotation.z = -0.51;
      tt(head, swim ? trim : navy, [0.377 * s, y + 0.046, 0.411], [0.49 * s, y + 0.04, 0.021], 0.027);
    }
    U(head, swim ? navy : brass, 0, y + 0.025, 0.511, 0.125, 0.031, 0.043);
  }
  if (hat === 'dive' || hat === 'snorkel') {
    G(
      head,
      trim,
      [
        [0.24, -0.228, 0.394],
        [0.541, -0.122, 0.179],
        [0.558, 0.366, 0.071],
        [0.663, 0.577, 0.101],
      ],
      0.046,
    );
    tt(head, top, [0.641, 0.531, 0.095], [0.687, 0.642, 0.118], 0.066);
  }
  if (hat === 'flower' || hat === 'shadecap') {
    const s = id === 'rue' ? -1 : 1;
    const y = id === 'rue' ? 0.303 : 0.201;
    for (let i of q) W(head, 0x44a95e, 0.433 * s, y + i * 0.101, 0.298, 0.077, 0.141, 0.044).rotation.z = s * i * 0.586;
    palmaBloom(head, 0.423 * s, y, id === 'rue' ? 0.506 : 0.395, 0.176, id === 'kiri' ? trim : hem, trim).rotation.y =
      0.35 * s;
  }
  if (hat === 'sunhat' || hat === 'pillbox' || hat === 'cap') {
    const wide = hat === 'sunhat',
      cap = hat === 'cap';
    const hatRoot = H(head, 0, id === 'tor' ? 0.653 : wide ? 0.527 : 0.531, -0.052);
    hatRoot.rotation.z = wide ? -0.133 : -0.073;
    const r = wide ? 0.49 : cap ? 0.381 : 0.312;
    if (wide) W(hatRoot, 0xffcf83, 0, -0.043, 0, 0.807, 0.063, 0.763, 24);
    if (cap) W(hatRoot, navy, 0, -0.052, 0.226, 0.397, 0.046, 0.343);
    Qe(hatRoot, wide ? 0xffde96 : cap ? white : top, 0, 0.079, 0, r * 1.032, r, 0.221, 20);
    Qe(hatRoot, wide ? trim : cap ? navy : hem, 0, 0.012, 0, r * 1.019, r * 1.025, 0.066, 20);
    W(hatRoot, wide ? 0xffde96 : cap ? white : top, 0, 0.175, 0, r * 1.04, 0.052, r * 1.04, 18);
    et(hatRoot, wide ? top : brass, 0, 0.166, 0, r * 1.029, 0.014, 20);
    if (wide) palmaBloom(hatRoot, 0.213, 0.088, 0.449, 0.11, top);
    else W(hatRoot, brass, 0, 0.085, r * 1.04, 0.059, 0.072, 0.019);
  }
  if (hat === 'band' || hat === 'spa') {
    const spa = hat === 'spa';
    const band = H(head, 0, spa ? 0.356 : 0.176);
    band.rotation.z = spa ? 0.139 : -0.097;
    W(band, spa ? top : trim, 0, 0, 0, 0.548, spa ? 0.221 : 0.094, 0.563, 18);
    if (spa) {
      W(band, white, 0, 0.138, -0.066, 0.498, 0.235, 0.514);
      W(band, top, 0.146, 0.208, 0.302, 0.274, 0.154, 0.169).rotation.z = -0.477;
      palmaBloom(band, 0.332, 0.126, 0.411, 0.104, hem);
    }
  }
  if (gear === 'board' || (gear === 'disc' && id === 'nix')) {
    const board = H(pack, 0, 0.386, -0.437);
    board.rotation.z = 0.891;
    W(board, hem, 0, 0, 0, 0.259, 0.995, 0.088);
    for (let j = -1; j <= 1; j++) W(board, j ? trim : top, j * 0.066, 0, -0.079, 0.029, 0.886, 0.025);
    W(board, trim, 0, -0.68, -0.144, 0.031, 0.191, 0.135);
  }
  if (gear === 'tray') {
    const tray = H(limbs[1].palm, 0.09, 0.07, 0.184);
    tray.rotation.x = 1.32;
    Qe(tray, brass, 0, 0, 0, 0.256, 0.238, 0.029);
    Qe(tray, white, 0, 0.096, 0, 0.079, 0.057, 0.169);
    W(tray, trim, 0, 0.179, 0, 0.073, 0.018, 0.073);
    tt(tray, top, [0, 0.122, 0], [0.056, 0.271, 0], 0.012);
  }
  if (gear === 'ring' || gear === 'tank') {
    if (gear === 'tank')
      for (let side of q) {
        const tank = H(pack, side * 0.173, 0.36, -0.363);
        Qe(tank, trim, 0, 0, 0, 0.131, 0.131, 0.599);
        for (const s of q) {
          W(tank, navy, 0, s * 0.287, 0, 0.134, 0.09, 0.134);
          et(tank, hem, 0, s * 0.21, 0, 0.133, 0.025);
        }
      }
    const buoy = H(pack, 0, 0.136, gear === 'ring' && id === 'muir' ? -0.689 : -0.398);
    palmaRing(buoy, 0.43, 0.109, trim, white);
  }
}
