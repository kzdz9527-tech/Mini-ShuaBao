import {mapScale} from './world.js'
import {box,arc,panel,rubble,local,rand,pick,cos,sin,tau,PI,spike,aura} from './geometry.js'
import {fire} from './effects.js'
import {roseGlass,blastScars} from './glass.js'
import {cyl,ball,point} from './geometry.js'
import {shadow,dot} from './terrain.js'
const iron=0x262735,brass=0xcb9250,trim=0xe2bf79,ash=0x393139
const stone=[0x79757b,0x7b767b,0x79767c]
const rim=[0xb7a999,0xb6a997,0xb3a495]
const burn=[0x211f28,0x342c33,0x4d4043]
function cloth(across,high,along,size){
 local(across,high,along,0,size,()=>{
  box(iron,0,0,0,6.8,.42,.64)
  panel(0x932635,[[-2.69,0],[2.69,0],[2.69,-13],[1.98,-12.1],[1.73,-14.1],[0,-16.3],[-1.8,-14.3],[-2.7,-13.4]],.15,.16,.028)
  for(const side of [-1,1]){
   box(0xd59e55,side*2.39,-6.42,.218,.078,12.87,.067)
   box(0x711829,side*1.81,-6.55,.204,.32,13.11,.049)
   box(trim,side*1.03,-5.1,.48,.39,3.8,.12,0,side*-.6)
   box(trim,side*.81,-7.35,.48,.28,3.46,.12,0,side*.56)
  }
  for(const level of [-1.1,-11.34])box(brass,0,level,.29,4.81,.092,.092)
  for(const level of [-1.8,-10.54,-13.4])box(trim,0,level,.31,.43,.43,.085,0,PI/4)
  box(brass,0,-6.08,.57,1.42,1.42,.16,0,PI/4)
  box(trim,0,-6.17,.53,.23,9,.15)
 })
}
function rose(up,along,radius){
 local(0,up,along,0,radius,()=>{
  roseGlass()
  arc(0x857971,0,0,0,1.086,.188,.22,2.09,5.12)
  arc(iron,0,0,.109,1.04,.056,.046,2.01,5.15)
  arc(brass,0,0,.131,1.046,.019,.043,2.18,5.03)
  arc(trim,0,0,.11,1.17,.029,.069,2.13,5.22)
  for(let petal=8;petal<=19;petal++){
   const angle=tau*petal/24
   ball(brass,1.11*cos(angle),1.11*sin(angle),.127,.025,.025,.022)
  }
  arc(0x504044,0,0,.075,.955,.043,.06,1.84,2.42)
  arc(iron,0,0,.11,.64,.038,.052,3.88,5.45)
  aura(0xff8c29,-.67,-.22,.28,1.45,.27)
 })
}
function lancet(across,up,along,scale,shattered=false){
 local(across,up,along,0,scale,()=>{
  box(iron,0,4,0,4,8,.49)
  box(iron,0,8,0,2.79,2.79,.46,0,PI/4)
  for(const side of [-1,1]){
   box(pick(rim),side*2.13,4,.12,.46,8.38,1)
   box(pick(rim),side*1.11,9.05,.12,.46,3.33,1,0,side*.76)
   if(shattered&&side>0){
    panel(0x743c2b,[[.28,.66],[1.4,.66],[1.4,1.62],[1.02,1.18],[.75,2.02],[.28,1.31]],.08,.39,.01)
    panel(0xc87639,[[.28,7.61],[1.4,7.61],[1.4,5.8],[.9,6.7],[.61,5.23],[.28,5.55]],.08,.39,.01)
    box(0x754b39,.89,3.9,.36,1.46,.12,.12,0,.3)
    continue
   }
   box(0xe68338,side*.84,4.15,.27,1.12,6.97,.15,0,0,0,true)
   for(const level of [1.55,3.23,4.91,6.59]){
    box(0xffc45d,side*.84,level,.36,.68,.68,.054,0,PI/4,0,true)
    box(0x422936,side*.84,level-.82,.39,1.42,.112,.14)
   }
   cyl(0xb9966a,side*1.64,4.01,.55,.135,7.91,1,12)
  }
  ball(0xffbc4c,0,8.56,.31,.42,.42,.12,0,0,0,true)
  arc(brass,0,8.56,.43,.53,.105,.17,0,tau)
  box(0x9a8071,0,4.26,.39,.24,8.57,.36)
  box(pick(rim),0,0,.12,5,.64,1.62)
 })
}
function brokenGable(){
 for(const [east,level,along,length,tilt] of [
  [6,73,-4,25,-.92],[5,70,2,17,-1.02],[3,75,5,9,-.96],[9,62,-2,11,-.69],
  [-1,56,-1,18,.39],[6,48,1,17,-.96],[5,43,-3,15,.78],[-1,42,4,11,-.22],
  [5,57,-3,15,1.14],[9,46.4,-3,12,.16],[10,39,5,9,1.31],[-2,62,2,9,-.48]
 ]){
  box(0x31262b,east,level,along,length,.74,.91,0,tilt)
  box(0x643e32,east,level+.37,along,length*.87,.14,.96,0,tilt)
 }
 panel(0x53494a,[[7,29],[17,27],[17,47],[15,46],[14.4,48.4],[12.3,47],[12.7,45],[11.1,45.3],[11.4,42],[9.2,43],[9.8,39],[7,38]],6.3,-1.21)
 panel(0x29232b,[[-3,69],[1,71],[4.3,67],[3.7,64.6],[6.9,64.1],[6.4,61],[9.6,58],[7.4,57.8],[8,56],[4,56],[2,52],[-4,55]],1.6,-5.14)
 for(let row=0;row<6;row++){
  const east=4.12+.65*row, level=78.8-.91*row
  const length=[12,9,10,6,7,4][row]
  box(row%2?0x323241:0x414254,east,level,-9.3+length*.5,1.5,.39,length,0,-.94)
 }
 for(const [east,level,angle] of [[.5,77,-.35],[-.7,74,.16],[-1.7,71,-.24],[-2.8,67,.17],[-3.7,63,-.14],[-4.8,61,.24],[-5.5,59,-.27],[2.6,40,.24],[5.6,39,-.12],[8.7,37,-.4],[12.3,45,-.17],[14.6,47,.23]]){
  const front=level>42&&east>10?-1.15:5.81
  for(let chip=0;chip<4;chip++){
   const size=.61+.24*sin(chip*3.77+level)
   box([0x55474a,0x3d3238,0x806960,0x4d4040][chip],east+.38*sin(chip*3.1+level),level+chip*.66-.7,front-.34,size*2.16,.72,1.48,angle,angle+.17*cos(chip))
  }
 }
 box(0x55484a,-2.18,68.65,6.18,.46,8.06,.91,0,-.1)
 box(0xc19a69,-1.69,70.91,6.84,.13,5.01,.21,0,-.19)
 box(iron,-.65,65.54,6.17,4.83,.52,.72,0,-.26)
 box(0x675450,1.83,64.19,6.21,.41,3.07,.71,0,-.26)
 box(0x9c826a,-.91,73.6,6.07,.64,3.64,1.03,0,-.75)
 panel(0xa95e34,[[-1.96,72.59],[-.23,74.25],[-.51,72.43],[-1.25,71.86],[-1.46,70.17]],.16,6.15)
 for(const [east,level,tilt] of [[-5.4,58,.51],[-3.7,64,-.84],[3.8,40.6,.43],[7.4,38.25,-.39]]){
  box(0x3e3032,east,level,6.21,2.44,.12,.1,0,tilt)
  box(0x3e3032,east-.84,level+.34,6.21,1.46,.07,.1,0,tilt+1.1)
 }
 fire(3.65,41.2,-.92,1.73)
 fire(5.92,67.27,2.13,1.22)
 // Fire aura removed
}
function nave(){
 const outline=[[-16,0],[-8,0],[-8,18],[-6,22],[-3,25],[-1,24],[2,29],[4,27],[7,30],[8,24],[11,21],[10,16],[11,11],[11,0],[16,0],[16,33],[11,34],[9,38],[6,40],[4,39],[3,41],[-1,40.5],[-5,42.5],[-8,45.5],[-9.6,50],[-8,55],[-5.3,58],[-6,59.8],[-3.8,60.1],[-5,62],[-2.8,63],[-3.5,68],[-1.2,67],[-2,71],[.3,70],[-1,74],[1.7,77.2],[.4,79.8],[0,83],[-16,62]]
 panel(0x77747c,outline,13.4,5.68,.115)
 blastScars(outline)
 panel(0x3c3438,[[-14,33],[12,33],[12,44],[8,45],[10,50],[6,51],[7,56],[3,59],[5,63],[2,66],[4,69],[-3,74],[-14,64]],.91,-5.96)
 for(const level of [35,61]){
  const width=level===35?22:11.6
  box(0xaa9b8b,width/2-16,level,5.88,width,1.06,2.22)
  box(brass,width/2-16,level+.55,6.6,width,.21,1.17)
 }
 box(0x35475e,-8.79,72,-1.26,28.56,.83,16.84,0,.892)
 box(0xb5a797,-8.8,72,7.4,28.63,1.28,1.39,0,.892)
 box(brass,-8.8,72.41,8.12,28.65,.25,.29,0,.892)
 box(0x35475e,3.02,79.16,-2.37,10.42,.79,14.42,0,-.892)
 box(0x9d938a,2.3,80,7.4,7.9,1.27,1.31,0,-.892)
 for(const side of [-1,1]){
  const tall=side===1?37:63
  box(0x706c73,side*15.51,tall/2,6.4,3.67,tall,6.64)
  for(const level of [2,20,tall-1])box(0xb8a995,side*15.51,level,6.4,4.19,.81,7.24)
  if(side<0)cloth(-15,56,11,1.19)
 }
 rose(50,6.1,9.21)
 brokenGable()
 for(const side of [-1,1]){
  if(side<0){
   lancet(-4.86,64.31,5.92,.714,true)
   lancet(-8.47,64.31,5.92,.43)
  }
  for(const shift of [-1,1]){
   const across=side*15.51+shift*1.42
   const tall=side===1?36:62
   cyl(0xb19b83,across,tall/2,9.7,.31,tall,1,12)
   for(let level=3;level<tall;level+=9)cyl(brass,across,level,9.7,.47,.43,1,12)
  }
 }
 for(let index=-5;index<=2;index++){
  const across=index*2.28
  box(iron,across,32.92,5.81,1.41,2.19,.27)
  arc(0xc2af96,across,33.94,6.01,.91,.21,.41,0,PI)
  cyl(0xb8a18c,across-1.02,32.97,6,.18,2.31,1,10)
  box(brass,across,33.11,6.15,.48,.48,.13,0,PI/4)
 }
 lancet(-9,22.57,5.92,1.05)
 for(let count=0;count<8;count++)box(pick(burn),rand(6,16),rand(33,42),rand(2,6),rand(3,8),.68,.89,rand(-.6,.6),rand(-.78,.78))
 fire(12,36,5,2.66)
 fire(10.8,60.58,-1.4,1.21)
}
function wing(width,tall,ruined){
 for(let index=0;index<width;index++){
  const across=index*6.1
  const damage=ruined?Math.abs(index-2):Math.abs(index-4)
  const height=tall-(damage<1?15:damage<2?8:0)
  box(0x78747a,across,height*.5,-.8,6.12,height,12)
  for(let floor=10;floor<height-8;floor+=12){
   lancet(across,floor,5.63,.88)
   box(pick(rim),across,floor-1.31,5.95,6.12,.97,2.33)
  }
  box(0x78747b,across-3.05,height*.5,5.43,1.47,height,4.44)
  box(0xb8aa99,across-3.05,height,5.62,1.94,.66,4.68)
  if(damage<2){
   for(let count=0;count<6;count++)box(pick(burn),across+rand(-3,3),height+rand(.3,3.3),rand(-4,5),.59,.71,rand(5,13),rand(-.7,.7),0,rand(-1.4,1.4))
   if(!damage)fire(across,height+1,2.3,2.98)
  }else{
   for(const side of [-1,1])box(0x39495e,across,height+4.9,side*3.88,6.13,.46,12.98,0,0,side*.905)
   box(brass,across,height+10,0,6.13,.43,.71)
   if(index%3===0)cloth(across-2.8,height-2,8.33,.73)
  }
 }
}
function pinnacle(across,up,along,size,broken=false){
 local(across,up,along,0,size,()=>{
  for(let level=0;level<3;level++){
   const wide=3.86-level*.54
   box(pick(stone),0,level*2,0,wide,2,wide)
   box(pick(rim),0,level*2+1,0,wide+.41,.46,wide+.41)
  }
  if(broken)return
  spike(iron,0,12,0,2.26,15,.16)
  for(const side of [-1,1]){
   box(brass,side*.99,10.9,.78,.16,13.33,.18,0,side*.142)
   spike(pick(rim),side*1.5,6.6,1.51,.32,4.91)
  }
  spike(trim,0,19.2,0,.43,2.53)
 })
}
function porch(){
 const timber=[0x392321,0x4e2d23,0x613324,0x2a1d21]
 shadow(0,9,37,8,.88)
 shadow(3,17,12,4,.73)
 shadow(5,21,3.7,5.8,.69)
 for(let step=0;step<64;step++){
  const across=step%3===0?-7:9
  dot(across+sin(step*7.84)*4,17+cos(step*5.23)*5,1+cos(step)*.65,.91,'#2e20181e',step)
 }
 box(0x100d16,0,14,-7,23,31,1)
 box(0x261f22,0,.5,0,21,1.4,15)
 for(let row=0;row<10;row++){
  for(const side of [-1,1]){
   const edge=side<0?-7.7:10.2
   box(pick(burn),edge,1.21+row*2.4,rand(1,3),rand(.8,2.14),2.36,rand(5,8),0,rand(-.1,.1))
  }
 }
 for(let layer=0;layer<5;layer++){
  const half=5.7+layer*.81
  const front=6.2+.72*layer
  const tint=layer%2===0?pick(rim):iron
  for(let row=0;row<6;row++){
   box(row===4?ash:tint,-half,1+row*2,front,.94,1.96,1.17)
  }
  arc(tint,half,12,front,half*2,.86,1.09,PI-(8+layer)*.0748,PI)
  const stump=rand(2,7)
  box(tint,half,stump*.5,front,.93,stump,1.04,0,.07)
 }
 box(0x79757c,-11.5,16,9.84,3.71,32,5.76)
 box(0xbaa998,-11.5,31.77,9.84,4.19,.71,6.13)
 box(0x4b4243,11.8,5.11,9.84,3.58,10.23,5.76,0,-.095)
 for(const across of [-12.88,-10.12]){
  cyl(0xbaa58e,across,16,12.74,.39,32,1,16)
  for(const level of [1.8,6.4,26.8,30.6]){
   cyl(0x574941,across,level,12.74,.61,.52,1,12)
   cyl(brass,across,level+.32,12.74,.63,.18,1,12)
  }
 }
 pinnacle(-11.5,32,9.84,.92)
 cloth(-11.5,26,13.15,.96)
 for(let row=6;row<15;row++){
  const across=-(row+.5)*.91
  const up=34.5-row*1.1
  box(pick(rim),across,up,10,1.47,.84,2.31,0,.88)
  box(brass,across,up+.52,11.09,1.52,.17,.21,0,.88)
 }
 for(let step=0;step<6;step++){
  const width=16.35+sin(step*.64)*2
  box(0x978c81,-2.7,1.72-step*.28,9.1+step*1.69,width,.69,1.68)
 }
 local(-5.68,1.62,9.34,-.94,1,()=>{
  for(let panel=0;panel<6;panel++){
   const tall=[14.6,13.7,10.4,11.3,6.9,4.2][panel]
   const across=panel*.72
   box(pick(timber),across+tall*.049,tall/2,0,.69,tall,.53,0,-.098)
   spike(0x926142,across+tall*.098,tall+.52,0,.36,rand(1.3,3),.17,-.12)
  }
  for(const up of [2.1,6.6,10.3]){
   const width=up<3?4.47:3.15
   box(iron,width*.5+up*.098-.31,up,.32,width,.56,.27,0,-.12)
   for(let bolt=0;bolt<4;bolt++)box(brass,up*.098+bolt*.8,up-.1*bolt,.5,.22,.22,.11,0,.78)
  }
 })
 local(4.53,1.81,11.64,.25,1,()=>{
  for(let panel=0;panel<8;panel++){
   const length=rand(7.8,13.6)
   box(pick(timber),(panel-3.5)*.77,-length*.049,length*.5,.72,.52,length,0,rand(-.1,.1),.103)
  }
  for(const along of [1.3,5.3,8.65]){
   box(iron,0,.34-along*.1,along,6.26,.3,.63,0,.03,.1)
   for(let bolt=-3;bolt<=3;bolt++)box(brass,bolt*.83,.53-along*.1,along,.2,.13,.22)
  }
 })
 for(let beam=0;beam<13;beam++){
  const across=rand(-4,9)
  box(pick(burn),across,rand(19,25),rand(1,6),rand(4,12),.72,.94,rand(-.3,.3),rand(-1.39,1.39))
 }
 for(let index=0;index<62;index++){
  const side=index%5===0?-1:1
  const size=rand(.28,1.75)
  const along=rand(8.1,23.4)
  const pile=Math.max(0,18-along)*.49
  const across=side*rand(6.17,14.41)
  const base=along<19&&Math.abs(across)<12?Math.max(.52,2.04-(along-9)*.17):.46
  const lift=rand(.4,1.5+pile)
  const rise=side===1&&Math.abs(across-10)<3.2?Math.min(lift,pile*.63+size*.44):size*.28
  const spot=point(across,0,along)
  shadow(spot.x,spot.z,size*1.14,size*.83,.7)
  rubble(pick(index%4===0?burn:stone),across,base+rise-.19,along,size*1.5,size,size*1.2,rand(0,tau),rand(-1,1))
 }
 for(let plank=0;plank<11;plank++){
  const across=rand(-8,9),along=rand(16,27)
  const spot=point(across,0,along)
  shadow(spot.x,spot.z,.86,.51,.63)
  box(pick(timber),across,along<19?.86:.55,along,rand(.64,3.41),.27,.43,rand(0,tau),rand(-.16,.16))
 }
 for(let piece=0;piece<105;piece++){
  const across=(piece%2?-1:1)*(7.3+sin(piece*1.4)*4.7)
  const along=20.5+cos(piece*4.84)*5.41
  const spot=point(across,0,along)
  const size=.19+.21*(1+cos(piece*3.98))
  shadow(spot.x,spot.z,size,size*.71,.56)
  rubble(piece%3?0x726563:0x453736,across,along<19?.91:.49,along,size*1.72,size*.77,size,piece,.39)
 }
 box(0x908572,11.56,4.12,14.37,2.58,2.15,7.11,.35,.22,.56)
 box(0x261d1e,6.71,6.32,5.41,.91,16.4,1.12,0,-.63,.12)
 box(0x44261e,-4.1,5.65,1.7,.99,13.12,.96,0,.46,-.17)
 fire(-2.57,1.82,-1,1.94)
 fire(4.1,2.12,1.46,1.18)
 fire(8.4,4.57,12.21,1.4)
 fire(6.71,23.21,4.23,1.68)
 // Fire aura removed
}
function buttress(side,offset,tall,broken){
 local(0,0,offset,0,1,()=>{
  box(0x78737a,side*28,tall*.5,0,3.77,tall,4.67)
  for(const level of [1,tall-6,tall-.6])box(0xb4a598,side*28,level,0,4.42,.86,5.08)
  pinnacle(side*28,tall,0,1.04,broken)
  for(const lift of [0,12]){
   if(broken&&lift)continue
   const from=side>0?0:PI/2
   const end=side>0&&offset<0&&lift?.66:from+PI/2
   arc(iron,side*16,tall-7+lift,1.1,12,.55,.18,from,end)
   arc(brass,side*16,tall-7+lift,1.24,12,.17,.12,from,end)
   arc(0x78747b,side*16,tall-7+lift,0,12,2.11,2.16,from,end)
   arc(0xb3a495,side*16,tall-7+lift,0,13.14,.42,2.65,from,end)
  }
 })
}
export function citadel(){
 local(0,1.83,6*mapScale,0,.82,()=>{
  nave()
  porch()
  local(-45,0,-1,0,1,()=>wing(5,28,true))
  local(19,0,-1,0,1,()=>wing(5,28,false))
  for(const side of [-1,1]){
   buttress(side,7,side===1?28:36,side===1)
   buttress(side,-5,40,false)
   pinnacle(side*16,side<0?64:37,5.87,1.08,side===1)
   pinnacle(side*39,30,4.63,.83,side<0)
   for(let index=0;index<(side===1?2:9);index++){
    const across=side*(index+1)*1.8
    spike(brass,across,84.55-Math.abs(across)*1.26,7.45,.36,2.41)
   }
  }
  pinnacle(0,81,4,.65)
  for(let count=0;count<45;count++){
   const across=pick([-1,1])*rand(14,46)
   const size=rand(.46,2.31)
   rubble(pick(count%4?stone:burn),across,rand(.17,.53),rand(6,12),size,rand(.61,1.56),size*.77,rand(0,tau),rand(-1,1))
  }
  fire(24,2,11,1.74)
 })
}
