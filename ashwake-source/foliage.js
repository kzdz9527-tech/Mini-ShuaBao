import * as T from 'three'
import { PI, cos, sin, pick, put, rand, tau, tint, rawColliders } from './geometry.js'
import { shadow } from './terrain.js'


function canopyAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const g=canvas.getContext('2d')
  const gray=v=>`rgb(${v},${v},${v})`
  function tile(i,draw){
    g.save()
    g.translate((i%4)*512+256,Math.floor(i/4)*512+496)
    g.beginPath()
    g.rect(-250,-492,500,490)
    g.clip()
    draw()
    g.restore()
  }
  function twig(x,y,angle,len,fn){
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    g.scale(len,len)
    fn()
    g.restore()
  }
  function line(x,y,u,v,w,c){
    g.strokeStyle=c
    g.lineWidth=w
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(u,v)
    g.stroke()
  }
  function leaf(x,y,a,len,width,light,ivy=false){
    twig(x,y,a,len,()=>{
      const gradient=g.createLinearGradient(0,0,0,-1)
      gradient.addColorStop(0,gray(light*.48))
      gradient.addColorStop(.65,gray(light))
      gradient.addColorStop(1,gray(light*1.24))
      g.fillStyle=gradient
      g.beginPath()
      g.moveTo(0,0)
      for(const s of [1,-1]) {
        const path=ivy?[[.84,.06],[.73,-.24],[1.3,-.5],[.51,-.59],[0,-1]]:
          [[.69,-.2],[1,-.46],[.86,-.52],[.94,-.6],[.68,-.69],[.72,-.75],[.39,-.82],[0,-1]]
        for(const [u,v] of s===1?path:path.reverse()) g.lineTo(s*width*u,v)
      }
      g.closePath()
      g.fill()
      g.fillStyle='#16203239'
      g.beginPath()
      g.moveTo(0,0)
      g.lineTo(-width*.96,-.47)
      g.lineTo(0,-1)
      g.fill()
      line(0,0,0,-.97,.016,'#fffcbb91')
      for(let j=1;j<=6;j++) for(const side of [-1,1]){
        const u=j*.103
        line(0,-u,width*side*(1-u*.73),-u-.18,.008,'#fffcc553')
      }
    })
  }
  function needleSpray(){
    line(0,0,0,-.92,.031,'#908b70')
    for(let i=0;i<26;i++) for(const s of [-1,1]){
      const t=i/28, len=(.27-.12*t)*rand(.77,1.06)
      const c=rand(119,209)+t*46+s*13
      const x=s*len*(.92-t*.33), y=-t*.83-len
      g.fillStyle=gray(c)
      g.beginPath()
      g.moveTo(0,-t*.83+.023)
      g.lineTo(x*.8,y+.07)
      g.lineTo(x,y)
      g.lineTo(0,-t*.83-.042)
      g.fill()
      line(0,-t*.83,x,y,.006,gray(c*1.31))
    }
    leaf(0,-.81,0,.2,.18,239)
  }
  for(const i of [0,1]) tile(i,()=>{
    line(0,0,0,-430,10,'#69564a')
    for(let j=0;j<6;j++) for(const s of [-1,1]) {
      const t=j/6
      twig(0,-30-j*54+rand(-10,10),s*rand(.69,1.08)*(1-t*.39),rand(195,244)*(1-.39*t),needleSpray)
    }
    twig(0,-282,.035,188,needleSpray)
    for(let j=0;j<4;j++) twig(0,-rand(30,260),rand(-.34,.34),rand(120,198),needleSpray)
  })
  for(const i of [2,3]) tile(i,()=>{
    line(0,0,0,-356,11,'#68453c')
    for(let j=0;j<4;j++) for(const s of [-1,1]){
      const x=s*rand(68,122),y=-75-j*73
      line(0,y+65,x,y,6,'#734531')
      for(let k=0;k<4;k++) leaf(x,y,s*(k*.68-.12),rand(86,145),rand(.28,.46),rand(144,246))
    }
    for(let j=0;j<8;j++) leaf(rand(-45,45),-rand(55,326),rand(-.65,.65),rand(98,156),.37,rand(173,253))
    leaf(0,-324,0,147,.36,246)
  })
  tile(4,()=>{
    line(0,0,0,-443,7,'#cab973')
    for(let i=0;i<16;i++) for(const s of [-1,1])
      leaf(0,-24-i*25,s*(1.24-i*.045),175*(1.08-i*.042),.15,rand(160,234))
    leaf(0,-387,.04,92,.22,252)
  })
  tile(5,()=>{
    let x=0
    for(let j=0;j<9;j++){
      const u=sin(j*1.8)*28
      line(x,-j*48,u,-j*48-48,6,'#7c8d49')
      x=u
      for(const s of [-1,1]) leaf(x,-j*48-21,s*rand(.72,1.72),rand(93,155)*(1-j*.05),.54,rand(144,245),true)
    }
    leaf(0,-402,0,77,.48,222,true)
  })
  tile(6,()=>{
    for(let i=0;i<18;i++) {
      const a=rand(-1.21,1.21),x=rand(-43,43)
      leaf(x,-rand(8,104),a,rand(97,213),.28,rand(108,204))
    }
    for(let j=0;j<12;j++) leaf(rand(-70,70),-rand(145,291),rand(-.93,.93),rand(116,187),.31,rand(138,245))
  })
  tile(7,()=>{
    for(let j=0;j<25;j++){
      const x=rand(-111,111),h=rand(128,440),drift=x*.8+rand(-42,42)
      const gradient=g.createLinearGradient(0,0,0,-h)
      gradient.addColorStop(0,'#384440')
      gradient.addColorStop(1,gray(rand(171,255)))
      g.fillStyle=gradient
      g.beginPath()
      g.moveTo(x-13,0)
      g.quadraticCurveTo(x-21,-h*.65,x+drift,-h)
      g.quadraticCurveTo(x+12,-h*.54,x+10,0)
      g.fill()
    }
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

const leaves=new T.MeshLambertMaterial({
  vertexColors:true, map:canopyAtlas(), alphaTest:.33, side:T.DoubleSide
})
const sprays=[]
function sprayShape(id){
  const p=[],uv=[],color=[],indices=[]
  for(let j=0;j<4;j++) for(let i=0;i<3;i++) {
    const u=i/2,t=j/3
    const y=sin(t*PI)*.13-(i!==1?.086:0)*sin(.4+t*2.1)
    p.push(u-.5,y,t)
    uv.push((id%4+u)*.25,(1-Math.floor(id/4)+t)*.5)
    const c=(.44+.76*t)*(i===1?1.08:.92)
    color.push(c,c,c+.06)
    const k=j*3+i
    if(i<2 && j<3) indices.push(k,k+3,k+1,k+1,k+3,k+4)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
export function spray(id,c,x,y,z,len,width,a,slope,roll=0){
  const geo=sprays[id]??=sprayShape(id)
  put(geo,c,x,y,z,width,len,len,a,roll,-slope,false,leaves)
}

const bark=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
const limb=new T.CylinderGeometry(.48,1,1,7,1,false)
const tones=[]
for(let i=0;i<limb.attributes.position.count;i++){
  const v=.78+.24*sin(i%8*2.8)
  tones.push(v,v,v)
}
limb.setAttribute('color',new T.Float32BufferAttribute(tones,3))
function branch(x,y,z,a,run,rise,r) {
  put(limb,0x65443a,x+sin(a)*run/2,y+rise/2,z+cos(a)*run/2,r,Math.hypot(run,rise),r,
    a,0,Math.atan2(run,rise),false,bark)
}

const pine=[0x397c61,0x39796d,0x316f63,0x488459,0x488773]
const autumn=[0xca5030,0xb84232,0xd06837,0xcc642f,0xa73535]
const olive=[0x8da34e,0x719840,0x457956,0x65905a,0x729454]
export function tree(x,y,z,h,red=false) {
  rawColliders.push({ kind: 'circle', x, z, r: Math.max(0.5, h * 0.075) })
  const w=h*rand(.27,.36),a=rand(0,tau)
  const c=pick(red?autumn:pine)
  shadow(x,z,w*1.25,w*1.25,.93)
  branch(x,y-.18,z,a,.04*h,h*.79,h*(red?.071:.042))
  for(let j=0;j<5;j++) branch(x,y+h*.15,z,a+j*tau/5,w*.7,-h*.17,h*.043)
  if(red){
    for(let i=0;i<9;i++){
      const q=a+2.4*i, t=i/9
      const reach=w*(1.06-t*.83),rise=h*(.23+t*.08)
      const base=y+h*(.23+.35*t)
      branch(x,base,z,q,reach,rise,h*(.045-.02*t))
      const u=x+sin(q)*reach,v=z+cos(q)*reach
      for(let k=0;k<6;k++){
        const len=w*rand(.64,1.05)
        spray(pick([2,3]),tint(c,rand(.71,1.38)+t*.46),u,base+rise-.12,v,
          len,len*1.1,q+k*2.4,rand(-.41,.64),rand(-.21,.21))
      }
    }
  } else {
    for(let i=0;i<6;i++){
      const t=i/6, count=8-Math.floor(i*.62)
      const u=x+sin(a)*h*.04*t,v=z+cos(a)*h*.04*t
      for(let j=0;j<count;j++){
        const q=a+i*2.4+(j+rand(-.16,.16))*tau/count
        const len=w*rand(.87,1.24)*(1-.59*t)
        const base=y+h*(.27+t*.64+rand(-.032,.032))
        if(i<3 && j%2===0) branch(u,base,v,q,len*.74,len*(t*.62-.26),h*.016)
        spray(pick([0,1]),tint(c,rand(.56,1.03)+t*.97),u,base,v,len,len*rand(.84,1.09),
          q,rand(-.47,-.16)+t*.75,rand(-.28,.28))
      }
    }
    for(let k=0;k<5;k++) spray(k%2,tint(c,1.83),x+sin(a)*h*.03,y+h*.73,z+cos(a)*h*.03,w*.77,w*.75,a+k*1.26,1.04)
  }
}
export function shrub(x,y,z,r,fern=false){
  shadow(x,z,r,r,.74)
  const color=pick(fern?pine:olive)
  for(let i=0;i<8;i++){
    const len=r*rand(.82,1.4)
    spray(fern?4:6,tint(color,rand(.79,1.65)),x,y-.04,z,len,len*rand(.72,1.04),i*2.4,rand(.18,1.16),rand(-.22,.22))
  }
}
export function reed(x,y,z,h,c) {
  const a=rand(0,tau)
  for(let j=0;j<4;j++) spray(7,tint(c,rand(.87,1.54)),x,y-.07,z,h*1.25,h,a+j*1.57,rand(.69,1.44))
}
