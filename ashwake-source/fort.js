import {mapScale,mapPoint,halfWidth,halfDepth} from './world.js'
import {local,arc,box,ball,cyl,rubble,ring,spike,aura,rand,pick,tau,sin,cos,PI,put} from './geometry.js'
import * as T from 'three'
import {height,courtyard,nodes,dot,shadow,vaults,clear,shore,roadside,roadClearance} from './terrain.js'
import {fire} from './effects.js'
const masonry=[0x736f73,0x746f70,0x797576]
const pale=[0xb7a793,0xbeae97]
const gold=0xd69a48,metal=0x343346,wood=0x563732
const cloth=0xa72f2a
function banner(east,base,south,color){
 cyl(wood,east,base+2.6,south,.117,5.6)
 spike(gold,east,base+5.6,south,.26,.86)
 for(let strip=0;strip<14;strip++){
  const fall=strip>9?rand(.26,1.5):2-strip*.032
  box(strip===0||strip===10?gold:color,east+.13+strip*.21,base+5-fall/2-strip*.046,south+.34*sin(strip*.56),.26,fall,.11,-.7*cos(strip*.56))
 }
}
function gateObject(east,south,angle,scale,broken=true){
 for(const side of [-1,1])shadow(east+cos(angle)*side*15.75*scale,south-sin(angle)*side*15.75*scale,scale*2.4,scale*3.1)
 local(east,height(east,south)-.5,south,angle,scale,()=>{
  for(const side of [-1,1]){
   box(0x726c71,side*15.75,3,0,2.5,6,3.62)
   box(0x807879,side*17.5,2.31,0,1.29,4.62,2.72)
   box(0x51434a,side*15.75,6.25,0,3.34,.69,4.24)
   box(pick(pale),side*15.75,6.65,0,3.13,.21,4.16)
   const span=broken?(side===1?.62:1.08):PI/2
   const from=side===1?0:PI-span
   arc(0x767175,side*10.5,6.74,0,5.18,2.35,3.31,from,from+span)
   arc(0xb9aa99,side*10.5,6.74,1.78,4.38,.66,.38,from,from+span)
   for(let band=-3;band<=3;band++){
    const fall=rand(2.13,4.26)
    box(Math.abs(band)===3?gold:cloth,side*15.75+band*.24,5.9-fall/2,1.99+.16*cos(band),.25,fall,.14)
   }
   if(broken&&side===1)fire(5.5,6.9,0,1.38)
  }
  if(!broken){
   box(0x44363b,0,11.63,1.96,2.13,2.13,.58,0,PI/4)
   box(gold,0,11.63,2.28,1.4,1.4,.16,0,PI/4)
   box(0x812f2a,0,11.63,2.4,.98,.98,.18,0,PI/4)
  }
 })
}
function wallObject(east,south,angle,length,scale=1){
 const base=height(east,south)
 shadow(east,south,4)
 local(east,base-.47,south,angle,scale,()=>{
  for(let index=0;index<length;index++){
   const level=Math.floor(2.3+2.2*cos(index*.69)+rand(.7,2.76))
   const across=(index-length*.5)*1.93
   box(0x776f70,across,level*.565,0,1.934,level*1.13,2.75)
   if(level>3){
    box(pick(pale),across,level*1.13,0,2,.38,3.13)
    box(pick(masonry),across,level*1.13+.69,1,.97,1.18,.91)
   }
   for(let count=0;count<1;count++)rubble(pick(masonry),across+rand(-1,1),.79,rand(1.2,3.4),rand(.4,1.48),.8,1,rand(0,tau),rand(-1,1))
  }
 })
}
function tentObject(east,south,angle,scale){
 shadow(east,south,4*scale)
 local(east,height(east,south),south,angle,scale,()=>{
  for(const side of [-1,1]){
   box(wood,0,2.06,side*3.62,.22,4.52,.22)
   box(0xbca573,side*1.56,2.1,0,5.36,.16,8,0,-side*.927)
   box(wood,side*3.18,.65,3.83,.21,1.76,.22,0,side*.23)
  }
  box(wood,0,4.21,0,.23,.27,8.58)
  banner(-3,.1,2,0x2a5361)
 })
}
function cargoObject(east,south,angle){
 shadow(east,south,3.6)
 local(east,height(east,south),south,angle,1,()=>{
  for(const [across,up,along] of [[0,1,0],[2.23,1,.09]]){
   box(0x845230,across,up,along,2,2,2)
   for(const side of [-1,1]){
    box(wood,across+side*.78,up,along,.17,2.13,2.14)
    box(wood,across,up+side*.82,along,2.11,.21,2.14)
    box(0xa46b41,across,up,along+side*1.06,2.22,.19,.12,0,.79)
    for(const offset of [-1,1])ball(0xc79252,across+side*.78,up+offset*.82,along+1.1,.069,.069,.04)
   }

  }
  for(const side of [-1,1]){
   cyl(0x7d4a34,side*1.17,1,-2.27,1,2,1,10)
   for(const up of [.36,1.63])ring(0x363338,side*1.17,up,-2.27,1,.11)
  }
 })
}
function ruinObject(east,south,scale,angle){
 shadow(east,south,7*scale,5*scale)
 local(east,height(east,south),south,angle,scale,()=>{
  box(0x423131,0,0,0,9,.44,6.5)
  for(const side of [-1,1]){
   box(0x827775,-2.55,2,side*3,4.7,4,.55)
   box(0x693327,-2.55,5.43,side*1.75,5,.48,4.72,0,0,side*.66)
   box(0x463033,-2.55,3.99,side*3.52,5.16,.24,.31)
   box(0x503530,.54,1.53,side*3,.38,3.4,.4,0,-.26)
   box(0x4b3130,-4.62,2,side*3.24,.47,4.08,.39)
  }
  for(const side of [-1,1]){
   box(0x4b312a,-.42,2.1,side*3.25,.24,4.33,.23)
   box(0x4b312a,-2.55,2.98,side*3.27,4.73,.21,.24)
   box(0x362632,-2.66,1.81,side*3.33,1.55,1.91,.14)
   for(const column of [-1,1]){
    box(0xea8840,-2.66+column*.31,1.83,side*3.42,.44,1.46,.1,0,0,0,true)
    box(wood,-2.66+column*.8,1.81,side*3.51,.18,2,.31)
   }
   box(0x462e24,-2.66,1.81,side*3.51,1.5,.13,.16)
   box(0xb19a80,-2.66,.85,side*3.48,2.14,.26,.54)
   for(const across of [-4.95,-.14])box(0x422927,across,5.43,side*1.75,.19,.59,4.86,0,0,side*.66)
   box(0x594237,1.3,2.09,side*2.86,3.92,.26,.24,0,-.61)
  }
  box(0x615357,-4.06,5.46,-1.33,.93,4.25,.96)
  box(0x342a2b,-4.06,7.62,-1.33,1.17,.38,1.2)
  box(0x452727,-2.55,6.95,0,5.09,.26,.41)
  for(let count=0;count<6;count++)box(0x423333,rand(-2,4),rand(.35,1.25),rand(-2,2),rand(2,5),.4,.38,rand(0,3),rand(-.5,.5))
 })
}
function cache(east,south){
 shadow(east,south,3.3)
 local(east,height(east,south)+.24,south,rand(-.8,.8),1,()=>{
  for(let plank=-2;plank<=2;plank++)box(plank%2?wood:0x76513a,0,-.13,plank*.65,3.95+cos(plank)*.48,.35,.63)
  box(0x7e4032,0,.74,0,2.85,1.43,1.76)
  box(0xecac43,0,1.19,0,3,.11,1.8,0,0,0,true)
  for(const side of [-1,1]){
   box(gold,side, .86,0,.22,1.64,1.85)
   for(const step of [0,1,2])box(gold,0,.15+.7*step,side*.91,3,.13,.1)
  }
  box(0xffdb67,0,.99,.96,.6,.6,.15,.05,PI/4,0,true)
  for(let coin=0;coin<21;coin++)cyl(0xffd060,cos(coin*4.14)*1.52,.14+sin(coin)*.05,1.37+.36*sin(coin*3.72),.15,.15,1,8)
  aura(0xffad24,0,1.4,0,2.4,.26)
 })
}
const wheel=new T.TorusGeometry(1.18,.13,6,18)
function wagonObject(east,south,angle){
 shadow(east,south,4)
 local(east,height(east,south),south,angle,1,()=>{
  box(0x654233,0,1.02,0,3.46,.24,5.6,0,.14,-.14)
  for(const side of [-1,1]){
   box(wood,side*1.58,1.42,-.11,.34,.86,5.62,0,.11,-.14)
   box(wood,side*.92,.61,3.86,.21,.26,4,0,.21,.34)
   const along=side===1?-.77:-1.41
   const across=side===1?2.04:-3.42
   const tilt=side===1?1.41:.19
   const level=side===1?1.19:.34
   for(const station of [-2.38,-.36,2.26]){
    box(0x352d2b,side*1.63,1.49,station,.43,1.22,.18,0,.16,-.12)
    ball(0xcf9342,side*1.67,2.06,station,.12,.09,.13)
   }
   const hub=new T.CylinderGeometry(.26,.26,.63,12)
   put(hub,0xad7c49,across,level,along,1,1,1,0,tilt)
   put(wheel,0x3d2e2c,across,level,along,1,1,1,PI/2,0,tilt-PI/2)
   for(let segment=0;segment<4;segment++)box(0xa87346,across,level,along,2.4,.14,.15,PI/2,segment*PI/4,tilt-PI/2)
  }
 })
}
function place(build,east,south,radius,...args){
 let [x,z]=mapPoint(east,south)
 if(radius)[x,z]=roadside(x,z,radius)
 build(x,z,...args)
}
const gate=(x,z,a,s,b=true)=>place(gateObject,x,z,0,a,s,b)
const wall=(x,z,a,n,s=1)=>place(wallObject,x,z,n*s*.97+2,a,n,s)
const tent=(x,z,a,s)=>place(tentObject,x,z,5*s+2,a,s)
const cargo=(x,z,a)=>place(cargoObject,x,z,5,a)
const ruin=(x,z,s,a)=>place(ruinObject,x,z,7*s+2,s,a)
const wagon=(x,z,a)=>place(wagonObject,x,z,6,a)
export function landmarks(){
 courtyard(115*mapScale,-56*mapScale,8*1.5,10*1.5,.04)
 courtyard(0*mapScale,24*mapScale,7*1.5,8*1.5,0)
 courtyard(-23*mapScale,-64*mapScale,4*1.5,5*1.5,.34)
 courtyard(-128*mapScale,-55*mapScale,3*1.5,4*1.5,.55)
 gate(114,-68,0,1.52)
 gate(109,-41,-.34,1.2,true)
 gate(-22,-72,.35,1.06,true)
 gate(-131,-59,.41,.86,true)
 gate(-41,12,.36,.84,true)
 gate(42,-13,-1.28,.83,true)
 for(const [east,south,angle,scale] of [[-137,42,.7,.92],[-121,54,-.23,1],[-102,9,.2,.8],[-69,19,-.51,.94],[110,39,.61,.8],[68,48,-.57,.94]])tent(east,south,angle,scale)
 for(const [east,south] of [[-131,51],[-111,40],[-83,27],[-78,60],[-66,57],[2,58],[-5,54],[13,42],[58,51],[77,47],[123,37],[100,-63]])cargo(east,south,rand(-.9,.9))
 for(const [east,south] of vaults)cache(east,south)
 for(const [east,south,angle,length,scale] of [
  [96,-61,1.28,10,1.2],[128,-39,-.43,8,1.1],
  [7,-28,0,10,1],[21,16,.5,6,.67],[-21,16,-.5,6,.69],
  [-104,1,1.03,6,.89],[-66,-30,-.64,8,1],[-23,-80,0,10,1],
  [74,-70,-.22,8,1],[117,9,.33,6,.9],[84,51,-.15,11,1],[-87,56,-.3,6,1],
  [-26,58,.15,10,.9],[7,63,0,9,1],[-121,60,.03,12,.8],[121,60,.27,10,1]
 ])wall(east,south,angle,length,scale)
 for(const [east,south] of [[96,-65],[133,-43],[-5,-22],[16,-20],[-136,-55],[-32,-70],[-90,53],[85,55]]){
  const [x,z]=roadside(east*mapScale,south*mapScale,5)
  shadow(x,z,3.5)
  for(let index=0;index<11;index++)rubble(pick(masonry),x+rand(-3,3),height(x,z)+rand(.2,1.96),z+rand(-2,2),1.7,1.35,1.6,rand(0,tau),rand(-.66,.66))
 }
 for(const [east,south,scale,angle] of [[-88,33,1.15,.5],[-65,34,1,-.32],[-83,16,.94,.54],[-49,7,.94,.4],[34,-52,.85,.2],[54,-62,1.16,-.3],[72,-46,1.1,.25],[59,-3,1,.7],[-8,48,1,-.63],[16,50,1,.55],[98,4,.91,.46],[45,58,.91,.27]])ruin(east,south,scale,angle)
 for(let east=-halfWidth+17;east<halfWidth-12;east+=4.6){
  if(Math.abs(east+73*mapScale)<12||Math.abs(east-67*mapScale)<12||rand()<.27)continue
  const south=shore(east)-8.5
  if(roadClearance(east,south)<5)continue
  local(east,height(east,south),south,rand(-.4,.4),1,()=>{
   for(let post=0;post<7;post++){
    const tall=rand(1.26,3.46)
    cyl(wood,post*.62,tall/2,0,.29,tall,.82,6)
    spike(0xa97044,post*.62,tall+.28,0,.24,.71)
   }
   box(0x392e2d,1.86,.92,.33,4.62,.4,.32)
  })
 }
 for(let count=0;count<53;count++){
  const east=rand(-halfWidth+21,halfWidth-21),south=rand(-halfDepth+22,74*mapScale-18)
  if(!clear(east,south)||Object.values(nodes).some(([center,along,radius])=>Math.hypot(east-center,south-along)<radius*.75))continue
  const radius=rand(.83,2.3)
  shadow(east,south,radius*1.14,radius,.54)
 }
 wagon(-78,36,.7)
 wagon(8,44,-.66)
 wagon(122,-47,.99)
 wagon(-9,30,.38)
}
