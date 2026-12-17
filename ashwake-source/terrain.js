import * as T from 'three'
import {mapScale,roadScale,mapWidth,mapDepth,halfWidth,halfDepth} from './world.js'
import {detail} from './surfaces.js'
import {scene,box,rand,pick,clamp,tau,sin,cos,PI,hypot} from './geometry.js'
export const nodes={
 landing:[-128,44,8],drift:[-111,31,10],steps:[-119,10,7],oldWell:[-94,4,12],camp:[-76,27,14],
 vault1:[-135,-12,6],fork:[-113,-24,9],watch:[-129,-55,12],glen:[-103,-68,8],ridge:[-78,-49,15],
 quarry:[-83,-19,8],hollow:[-58,-66,8],vault2:[-72,-79,5],scar:[-49,-33,11],arch:[-58,-5,8],
 wharf:[-73,53,7],cross:[-43,28,9],vault3:[-33,51,6],ash:[-27,-18,9],slope:[-23,30,7],
 shrine:[-23,-64,13],vault4:[-30,-37,6],lookout:[6,-77,7],hall:[5,-47,11],
 plaza:[0,28,14],market:[5,49,10],yard:[29,24,8],vault5:[39,51,6],
 ditch:[40,-22,8],camp2:[48,3,10],fork2:[62,-32,9],bluff:[72,39,12],tower:[83,13,7],
 tomb:[36,-64,10],vault6:[61,-76,6],burn:[77,-56,12],cut:[86,-26,8],stairs:[107,-8,11],
 pits:[110,26,13],vault7:[132,44,7],cave:[134,3,7],vault8:[133,-21,6],keep:[115,-56,18]
}
for(const [name,[east,south,radius]] of Object.entries(nodes))nodes[name]=[east*mapScale,south*mapScale,radius]
export const fields=Object.values(nodes).map(([east,south,radius])=>[east,south,Math.max(radius*(radius>=16?1.38:1.22),10.5)])
export const vaults=Object.entries(nodes).filter(([name])=>name.startsWith('vault')).map(([,coords])=>coords)
const routes=[]
function link(width,...points){
 routes.push({width:width*roadScale,path:points.map(item=>typeof item==='string'?nodes[item]:[item[0]*mapScale,item[1]*mapScale])})
}
link(7,'landing',[-117,45],'drift')
link(6,'drift',[-124,25],'steps',[-108,12],'oldWell')
link(9,'drift',[-98,22],'camp')
link(5,'camp',[-77,9],'oldWell',[-96,-11],'fork')
link(6,'steps',[-117,-5],'fork')
link(4.4,'steps',[-134,6],'vault1')
link(6,'fork',[-130,-35],'watch')
link(8,'watch',[-116,-70],'glen',[-94,-52],'ridge')
link(5,'fork',[-107,-42],[-94,-52])
link(6,'fork',[-99,-29],'quarry')
link(7,'quarry',[-75,-35],'ridge')
link(5,'quarry',[-76,-4],'oldWell')
link(8,'ridge',[-69,-55],'hollow',[-43,-59],'shrine')
link(4.6,'hollow',[-61,-78],'vault2')
link(7,'ridge',[-60,-41],'scar',[-52,-16],'arch')
link(4.5,'arch',[-68,-13],'quarry')
link(9,'camp',[-59,16],'arch')
link(5,'drift',[-98,47],'wharf')
link(6,'wharf',[-63,43],'camp')
link(6,'wharf',[-47,48],'cross')
link(4.5,[-47,48],'vault3')
link(8,'camp',[-58,32],'cross',[-48,7],[-43,-10],'ash')
link(5,'arch',[-43,-10],'ash')
link(4.6,'scar',[-40,-24],[-43,-10])
link(5,'scar',[-36,-45],'vault4')
link(6,'cross',[-27,36],'slope',[-13,44],'market')
link(7,'arch',[-48,7],[-37,18],'slope')
link(11,'slope',[-13,25],'plaza')
link(5.6,'ash',[-17,-18],[-25,-27],[-13,-44],'shrine')
link(8,'shrine',[-3,-61],'hall')
link(5,'shrine',[-14,-78],'lookout',[20,-70],'tomb')
link(7,'hall',[2,-31],[1,-17],'ash')
link(6,'hall',[22,-46],'tomb')
link(6,'hall',[20,-35],'ditch')
link(9,[1,-17],[25,-14],'ditch')
link(7,'plaza',[15,29],'yard',[20,38],'market')
link(8,'plaza',[-1,39],'market')
link(9,'plaza',[0,13])
link(4.8,'market',[22,55],'vault5')
link(5,'yard',[39,26],[53,38],'bluff')
link(7,'yard',[44,16],'camp2')
link(6,'camp2',[37,-6],'ditch')
link(7.6,'ditch',[49,-35],'fork2')
link(5,[49,-35],[39,-44],'tomb')
link(5.4,'tomb',[45,-76],'vault6')
link(7,'tomb',[58,-56],'burn')
link(5,'burn',[62,-45],'fork2')
link(6,'fork2',[61,-13],'camp2')
link(8,'camp2',[67,3],'tower')
link(5,'bluff',[63,21],[67,3])
link(6,'bluff',[95,42],'pits')
link(5,'pits',[118,48],'vault7')
link(8,'pits',[96,20],'tower',[86,-4],'cut')
link(6,'pits',[114,9],'stairs')
link(5,'pits',[133,21],'cave',[125,-7],'stairs')
link(4.5,'cave',[138,-10],'vault8')
link(9,'stairs',[96,-23],'cut')
link(7,'fork2',[75,-18],'cut')
link(5,'cut',[81,-41],'burn')
link(9,'cut',[103,-31],'keep')
export const paved=routes.filter(route=>route.width>=7.5*roadScale).map(route=>route.path)
export const curve=path=>new T.CatmullRomCurve3(path.map(([east,south])=>new T.Vector3(east,0,south)))
export const shore=east=>74*mapScale+4.1*sin(.068*east/mapScale)+3.2*cos(.116*east/mapScale)+1.4*sin(.28*east)+.56*cos(east*.81)
export const noise=(east,south)=>sin(east*.36+sin(south*.39))*cos(south*.42)+.43*sin(1.5*east+south)+.25*cos(south*2.7-east)
export function height(east,south){
 const coast=shore(east)-south
 const high=clamp((-south/mapScale-30)/52,0,1)
 return clamp(coast*.39,-2.4,2.1)+high*high*3.5+clamp(coast/8,0,1)*(.26*sin(east*.141)*cos(south*.184)+.11*noise(east*.53,south*.55))
}
const paint=document.createElement('canvas')
const ground=paint.getContext('2d',{willReadFrequently:true})
const unit=12
paint.width=Math.ceil(mapWidth*unit)
paint.height=Math.ceil(mapDepth*unit)
const texelX=paint.width/mapWidth,texelZ=paint.height/mapDepth
ground.setTransform(texelX,0,0,texelZ,paint.width/2,paint.height/2)
ground.lineJoin=ground.lineCap='round'
export function dot(east,south,wide,deep,color,angle=0){
 ground.fillStyle=color
 ground.beginPath()
 ground.ellipse(east,south,wide,deep,angle,0,tau)
 ground.fill()
}
export function shadow(east,south,wide,deep=wide,opacity=1){
 ground.save()
 ground.translate(east,south)
 ground.scale(wide,deep)
 const grad=ground.createRadialGradient(0,0,.12,0,0,1.56)
 grad.addColorStop(0,'rgba(9,18,29,'+.83*opacity+')')
 grad.addColorStop(.6,'rgba(11,25,35,'+.4*opacity+')')
 grad.addColorStop(1,'rgba(6,21,33,0)')
 ground.fillStyle=grad
 ground.fillRect(-1.6,-1.6,3.2,3.2)
 ground.restore()
}
let mask
function maskAt(east,south){
 const x=Math.floor((east+halfWidth)*texelX),z=Math.floor((south+halfDepth)*texelZ)
 return x<0||x>=paint.width||z<0||z>=paint.height||mask[(z*paint.width+x)*4+3]>48
}
export function clear(east,south,margin=0){
 const x=east/mapScale,z=south/mapScale
 if(Math.abs(east)<44&&south>6*mapScale-14&&south<6*mapScale+12||Math.abs(east)<20&&south>6*mapScale+9&&south<6*mapScale+32)return true
 if(x>89&&x<139&&z<-66&&z>-88||x>125&&x<142&&z<-41&&z>-72)return true
 if(x>-44&&x<-8&&z<-72&&z>-88||x<-131&&x>-145&&z<-45&&z>-69)return true
 if(maskAt(east,south))return true
 if(margin)for(let side=0;side<8;side++)if(maskAt(east+cos(side*PI/4)*margin,south+sin(side*PI/4)*margin))return true
 return false
}
const lines=routes.map(({path,width})=>({points:curve(path).getPoints(16*path.length),width:width*.94}))
export function roadClearance(east,south){
 let distance=Infinity
 for(const {points,width} of lines)for(let index=1;index<points.length;index++){
  const a=points[index-1],b=points[index]
  const dx=b.x-a.x,dz=b.z-a.z
  const t=clamp(((east-a.x)*dx+(south-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  distance=Math.min(distance,hypot(east-a.x-t*dx,south-a.z-t*dz)-width/2)
 }
 return distance
}
export function roadside(east,south,radius){
 const available=(x,z)=>Math.min(roadClearance(x,z),...fields.map(([cx,cz,r])=>hypot(x-cx,z-cz)-r))
 if(available(east,south)>=radius)return [east,south]
 let best=[east,south],score=-Infinity
 for(let ring=1;ring<=10;ring++)for(let spoke=0;spoke<16;spoke++){
  const angle=spoke*tau/16,reach=ring*3.4
  const x=east+cos(angle)*reach,z=south+sin(angle)*reach
  if(Math.abs(x)>halfWidth-radius-4||z<-halfDepth+radius+7||z>shore(x)-radius-7)continue
  const gap=available(x,z)
  if(gap>=radius)return [x,z]
  if(gap>score){best=[x,z];score=gap}
 }
 return best
}
const terraces=[]
for(const [east,south,radius] of fields){
 for(let side=0;side<11;side++){
  const angle=tau*side/11,reach=rand(.36,.65)*radius
  terraces.push([east+sin(angle)*reach,south+cos(angle)*reach,radius*rand(.16,.29)])
 }
}
export function verge(visit){
 for(const {points,width} of lines)for(let index=1;index<points.length;index++){
  const point=points[index],last=points[index-1]
  const angle=Math.atan2(point.z-last.z,point.x-last.x)
  const shift=pick([-1,1])*(width*.5+rand(.16,1.31))
  const east=point.x+sin(angle)*shift,south=point.z-cos(angle)*shift
  if(fields.some(([center,along,radius])=>hypot(east-center,south-along)<radius*.84))continue
  if(rand()<.58)visit(east,south,angle)
 }
}
function trace(points,width,color){
 ground.beginPath()
 for(const point of points)ground.lineTo(point.x,point.z)
 ground.strokeStyle=color
 ground.lineWidth=width
 ground.stroke()
}
function paintLand(){
 for(const {points,width} of lines)trace(points,width+2.8,'white')
 for(const [east,south,radius] of fields)dot(east,south,radius+1.9,radius+1.9,'white')
 for(const [east,south,radius] of terraces)dot(east,south,radius+1.35,radius+1.35,"white")
 mask=ground.getImageData(0,0,paint.width,paint.height).data
 const palette=ground.createLinearGradient(0,-halfDepth,0,74*mapScale)
 for(const [offset,color] of [[0,'#2f5952'],[.32,'#40874b'],[.54,'#537c41'],[.84,'#819045'],[1,'#ccac70']])palette.addColorStop(offset,color)
 ground.fillStyle=palette
 ground.fillRect(-halfWidth,-halfDepth,mapWidth,mapDepth)
 for(let band=0;band<26;band++){
  const factor=1.18-band*.034
  for(const {points,width} of lines)trace(points,width*factor,width>=7*roadScale?'#d6bc9121':'#caba8614')
  for(const [east,south,radius] of fields)dot(east,south,radius*factor,radius*factor,south<-27?'#a2af7e15':'#c6af8617')
  for(const [east,south,radius] of terraces)dot(east,south,radius*factor,radius*factor,'#beb47d08')
 }
 const beach=Array.from({length:Math.ceil(mapWidth*4)},(_,index)=>{
  const east=index*.25-halfWidth
  return {x:east,z:shore(east)}
 })
 for(let step=0;step<20;step++)trace(beach,15-.51*step,'#f4d79922')
 for(const {points,width} of lines){
  for(const side of [-1,1]){
   const tracks=points.map((point,index)=>{
    const next=points[Math.min(index+1,points.length-1)],previous=points[Math.max(index-1,0)]
    const angle=Math.atan2(next.z-previous.z,next.x-previous.x)
    const shift=side*width*.192+.26*sin(index*.39)
    return {x:point.x+shift*sin(angle),z:point.z-shift*cos(angle)}
   })
   ground.setLineDash([rand(3,9),rand(2,6),rand(1,4),rand(3,7)])
   trace(tracks,.29,'#70482519')
   trace(tracks,.102,'#79563725')
   ground.setLineDash([])
   for(let index=1;index<points.length;index++){
    const point=points[index],last=points[index-1]
    const angle=Math.atan2(point.z-last.z,point.x-last.x)
    if(rand()<.37)continue
    for(let stone=0;stone<9;stone++){
     const shift=side*width*rand(.33,.67)
     const east=point.x+sin(angle)*shift+rand(-.56,.56),south=point.z-cos(angle)*shift+rand(-.5,.5)
     const size=rand(.045,.212)
     dot(east,south+.073,size*1.33,size*.83,'#392f2345',angle)
     dot(east,south,size,size*.61,pick(['#b8a378ad','#dfc394ab','#c7bda486','#7b754282']),angle)
    }
   }
  }
 }
 const wash=document.createElement('canvas')
 ground.save()
 ground.resetTransform()
 ground.imageSmoothingQuality='high'
 for(const size of [19,48,127,360,980]){
  wash.width=size
  wash.height=Math.round(size*.64)
  const brush=wash.getContext('2d')
  const swatch=brush.createImageData(wash.width,wash.height)
  for(let index=0;index<swatch.data.length;index+=4){
   const tone=rand(-1,1)
   swatch.data.set(tone>0?[252,228,146,tone*49]:[23,52,55,-tone*48],index)
  }
  brush.putImageData(swatch,0,0)
  ground.globalAlpha=Math.pow(19/size,.49)
  ground.drawImage(wash,0,0,paint.width,paint.height)
 }
 ground.restore()
}
export function courtyard(east,south,wide,deep,angle){
 ground.save()
 ground.translate(east,south)
 ground.rotate(-angle)
 ground.scale(wide*2.32,deep*1.79)
 const wash=ground.createRadialGradient(0,0,.29,0,0,1.19)
 wash.addColorStop(0,'#b5a38bf0')
 wash.addColorStop(.64,'#ac987faa')
 wash.addColorStop(1,'#94847200')
 ground.fillStyle=wash
 ground.fillRect(-1.2,-1.2,2.4,2.4)
 ground.restore()
}
export function terrain(){
 paintLand()
 const geo=new T.PlaneGeometry(mapWidth,mapDepth,Math.ceil(mapWidth*1.5),Math.ceil(mapDepth*1.5)).rotateX(-PI/2)
 const position=geo.attributes.position,colors=[]
 for(let index=0;index<position.count;index++){
  const east=position.getX(index),south=position.getZ(index)
  position.setY(index,height(east,south))
  const shade=.98+.024*noise(east*.51,south*.51)
  colors.push(shade,shade,shade)
 }
 geo.computeVertexNormals()
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const map=new T.CanvasTexture(paint)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const land=new T.Mesh(geo,detail(new T.MeshLambertMaterial({map,vertexColors:true}),true))
 land.receiveShadow=true
 scene.add(land)
 box(0x233244,0,-4.1,0,mapWidth-.1,3,mapDepth-.1)
 box(0x125462,0,-1.34,halfDepth-.01,mapWidth,2.65,.1)
}
export function roadLayer(){
 const group=new T.Group()
 const sheet=document.createElement('canvas')
 sheet.width=Math.ceil(mapWidth*6)
 sheet.height=Math.ceil(mapDepth*6)
 const context=sheet.getContext('2d')
 context.setTransform(sheet.width/mapWidth,0,0,sheet.height/mapDepth,sheet.width/2,sheet.height/2)
 context.lineCap=context.lineJoin='round'
 for(const [expand,color] of [[.85,'#94ffea'],[0,'#116c76']]){
  context.fillStyle=context.strokeStyle=color
  for(const {points,width} of lines){
   context.beginPath()
   for(const point of points)context.lineTo(point.x,point.z)
   context.lineWidth=width+expand*2
   context.stroke()
  }
  for(const [east,south,radius] of [...fields,...terraces]){
   context.beginPath()
   context.arc(east,south,radius+expand,0,tau)
   context.fill()
  }
 }
 const texture=new T.CanvasTexture(sheet)
 texture.colorSpace=T.SRGBColorSpace
 const plane=new T.PlaneGeometry(mapWidth,mapDepth,Math.ceil(mapWidth/2),Math.ceil(mapDepth/2)).rotateX(-PI/2)
 const position=plane.attributes.position
 for(let index=0;index<position.count;index++)position.setY(index,height(position.getX(index),position.getZ(index))+.74)
 const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map:texture,depthTest:false,depthWrite:false,transparent:true,opacity:.8}))
 mesh.renderOrder=20
 group.add(mesh)
 group.visible=false
 scene.add(group)
 return group
}
