import {mapScale,halfWidth,halfDepth} from './world.js'
import {tree,shrub,reed} from './foliage.js'
import {boulder} from './stone.js'
import {box,rubble,rand,pick,sin,cos,tau,hypot,ball} from './geometry.js'
import {clear,shadow,verge,noise,shore,height,dot} from './terrain.js'
const stone=[0x525460,0x636470,0x566365,0x514d59,0x696778]
export function rock(east,south,size,rise){
 const base=height(east,south)
 shadow(east,south,size*1.4,size*1.37)
 boulder(pick(stone),east,base-.64,south,size,rise+.65,size*rand(.74,1.2),rand(0,tau),rand(-.15,.15))
}
export function woods(){
 for(let step=-halfWidth+4;step<=halfWidth-4;step+=4.9){
  for(const row of [0,1,2]){
   const south=-halfDepth+4+row*5+rand(-2,2)+sin(.12*step)*1.7
   if(!clear(step,south))rock(step,south,rand(3.3,5.4),rand(7,12)-row*2.3)
  }
 }
 for(const side of [-1,1])for(let step=-halfDepth+6;step<shore(side*halfWidth)+9;step+=4.6)for(const row of [0,1,2]){
  const east=side*(halfWidth-4-row*4+rand(-1.2,1.2)+1.5*cos(step*.24))
  if(step>74*mapScale-12 && rand()<.29||clear(east,step))continue
  rock(east,step,rand(3.3,4.9),rand(6,12)-row*2-.22*Math.max(0,step-(74*mapScale-14)))
 }
 for(let index=0;index<12000;index++){
  const east=rand(-halfWidth+9,halfWidth-9),south=rand(-halfDepth+10,74*mapScale-9)
  if(clear(east,south,3.8)||shore(east)-south<6)continue
  const size=rand(1.1,3.05)
  const high=noise(east*.24,south*.29)
  if(high<.14 && rand()<.81)continue
  rock(east,south,size,size*rand(.6,1.63))
 }
 const trees=[]
 for(let index=0;index<24000;index++){
  const east=rand(-halfWidth+8,halfWidth-8),south=rand(-halfDepth+9,74*mapScale-9),base=height(east,south)
  if(clear(east,south,3.8)||shore(east)-south<10)continue
  if(noise(east*.33,south*.26)>.42 && rand()<.72)continue
  const size=rand(4.3,9.8)
  if(trees.some(([other,near])=>(east-other)**2+(south-near)**2<13))continue
  trees.push([east,south])
  const red=sin(east*.17+south*.06)+cos(south*.2)+rand(-.67,.86)>1.15
  if(red)for(let leaf=0;leaf<25;leaf++)dot(east+rand(-3,3),south+rand(-3,3),.16,.08,pick(['#ac3824','#e58a36','#9a462e']),rand(-2,2))
  tree(east,base,south,size,red)
 }
 for(let index=0;index<18000;index++){
  const east=rand(-halfWidth+6,halfWidth-6),south=rand(-halfDepth+8,74*mapScale-2),base=height(east,south)
  if(clear(east,south,1.8)||shore(east)-south<2)continue
  if(index%3===0)shrub(east,base,south,rand(.54,1.65),rand()<.48)
  else if(index%3===1)reed(east,base,south,rand(.43,1.3),pick([0xb2b750,0x9eb951,0xc6aa5d]))
  else {
   const size=rand(.18,.9)
   boulder(pick(stone),east,base-.12,south,size,size*.9,size*.8,rand(0,tau))
   if(rand()<.27)for(let bud=0;bud<6;bud++)ball(pick([0xf9cb6b,0xe4e6ce,0xab9cff]),east+rand(-1,1),base+.21,south+rand(-.8,.8),.14,.19,.14)
  }
 }
 for(let group=0;group<82;group++){
  const east=rand(-halfWidth+2,halfWidth-2),south=shore(east)+rand(-2,8)
  if(Math.abs(east+73*mapScale)<10||Math.abs(east-67*mapScale)<10)continue
  for(let count=0;count<9;count++){
   const size=rand(.36,2.7),across=east+rand(-4,4),along=south+rand(-2,2)
   boulder(pick(stone),across,Math.max(-.55,height(across,along)-.52),along,size,size*rand(.67,1.5),size*.8,rand(0,tau))
  }
 }
 for(let index=0;index<3800;index++){
  const east=rand(-halfWidth+5,halfWidth-5),south=shore(east)-rand(0,9),size=rand(.05,.31)
  rubble(pick([0xa48b73,0xddd5b7,0x8b7872]),east,height(east,south),south,size,size*.7,size*.84,rand(0,tau),.22,.21)
 }
 verge((east,south,angle)=>{
  const base=height(east,south),size=rand(.29,.91)
  if(Math.abs(east)<11&&south>11&&south<23)return
  const color=pick([0x93a74b,0xb4a54b,0x6a963a,0x829b49])
  shadow(east,south,size*.79,size*.7,.48)
  if(rand()<.77)reed(east,base,south,size,color)
  else shrub(east,base,south,size*.87,true)
  if(rand()<.41){
   const hue=pick([0xfcc15f,0xf6ecbe,0xe1a452,0xa0bbdd])
   for(let bud=0;bud<5;bud++)ball(hue,east+rand(-.33,.33),base+size*rand(.71,1.02),south+rand(-.38,.38),.085,.12,.09)
  }
  for(let chip=0;chip<3;chip++){
   const offset=rand(-1.34,1.34),across=east+offset*cos(angle),along=south+offset*sin(angle),radius=rand(.07,.31)
   rubble(pick([0x827667,0x968a6d,0xaa9d82]),across,height(across,along),along,radius*1.91,radius,radius*1.26,angle)
  }
 })
}
