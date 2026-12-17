import * as T from 'three'
import {attach,PI,tau} from './geometry.js'
export function blastScars(outline){
 const canvas=document.createElement('canvas')
 canvas.width=1024
 canvas.height=2048
 const ctx=canvas.getContext('2d')
 ctx.setTransform(32,0,0,-32,512,2688)
 ctx.beginPath()
 for(const [x,y] of outline)ctx.lineTo(x,y)
 ctx.closePath()
 ctx.clip()
 for(const [x,y,r] of [[0,75,5],[-2,69,4],[-3,64,6],[-5,59,6],[-7,55,7],[4,39,6],[10,36,8],[1,27,9],[-5,22,5]]){
  for(let i=0;i<38;i++){
   const u=x+r*.37*Math.sin(i*7.5),v=y+r*.38*Math.cos(i*4.5)
   const radius=i===0?r:r*(.07+.29*Math.abs(Math.cos(6.1*i)))
   const grad=ctx.createRadialGradient(u,v,0,u,v,radius)
   grad.addColorStop(0,i===0?'#130e16e8':'#16111b77')
   grad.addColorStop(1,'#1e121a00')
   ctx.fillStyle=grad
   ctx.fillRect(u-radius,v-radius,2*radius,2*radius)
  }
 }
 for(const path of [
  'M-1 73 L-3.5 74 -3.8 73.3 -4.6 73.1 -5.3 72.2 M-3.5 74 L-3.7 75.6 -4.9 76.3',
  'M-3 63 L-6 63.7 -7.2 62.8 -9.2 63.1 -11 62.3 M-7.2 62.8 L-7.4 61 -9 60.2 -9.4 59 -10.6 58.9 -11.4 57.3',
  'M-7 56 L-10 57 -11.1 55 -12.8 54 -13 52 M-10 57 L-12 58.3',
  'M4 40 L2 38 2.4 36.6 .9 35.1 .7 32 -1 31 -2.4 28 -4 27 -5 23 M.7 32 L3 31.6 3.5 31 6 31 7 30',
  'M-4 26 L-5 27 -7 28.2 -7.2 30.3 -8.4 31 -9 32 M-7 28.2 L-9 28 -10 26.5',
  'M10 35 L11 33 10.6 31 12 30 11.3 28.4 12.5 26'
 ]){
  const crack=new Path2D(path)
  ctx.strokeStyle='#dcb18373'
  ctx.lineWidth=.17
  ctx.stroke(crack)
  ctx.save()
  ctx.translate(.035,.055)
  ctx.strokeStyle='#170f18ed'
  ctx.lineWidth=.135
  ctx.stroke(crack)
  ctx.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 const scars=new T.Mesh(new T.PlaneGeometry(32,64),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 scars.position.set(0,52,5.805)
 attach(scars)
}
function glazing(){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=1536
 const brush=sheet.getContext('2d')
 brush.translate(768,768)
 brush.scale(1.5,1.5)
 brush.fillStyle='#191927'
 brush.fillRect(-512,-512,1024,1024)
 const trim='#ffc875',lead='#26182a'
 function stroke(path,width){
  brush.lineJoin='round'
  brush.strokeStyle=lead
  brush.lineWidth=width+6
  brush.stroke(path)
  brush.strokeStyle=trim
  brush.lineWidth=width
  brush.stroke(path)
 }
 function bead(east,south,radius,fill,width=2){
  const path=new Path2D()
  path.arc(east,south,radius,0,tau)
  brush.fillStyle=fill
  brush.fill(path)
  stroke(path,width)
 }
 function color(...tones){
  const gradient=brush.createRadialGradient(0,0,0,0,0,512)
  tones.forEach((tone,index)=>gradient.addColorStop(index/(tones.length-1),tone))
  return gradient
 }
 bead(0,0,495,color('#db4331','#50273b','#1e2743','#78432e'),8)
 bead(0,0,457,'#2b293a',3)
 for(let step=0;step<72;step++){
  brush.rotate(tau/72)
  bead(0,-476,step%3?5:10,step%3?'#fff4bc':'#ec7533',1.5)
 }
 const petal=new Path2D('M0 -130 C-25 -206 -100 -256 -87 -345 Q-77 -401 0 -450 Q77 -401 87 -345 C100 -256 25 -206 0 -130Z')
 const bud=new Path2D('M0 -199 Q-70 -289 0 -377 Q70 -289 0 -199Z')
 const leaf=new Path2D('M0 -251 C-22 -296 -51 -364 0 -429 C51 -364 22 -296 0 -251Z')
 for(let step=0;step<12;step++){
  brush.save()
  brush.rotate(tau*(step+.5)/12)
  brush.fillStyle=color('#da3723','#82d2cf','#226a89','#0c334f')
  brush.fill(leaf)
  stroke(leaf,2.6)
  bead(0,-392,14,'#ffdb79')
  bead(0,-348,7,'#72dedf')
  brush.restore()
  brush.save()
  brush.rotate(tau*step/12)
  if(step!==2){
   brush.fillStyle=color('#ffbd48','#ff6724','#a82121','#ed7a30','#702342')
   brush.fill(petal)
   stroke(petal,6)
   brush.fillStyle=color('#ffffd0','#ffdf87','#ff8e1d','#e92714')
   brush.fill(bud)
   stroke(bud,2)
   for(const shift of [-1,1])bead(shift*46,-347,19,'#ffc657')
   bead(0,-393,27,'#fe8f2e')
   bead(0,-393,10,'#ffecb3',1)
   bead(0,-290,15,'#fff495')
  }else{
   const shard=new Path2D('M0 -130 L-33 -235 L7 -198 L29 -257 L41 -234 L0 -130 M-83 -356 L-45 -394 L-46 -348 L-71 -316 Z')
   brush.fillStyle='#e97a31'
   brush.fill(shard)
   stroke(shard,2)
  }
  brush.restore()
 }
 bead(0,0,151,'#61222a',8)
 for(let step=0;step<16;step++){
  brush.rotate(PI/8)
  const ray=new Path2D('M-17 -54 L0 -139 L17 -54Z')
  brush.fillStyle='#ffca51'
  brush.fill(ray)
  stroke(ray,1)
 }
 bead(0,0,66,'#ffe287',3)
 bead(0,0,43,'#fffbd2',2)
 brush.setTransform(1.5,0,0,1.5,768,768)
 const fractures=[
  'M-117 -74 L-239 -89 -276 -155 -396 -171 -493 -254 M-276 -155 L-274 -213 -338 -303',
  'M-156 127 L-257 171 -311 286 -426 299 M-257 171 L-340 134 -492 151',
  'M-15 174 L-84 305 -42 366 -90 513 M-84 305 L-177 342 -195 456'
 ]
 for(const line of fractures){
  const crack=new Path2D(line)
  brush.strokeStyle='#150f19'
  brush.lineWidth=9
  brush.stroke(crack)
  brush.strokeStyle='#ffefbf'
  brush.lineWidth=1.8
  brush.stroke(crack)
 }
 brush.globalCompositeOperation='destination-out'
 brush.fillStyle='#000'
 brush.fill(new Path2D('M-600 -600 H600 V600 H138 L120 459 66 421 110 361 38 392 3 258 -48 292 -56 212 -129 207 -112 134 -201 152 -165 72 -237 37 -146 -13 -211 -58 -194 -138 -235 -177 -164 -176 -207 -278 -144 -254 -239 -361 -207 -399 -316 -428 -267 -506 Z'))
 brush.fill(new Path2D('M-414 -202 L-325 -209 -292 -155 -361 -168Z M-399 244 L-323 171 -275 181 -325 287Z M-122 292 L-63 371 -123 413Z'))
 const glass=new T.CanvasTexture(sheet)
 glass.colorSpace=T.SRGBColorSpace
 glass.anisotropy=8
 return glass
}
export function roseGlass(){
 const disk=new T.Mesh(new T.CircleGeometry(1,96),new T.MeshBasicMaterial({map:glazing(),alphaTest:.48,side:T.DoubleSide}))
 disk.position.z=.138
 attach(disk)
}
