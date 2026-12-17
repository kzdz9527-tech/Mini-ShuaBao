import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {detail} from './surfaces.js'

export const { sin, cos, PI, hypot, abs, min, max } = Math
export const tau = PI * 2
let seed = 8447
export function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + (b - a) * (seed / 4294967296)
}
export const pick = list => list[Math.floor(rand(0, list.length))]
export const tint = (c, k) => new T.Color(c).multiplyScalar(k)
export const clamp = (n, a, b) => min(b, max(a, n))
export const scene = new T.Scene()
export const lit = detail(new T.MeshLambertMaterial({vertexColors:true}))
const luminous = new T.MeshBasicMaterial({vertexColors:true})
const shapes = {}
let batches = new Map()
export const rawColliders = []
const scratch = new T.Object3D()
let frame = new T.Matrix4()
let parentGroup = scene

export function local(x,y,z,angle,scale,build) {
  const parent = frame
  frame = parent.clone().multiply(new T.Matrix4().makeRotationY(angle)
    .scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z))
  build()
  frame = parent
}
export function point(x,y,z) {
  return new T.Vector3(x,y,z).applyMatrix4(frame)
}

export function joint(x,y,z,build) {
  const parent=parentGroup, previous=frame, pool=batches
  const group=new T.Group()
  group.position.copy(point(x,y,z))
  group.quaternion.setFromRotationMatrix(frame)
  parent.add(group)
  parentGroup=group
  batches=new Map()
  frame=new T.Matrix4()
  build()
  finish()
  batches=pool
  parentGroup=parent
  frame=previous
  return group
}
export function attach(obj){
  obj.applyMatrix4(frame)
  parentGroup.add(obj)
}
function meshData(data) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(data,3))
  geometry.computeVertexNormals()
  return geometry
}

