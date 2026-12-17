import {mapPoint} from './world.js'
import {local,box,cyl,rand,pick,cos,sin,PI,spike,tau} from './geometry.js'
import {height,shadow,dot} from './terrain.js'
import {fire} from './effects.js'
const stone=[0x766e6c,0x91867c,0x827d7b,0x837970,0x898580]
const light=[0xb4a591,0xc3b39f,0xb1a795]
const slate=[0x33475e,0x3f576c,0x435973,0x394b60,0x455568]
const burnt=[0x383036,0x443a3b,0x302c32,0x4a4042]
const gold=0xbd8d55
function arch(across,level,along,wide,rise,ornate){
 local(across,level,along,0,wide,()=>{
  const post=rise/wide-1.37
  for(const side of [-1,1]){
   box(pick(light),side*1.18,post*.5,0,.38,post,.56)
   box(pick(light),side*1.18,post,0,.61,.29,.73)
   for(let step=0;step<6;step++){
    const angle=PI*(step+.5)/12
    box(pick(light),side*1.19*cos(angle),post+1.19*sin(angle),0,.44,.32,.62,0,side*angle)
   }
  }
  if(ornate){
   box(0x282630,0,post*.5,-.44,1.97,post+.19,.15)
   box(0x25212c,0,post,-.45,1.4,1.42,.14,0,PI/4)
   for(const bar of [-1,1]){
    box(0xc67132,bar*.44,post*.52,-.3,.22,post*.76,.1)
    box(0xff9b45,bar*.44,post*.35,-.23,.13,post*.41,.1,0,0,0,true)
   }
   box(0x62575a,0,post*.5,0,.16,post,.51)
   box(pick(light),0,0,0,2.98,.26,.97)
  }
 })
}
function flag(across,level,along){
 box(0x493931,across,level,along,3.88,.26,.39)
 for(let strip=-6;strip<=6;strip++){
  const fall=7.91-Math.abs(strip)*.52-rand(0,1.56)
  const offset=cos(strip*.57)*.21
  box(Math.abs(strip)===6?gold:0x92212a,across+strip*.25,level-fall/2,along+offset,.26,fall,.17)
 }
 box(gold,across,level-2.26,along+.38,1.24,1.24,.13,0,PI/4)
 box(0x94212b,across,level-2.26,along+.47,.67,.67,.11,0,PI/4)
}
function gallery(bays,levels,damage){
 const half=bays*3,high=levels*6.4,depth=6.5
 const breach=(across,up)=>Math.min(Math.hypot(across-damage,up-high*.78),levels===3?Math.hypot(across+17,up-13):100)
 for(const side of [-1,1])for(let bay=0;bay<bays;bay++){
  const across=-half+3+bay*6
  local(across,0,depth*side,side<0?PI:0,1,()=>{
   for(let floor=0;floor<levels;floor++){
    const level=floor*6.4
    if(levels===3&&side===1&&Math.abs(across)<4&&floor<2)continue
    const hit=side>0&&breach(across,level+3)<6.2
    for(let row=0;row<5;row++){
     const up=level+row*1.28+.59
     for(let block=-1;block<=1;block++){
      if(!hit&&block===0&&row>=1&&row<=3)continue
      const offset=block*1.99
      const dist=breach(across+offset,up)
      if(side>0&&dist<rand(4.5,6.4))continue
      box(pick(side>0&&dist<7.5?burnt:stone),offset,up,0,1.98,1.25,1.66,0,hit?rand(-.21,.21):0)
     }
    }
    if(!hit){
     arch(0,level+1.21,.87,1.17,4.42,true)
     box(pick(light),0,level+6.19,.08,6,.39,2.11)
     box(0x4e4850,0,level+5.85,.02,6,.29,2.02)
    }
   }
   if(side>0&&breach(across+2.93,high*.79)>4.8&&(levels!==3||Math.abs(across+2.93)>5)){
    for(let tier=0;tier<levels;tier++){
     box(pick(stone),2.93,tier*6.4+3.1,1.09,1.37,6.42,2.76-tier*.44)
     box(pick(light),2.93,tier*6.4+6.21,1.09,1.58,.48,3.17-tier*.44)
    }
    if(bay%2===0)flag(2.93,high-.42,2.37)
   }
  })
 }
 if(levels===3){
  box(0x191923,0,5.8,4.6,11.74,12.63,.82)
  for(let plank=-7;plank<=7;plank++){
   const tall=rand(2,4.4)
   box(0x392e31,plank*.73,11.8-tall/2,6,.36,tall,.52)
  }
  for(const side of [-1,1])box(pick(stone),side*5.11,6,6.36,2.3,12.66,2.18)
 }
 for(const side of [-1,1]){
  for(let row=0;row<levels*4+5;row++){
   const width=depth-Math.max(0,row-levels*4)*1.27
   if(side===1&&row>levels*4-2&&damage>half-8)continue
   const count=Math.max(1,Math.round(width*.84))
   for(let piece=0;piece<count;piece++){
    const along=width*((piece+.5)*2/count-1)
    const blast=side===1&&levels===2&&Math.hypot(along-2,row*1.61-6)<rand(3.2,5.6)
    if(!blast)box(pick(stone),side*half,row*1.61+.62,along,1.48,1.59,width*2/count-.03)
   }
  }
  local(side*half,0,0,side*PI/2,1,()=>{
   for(const edge of [-1,1])box(pick(stone),edge*5.62,high*.5,1,1.25,high,1.78)
   for(let floor=0;floor<levels;floor++){
    box(pick(light),0,6.38*(floor+1),.88,13.57,.42,.69)
    if(side<0||levels===3)for(const edge of [-1,1])arch(edge*2.15,floor*6.4+1.05,1.22,1.06,4.45,true)
   }
   flag(0,high+3.67,1.48)
  })
 }
 for(let floor=1;floor<=levels;floor++){
  const level=floor*6.4-.58
  for(let column=-half;column<half;column+=1.18){
   const busted=breach(column,level)<6.72
   const reach=busted?rand(2.7,9.7):12.3
   box(busted?0x251f26:0x553a30,column,level,-6.1+reach*.5,1.14,.29,reach,0,0,busted?rand(.02,.44):0)
  }
 }
 const slope=Math.atan2(9.6,8.27)
 for(let index=0;index<=bays*4;index++){
  const across=index*1.5-half
  const wound=Math.abs(across-damage)
  for(const side of [-1,1]){
   if(wound>5||rand()<.62){
    const damaged=wound<5
    box(damaged?0x271e22:0x49302a,across,high+4.57,side*4.05,.39,.54,damaged?rand(4,11):13.3,0,0,side*slope+rand(-.04,.04)+(damaged?.37:0))
   }
   for(let row=0;row<9;row++){
    const dist=Math.hypot(across-damage,(row-3)*1.2)
    if(dist<rand(5.4,8.94)*(side>0?1:.79)||levels===3&&Math.hypot(across+17,row*1.2)<rand(6,9))continue
    const along=side*(8.28-row*1.01)
    const fall=Math.max(0,9-dist)*.46
    const up=high+row*1.17-fall
    box(pick(dist<9?burnt:slate),across,up,along,1.49,.42,1.76,0,fall*.22,side*(slope-.078))
    if(index%4===0)box(0x655452,across,up+.19,along,.19,.48,1.8,0,0,side*slope)
   }
  }
  if(wound>4.9)box(gold,across,high+9.48,0,1.57,.53,.64)
 }
 for(const side of [-1,1]){
  if(Math.abs(side*half-damage)<6)continue
  cyl(0x56434a,side*half,high+10.16,0,.18,2.04)
  spike(gold,side*half,high+11.45,0,.39,1.13)
 }
 for(let count=0;count<68;count++){
  const size=rand(.43,1.69)
  box(pick(count%3?stone:burnt),damage+rand(-5,5),rand(.28,2.75),rand(4.4,10.2),size,rand(.44,1.76),size*.86,rand(0,tau),rand(-1,1))
 }
 for(let count=0;count<9;count++)box(0x251d20,damage+rand(-3,3),high*.67+rand(-1,2),rand(3.8,6.9),rand(3,8),.48,.41,rand(-.6,.6),rand(-1.05,1.05))
 fire(damage,high-.47,1.6,2.24)
 fire(damage-1.7,high*.58,6.14,1.51)
 fire(damage+2,1.4,8.31,.92)
 if(levels===3){
  fire(-16,8.83,5.7,1.69)
  for(let piece=0;piece<66;piece++){
   const size=rand(.55,1.69)
   box(pick(piece%2?burnt:stone),rand(-20,-10),rand(.55,3.11),rand(6,14),size*1.28,size,size,rand(0,tau),rand(-1,1))
  }
 }
}
export function castle(){
 for(const [east,south,angle,scale,bays,levels,damage] of [
  [114,-78,0,1.06,7,3,6],
  [133,-57,-PI/2,.84,5,2,-6],
  [-26,-81,.08,.81,6,2,-8],
  [-138,-57,PI/2,.68,5,2,4]
 ]){
  const [x,z]=mapPoint(east,south)
  shadow(x,z,bays*3.8*scale,12*scale)
  dot(x,z,9,8,'#372824a1')
  local(x,height(x,z)-.83,z,angle,scale,()=>gallery(bays,levels,damage))
 }
}
