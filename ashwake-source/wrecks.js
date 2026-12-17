import * as T from 'three'
import {mapScale} from './world.js'
import {attach,box,local,rand,pick,sin,cos,tau,cyl,PI,ball} from './geometry.js'
import {shore,height} from './terrain.js'
import {fire} from './effects.js'
const wood=[0x774331,0x78492f,0x91563a,0x542f2a,0x673d2c],brass=0xb7803d
function rig(east,up,south,other,top,far){
 const across=other-east,rise=top-up,along=far-south
 box(0x302128,(east+other)/2,(up+top)/2,(south+far)/2,.085,.085,Math.hypot(across,rise,along),Math.atan2(across,along),0,-Math.atan2(rise,Math.hypot(across,along)))
}
function sail(beam,tilt){
 const pattern=document.createElement('canvas')
 pattern.width=768
 pattern.height=512
 const brush=pattern.getContext('2d')
 const shade=brush.createLinearGradient(0,0,0,512)
 for(const [offset,color] of [[0,'#927155'],[.24,'#e0c493'],[.65,'#c9a87c'],[1,'#5b3724']])shade.addColorStop(offset,color)
 brush.fillStyle=shade
 brush.beginPath()
 brush.moveTo(0,0)
 brush.lineTo(768,0)
 for(let column=96;column>=0;column--){
  const wave=49*cos(column*.23)+20*sin(column*.56)
  const cut=column%19===0?rand(72,215):0
  brush.lineTo(column*8,405+wave-cut+rand(-28,27))
 }
 brush.closePath()
 brush.fill()
 brush.clip()
 brush.fillStyle='#882827'
 brush.fillRect(273,0,222,512)
 brush.strokeStyle='#e1ab58'
 brush.lineWidth=10
 brush.strokeRect(28,24,712,492)
 brush.strokeRect(289,-28,190,558)
 brush.save()
 brush.translate(384,177)
 brush.rotate(PI*.25)
 brush.strokeRect(-50,-50,100,100)
 brush.restore()
 for(let column=0;column<768;column+=3){
  brush.fillStyle=column%66?'#3323200b':'#34201937'
  brush.fillRect(column,0,1.8,512)
 }
 brush.globalCompositeOperation='destination-out'
 brush.fillStyle='#000'
 for(let hole=0;hole<19;hole++){
  brush.beginPath()
  brush.ellipse(rand(30,740),rand(144,441),rand(2,14),rand(7,32),rand(-1,1),0,tau)
  brush.fill()
 }
 const map=new T.CanvasTexture(pattern)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 const geometry=new T.PlaneGeometry(8.52,5.44,44,22)
 const position=geometry.attributes.position
 for(let index=0;index<position.count;index++){
  const side=position.getX(index),drop=2.72-position.getY(index)
  const billow=Math.sin(drop*.49)*(1.61-.034*side*side+.11*sin(5*side))
  position.setXYZ(index,-beam*tilt+billow+.09*drop,beam-drop-side*.09,side)
 }
 geometry.computeVertexNormals()
 const cloth=new T.Mesh(geometry,new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.48}))
 cloth.castShadow=cloth.receiveShadow=true
 attach(cloth)
}
function ship(east,south,angle,scale,broken){
 east*=mapScale
 south*=mapScale
 local(east,0,south,angle,scale,()=>{
  for(let index=-14;index<=14;index++){
   const along=index*.82
   const radius=3.55*(1-.86*(index/15)**2)
   const lift=.47+1.68*(index/15)**2
   if(broken&&index>2&&index<6)continue
   box(pick(wood),along,lift-.33,0,.86,1.16,radius*2)
   const charred=Math.abs(along+4)<2.4||Math.abs(along-5)<2.2
   box(charred?pick([0x331f23,0x462c28,0x53332b]):pick(wood),along,lift+.31,0,.8,.15,radius*1.97)
   if(charred)for(let plank=0;plank<3;plank++)box(0x281c20,along,lift+.56,rand(-2,2),.22,.24,rand(1,3),rand(-1,1),0,rand(-.42,.42))
   for(const side of [-1,1]){
    if(index<1&&index>-6&&side===1&&rand()<.64)continue
    for(let row=0;row<4;row++)box(row===3?brass:pick(wood),along,lift-.54+row*.47,side*(radius+.12*row),.91,.43,.28,.044*index*side,0,side*.19)
    if(index%2===0)box(0x38282a,along,lift+.17,side*(radius+.42),.24,2.1,.25,0,0,side*.24)
    if(index%3===0)ball(0xd0a155,along,lift+.39,side*(radius+.55),.28,.29,.09)
   }
  }
  box(0x52342b,12,3.15,0,6.4,.39,.41,0,.44)
  for(const along of [-6,1,7]){
   const tall=along===1&&!broken?14:along===-6?9:4
   local(along,1.05,0,.36,1,()=>{
    const tilt=along===7?-.82:.135
    box(0x362324,-tall*tilt*.5,tall*.5,0,.32,tall,.33,0,tilt)
    if(tall<5)return
    const beam=tall*.81
    box(0x73412b,-beam*tilt,beam,0,.23,.24,9,0,.07,.1)
    sail(beam,tilt)
    for(const side of [-1,1])rig(-beam*tilt,beam,side*4.3,0,0,side*2)
    rig(-beam*tilt,beam,0,5,0,0)
    for(const side of [-1,1]){
     rig(-beam*tilt,beam,side*4.24,-tall*tilt,tall,0)
     for(let strand=0;strand<3;strand++)rig(-beam*tilt,beam,side*.27,strand*.77-1,0,side*2.91)
    }
    cyl(brass,-beam*tilt,beam+.52,0,.53,.59,1.4)
   })
  }
  for(const [across,along] of [[-1.4,1.8],[-1,-1.97],[-7.16,1.59]]){
   cyl(0x794636,across,1.69,along,.67,1.42,1,14)
   for(const level of [1.2,2.16])cyl(0x3c3235,across,level,along,.71,.13,1,16)
  }
  for(let index=0;index<16;index++)box(pick(wood),rand(-14,14),.08,pick([-1,1])*rand(4,7),rand(.64,3.2),.18,.29,rand(0,tau))
 })
}
export function wrecks(){
 ship(-114,83,.21,1.12,false)
 ship(-33,84,-.36,1.25,true)
 ship(42,84,.19,1.38,false)
 ship(116,82,.64,.91,true)
 for(const anchor of [-73,67]){
  const east=anchor*mapScale
  const from=shore(east)-10
  for(let step=0;step<29;step++){
   if(step>18&&rand()<.4)continue
   const south=from+step*.95
   box(pick(wood),east,2.34,south,rand(16.2,18.9),.32,.87,rand(-.06,.06),0,step>18?rand(-.3,.3):0)
   if(step%4===0)for(const side of [-1,1]){
    cyl(0x503329,east+side*8.15,.71,south,.34,5.4)
    cyl(brass,east+side*8.15,3,south,.38,.31)
   }
  }
 }
}