function shade(geometry, bottom=1, top=1, faceted=false) {
  geometry.computeBoundingBox()
  const pos = geometry.attributes.position
  const {min:lo,max:hi} = geometry.boundingBox
  const cols = []
  for(let i=0; i<pos.count; i++){
    const v = (pos.getY(i)-lo.y)/(hi.y-lo.y || 1)
    const facet = faceted ? .81+.19*geometry.attributes.normal.getX(i) : 1
    const c = (bottom + (top-bottom)*v)*facet
    cols.push(c,c,c+(1-v)*(1-bottom)*.12)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  return geometry
}
function getShape(id,make,low,high) {
  return shapes[id] ??= shade(make(),low,high,id==='gem')
}
export function put(geo,c,x,y,z,w,h,d,ry=0,rz=0,rx=0,glow=false,material=null) {
  if(!geo.attributes.color)shade(geo)
  scratch.position.set(x,y,z)
  scratch.scale.set(w,h,d)
  scratch.rotation.set(rx,ry,rz,'YXZ')
  scratch.updateMatrix()
  scratch.matrix.premultiply(frame)

  const m=scratch.matrix.elements
  const cell=geo ? `${Math.floor(m[12]/54)}:${Math.floor(m[14]/54)}` : ''
  const key = `${geo.id*2 + Number(glow)}:${cell}`
  if(!batches.has(key)) batches.set(key,{geo, glow, material, mats:[], cols:[]})
  const {mats,cols} = batches.get(key)
  scratch.matrix.toArray(mats,mats.length)
  new T.Color(c).toArray(cols,cols.length)

  if (!glow && !material && geo) {
    if (!geo.boundingBox) geo.computeBoundingBox()
    const bb = geo.boundingBox
    const gx = (bb.max.x - bb.min.x) * 0.5
    const gy = (bb.max.y - bb.min.y) * 0.5
    const gz = (bb.max.z - bb.min.z) * 0.5
    const hx = abs(m[0]) * gx + abs(m[4]) * gy + abs(m[8]) * gz
    const hy = abs(m[1]) * gx + abs(m[5]) * gy + abs(m[9]) * gz
    const hz = abs(m[2]) * gx + abs(m[6]) * gy + abs(m[10]) * gz
    const cy = m[13] + (bb.min.y + bb.max.y) * 0.5 * h
    if (hy >= 0.42 && hx >= 0.35 && hz >= 0.35 && hx < 14 && hz < 14) {
      rawColliders.push({ kind: 'box', x: m[12], yMin: cy - hy, yMax: cy + hy, z: m[14], hx, hz })
    }
  }
}
export function finish() {
  for(const {geo,glow,material,mats,cols} of batches.values()) {
    const obj = new T.InstancedMesh(geo,material ?? (glow?luminous:lit),cols.length/3)
    obj.instanceMatrix.array.set(mats)
    obj.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cols),3)
    obj.castShadow = obj.receiveShadow = !glow
    parentGroup.add(obj)
  }
  batches.clear()
}
export function box(c,x,y,z,w,h,d,ry,rz,rx,glow) {
  const edge=min(w,h,d)
  const bevel=!glow&&edge>.25&&max(w,h,d)<edge*12
  const geometry=bevel?getShape('bevel',()=>new RoundedBoxGeometry(1,1,1,1,.054),.91,1.04):getShape('box',()=>new T.BoxGeometry(),.93)
  put(geometry,c,x,y,z,w,h,d,ry,rz,rx,glow)
}
export function panel(color,outline,depth,front,bevel=.065){
  const shape=new T.Shape(outline.map(([across,up])=>new T.Vector2(across,up)))
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel})
  geometry.translate(0,0,front-depth)
  put(shade(geometry,.71,1.07),color,0,0,0,1,1,1)
}
export function arc(color,east,up,south,radius,thickness,depth,start,end){
  const shape=new T.Shape()
  shape.absarc(0,0,radius+thickness/2,start,end,false)
  shape.absarc(0,0,radius-thickness/2,end,start,true)
  const key=['arc',radius,thickness,depth,start,end].join(':')
  const bevel=min(.095,thickness*.17,depth*.17)
  const geometry=getShape(key,()=>new T.ExtrudeGeometry(shape,{depth,curveSegments:36,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel}).translate(0,0,-depth*.5),.84,1.04)
  put(geometry,color,east,up,south,1,1,1)
}
export function rubble(color,east,up,south,wide,high,deep,yaw,tilt=0){
  const geometry=getShape('rubble',()=>{
    const chunk=new T.IcosahedronGeometry(.55,1)
    const pos=chunk.attributes.position
    for(let vertex=0;vertex<pos.count;vertex++){
      const across=pos.getX(vertex),level=pos.getY(vertex),along=pos.getZ(vertex)
      const scale=1+.13*sin(across*7+along*6+level*4)
      pos.setXYZ(vertex,across*scale+level*.22,level*scale,along*scale)
    }
    return chunk
  },.46,1.13)
  put(geometry,color,east,up,south,wide,high,deep,yaw,tilt)
}
export function cyl(c,x,y,z,r,h,ratio=1,n=8,ry=0,glow=false) {
  put(getShape(`c${ratio}:${n}`,()=>new T.CylinderGeometry(ratio,1,1,n),.7),
    c,x,y,z,r,h,r,ry,0,0,glow)
}
export function ball(c,x,y,z,w,h,d,ry=0,rz=0,rx=0,glow=false) {
  put(getShape('ball',()=>new T.DodecahedronGeometry(1),.42,1.12),c,x,y,z,w,h,d,ry,rz,rx,glow)
}
export function spike(c,x,y,z,r,h,ry=0,rz=0,rx=0,glow=false) {
  put(getShape('spike',()=>new T.ConeGeometry(1,1,5),.6,1.22),c,x,y,z,r,h,r,ry,rz,rx,glow)
}
export function ring(c,x,y,z,r,t,glow=false) {
  put(getShape('ring'+t,()=>new T.TorusGeometry(1,t,5,48)),c,x,y,z,r,r,r,0,0,PI/2,glow)
}
export function crystal(c,x,y,z,r,h,ry=0,rz=0,rx=0) {
  put(getShape('gem',()=>{
    const data = []
    for(let i=0;i<6;i++){
      const a = i*PI/3, b = a+PI/3
      const p = [cos(a),.16,sin(a)], q = [cos(b),.16,sin(b)]
      const u = [cos(a)*.75,-.23,sin(a)*.75], v = [cos(b)*.75,-.23,sin(b)*.75]
      data.push(...p,0,.52,0,...q,...u,...p,...q,...q,...v,...u,...u,...v,0,-.5,0)
    }
    const g = meshData(data)
    return g
  },.32,1.5),c,x,y,z,r,h,r,ry,rz,rx,true)
}
const glowMap = document.createElement('canvas')
glowMap.width = glowMap.height = 128
const ctx = glowMap.getContext('2d')
const gradient = ctx.createRadialGradient(64,64,0,64,64,64)
for(const [p,a] of [[0,1],[.12,.65],[.32,.27],[.65,.06],[1,0]]) gradient.addColorStop(p,`rgba(255,255,255,${a})`)
ctx.fillStyle = gradient
ctx.fillRect(0,0,128,128)
export const soft = new T.CanvasTexture(glowMap)
export function aura(c,x,y,z,size,opacity=.75) {
  const sprite = new T.Sprite(new T.SpriteMaterial({map:soft,color:c,opacity,blending:T.AdditiveBlending,depthWrite:false}))
  sprite.position.copy(point(x,y,z))
  sprite.scale.setScalar(size)
  parentGroup.add(sprite)
  return sprite
}
