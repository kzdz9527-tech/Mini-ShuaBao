import * as T from 'three'
import {mapScale,mapWidth,mapDepth,halfWidth,halfDepth} from './world.js'
import {scene,finish,clamp,cos,sin} from './geometry.js'
import {terrain,roadLayer,nodes,height} from './terrain.js'
import {sea,clock,day,animateFire} from './effects.js'
import {woods} from './wild.js'
import {landmarks} from './fort.js'
import {wrecks} from './wrecks.js'
import {castle} from './castle.js'
import {citadel} from './citadel.js'
import {skyline} from './sky.js'
const get=selector=>document.querySelector(selector)
const canvas=get('#view'),loader=get('#load'),pins=get('#pins')
const camera=new T.PerspectiveCamera(4,1,1,24000)
const sun=new T.DirectionalLight(0xffebc2,2.44)
const sky=new T.HemisphereLight(0xc3daff,0x887cac,1.48)
const scenes=[
 ['all','全景','#ffda8f','M2 12 12 3 22 12 12 21Z M6 12 12 7 18 12 12 17Z'],
 ['landing','登陆营地','#72dfff','M12 3V21 M4 7 12 3 20 7 12 12Z M5 16 12 21 19 16'],
 ['shrine','旧城关隘','#71ffd3','M12 2 17 10 12 18 7 10Z M2 9 5 17 12 22 19 17 22 9'],
 ['plaza','烬冠大教堂','#ffae67','M3 21V10L7 14 12 2 17 14 21 10V21Z M10 21V16L12 13 14 16V21'],
 ['breach','残破正门','#ffb883','M4 21V10L11 3 13 6 M20 21V13L17 15 M8 21V12L11 9 M13 21L16 18 19 21'],
 ['fleet','焚舟湾','#ffc07e','M12 2V16 M10 5 4 14H10 M14 4 20 14H14Z M2 17H22L18 21H6Z'],
 ['keep','断冠要塞','#ff8b6f','M4 21V4H8V8H10V4H14V8H16V4H20V21H14V16H10V21Z']
]
const points={...nodes,fleet:[42*mapScale,84*mapScale,12],breach:[0,6*mapScale+10,10]}
const projected=[]
let renderer,layer,selected='all',night=false
const current={},target={}
function overview(){
 const pitch=clamp(Math.asin(Math.min(.98,1.38*innerHeight/innerWidth)),.79,1.17)
 const span=Math.max((mapWidth+14)*innerHeight/innerWidth,(mapDepth*sin(pitch)+72*cos(pitch))/.817)
 return {east:0,south:-14/Math.tan(pitch),pitch,yaw:0,span,up:2,fov:5}
}
function fly(name){
 if(layer.visible)get('#overlay').click()
 selected=name
 if(name==='all')Object.assign(target,overview())
 else{
  const [east,south,radius]=points[name]
  const width=Math.max(32,radius*3.85)
  Object.assign(target,{east,south:south-2.4,pitch:name==='fleet'?.61:.84,yaw:name==='fleet'?-.32:.22,span:Math.max(width*.73,width*innerHeight/innerWidth),up:2,fov:21})
  if(name==='keep')Object.assign(target,{east:114*mapScale,south:-78*mapScale,pitch:.61,yaw:-.24,span:Math.max(81,96*innerHeight/innerWidth)})
  if(name==='plaza')Object.assign(target,{east:0,south:6*mapScale,pitch:.13,yaw:-.09,span:Math.max(102,115*innerHeight/innerWidth),up:39,fov:42})
  if(name==='breach')Object.assign(target,{east:0,south:6*mapScale+9,pitch:.29,yaw:.18,span:Math.max(35,39*innerHeight/innerWidth),up:11.8,fov:43})
  if(name==='shrine')Object.assign(target,{east:-26*mapScale,south:-81*mapScale,pitch:.72,yaw:.29,span:Math.max(47,55*innerHeight/innerWidth)})
 }
 for(const button of document.querySelectorAll('nav button'))button.setAttribute('aria-pressed',button.dataset.name===name)
}
function marker(name,title,tone,loot=false){
 const button=document.createElement('button')
 if(loot)button.className='loot'
 else button.textContent=title
 button.title=title
 button.setAttribute('aria-label',title)
 button.style.setProperty('--tone',tone)
 button.onclick=()=>fly(name)
 const [east,south]=points[name]
 projected.push([button,new T.Vector3(east,height(east,south)+1,south)])
 pins.append(button)
}
function controls(){
 for(const [name,title,tone,path] of scenes){
  const button=document.createElement('button')
  button.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+title
  button.dataset.name=name
  button.style.setProperty('--tone',tone)
  button.onclick=()=>fly(name)
  get('nav').append(button)
  if(name!=='all'&&name!=='breach')marker(name,name==='keep'?'首领 · '+title:title,tone)
 }
 marker('watch','精英 · 西哨','#d9b5ff')
 marker('pits','精英 · 坍坑','#d9b5ff')
 marker('camp','焚毁营地','#ffcd8f')
 marker('burn','北部废墟','#ffcd8f')
 marker('market','旧港集市','#ffcd8f')
 for(const name of Object.keys(nodes))if(name.startsWith('vault'))marker(name,'宝藏 '+name.slice(5),'#ffdc7e',true)
 let saved,overlayMoved=false
 get('#overlay').onclick=()=>{
  layer.visible=!layer.visible
  if(layer.visible){
   saved={...target}
   overlayMoved=false
   Object.assign(target,overview(),{south:-1,pitch:1.555,span:Math.max(mapDepth*1.22,(mapWidth+18)*innerHeight/innerWidth)})
  }else if(!overlayMoved)Object.assign(target,saved)
  else Object.assign(target,{pitch:.86,fov:16,up:2})
  pins.hidden=!layer.visible
  get('#overlay').setAttribute('aria-pressed',layer.visible)
 }
 get('#light').onclick=()=>{
  night=!night
  get('#light').setAttribute('aria-pressed',night)
 }
 get('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 get('#full').hidden=!document.fullscreenEnabled
 const contacts=new Map()
 const keys=new Set()
 const motionKeys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e','shift'])
 function freeCamera(){
  if(layer.visible)overlayMoved=true
  if(!selected)return
  selected=''
  get('nav button[aria-pressed="true"]')?.setAttribute('aria-pressed','false')
 }
 const touchDistance=()=>{
  const [first,second]=contacts.values()
  return Math.hypot(first.clientX-second.clientX,first.clientY-second.clientY)
 }
 function move(across,along,rise=0){
  freeCamera()
  target.east=clamp(target.east+across*cos(current.yaw)+along*sin(current.yaw),-halfWidth,halfWidth)
  target.south=clamp(target.south+along*cos(current.yaw)-across*sin(current.yaw),-halfDepth,halfDepth)
  target.up=clamp(target.up+rise,1,90)
 }
 function offset(horizontal,vertical){
  const {pitch,fov}=current
  const ground=T.MathUtils.smoothstep(pitch,.31,.67)
  const depth=1+ground*vertical*2*Math.tan(fov*Math.PI/360)/Math.tan(pitch)
  return [horizontal/depth,vertical*(ground/sin(pitch)/depth+(1-ground)*sin(pitch)),-vertical*(1-ground)*cos(pitch)]
 }
 function cursor(clientX,clientY){
  return offset((clientX-innerWidth/2)/innerHeight,clientY/innerHeight-.5)
 }
 function zoom(factor,east=innerWidth/2,south=innerHeight/2){
  const span=target.span
  target.span=clamp(span*factor,12,overview().span*1.28)
  move(...cursor(east,south).map(value=>value*(span-target.span)))
 }
 canvas.oncontextmenu=event=>event.preventDefault()
 canvas.onpointerdown=event=>{
  canvas.focus({preventScroll:true})
  canvas.setPointerCapture(event.pointerId)
  contacts.set(event.pointerId,event)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=event=>contacts.delete(event.pointerId)
 canvas.onpointermove=event=>{
  const old=contacts.get(event.pointerId)
  if(!old)return
  const dist=contacts.size===2?touchDistance():0
  contacts.set(event.pointerId,event)
  const horizontal=event.clientX-old.clientX,vertical=event.clientY-old.clientY
  if(!horizontal&&!vertical)return
  if(dist){
   const [first,second]=contacts.values()
   zoom(dist/Math.max(1,touchDistance()),(first.clientX+second.clientX)/2,(first.clientY+second.clientY)/2)
   move(...offset(-horizontal/innerHeight/2,-vertical/innerHeight/2).map(value=>value*current.span))
  }else if(event.buttons&2||event.shiftKey){
   freeCamera()
   target.yaw-=horizontal*.008
   target.pitch=clamp(target.pitch+vertical*.006,.08,1.56)
  }else{
   const from=cursor(old.clientX,old.clientY),to=cursor(event.clientX,event.clientY)
   move(...from.map((value,index)=>(value-to[index])*current.span))
  }
 }
 canvas.onwheel=event=>{
  event.preventDefault()
  zoom(Math.exp(clamp(event.deltaY,-180,180)*.00171),event.clientX,event.clientY)
 }
 canvas.ondblclick=event=>{
  move(...cursor(event.clientX,event.clientY).map(value=>value*current.span))
  zoom(.32)
  if(!layer.visible&&current.pitch>.5)target.pitch=.81
 }
 get('#minus').onclick=()=>zoom(1.4)
 get('#plus').onclick=()=>zoom(.71)
 window.onkeydown=event=>{
  if(event.ctrlKey||event.altKey||event.metaKey||event.isComposing)return
  const key=event.key.toLowerCase()
  if(motionKeys.has(key)){
   if(key!=='shift')event.preventDefault()
   keys.add(key)
   return
  }
  if(event.repeat)return
  if(key==='escape'||key==='home'||key===' '&&event.target.tagName!=='BUTTON'){
   event.preventDefault()
   fly('all')
  }
  if(key==='r'){
   freeCamera()
   Object.assign(target,{yaw:0,pitch:layer.visible?1.555:.85,up:2,fov:layer.visible?5:16})
  }
  if(key==='+'||key==='=')zoom(.78)
  if(key==='-')zoom(1.28)
  if(key==='m')get('#overlay').click()
  if(key==='n')get('#light').click()
 }
 window.onkeyup=event=>keys.delete(event.key.toLowerCase())
 window.onblur=()=>{
  keys.clear()
  contacts.clear()
 }
 return elapsed=>{
  if(!keys.size)return
  const horizontal=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  const vertical=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
  const lift=Number(keys.has('e'))-Number(keys.has('q'))
  if(!horizontal&&!vertical&&!lift)return
  const speed=elapsed*Math.min(current.span*.67,115)*(keys.has('shift')?2:1)/Math.max(1,Math.hypot(horizontal,vertical))
  const ground=T.MathUtils.smoothstep(current.pitch,.31,.67)
  move(horizontal*speed,vertical*speed*(ground+(1-ground)*sin(current.pitch)),
   ((layer.visible?0:lift)*.65-vertical*(1-ground)*cos(current.pitch))*speed)
 }
}
function resize(){
 renderer.setPixelRatio(Math.min(2,Math.max(1.45,devicePixelRatio),Math.sqrt(5600000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
 if(!selected)return
 if(layer.visible)target.span=Math.max(mapDepth*1.22,(mapWidth+18)*innerHeight/innerWidth)
 else fly(selected)
}
function position(){
 const {east,south,yaw,pitch,span,up,fov}=current
 const distance=span/(2*Math.tan(fov*Math.PI/360))
 Object.assign(camera,{fov,aspect:innerWidth/innerHeight,far:distance+780*mapScale,near:Math.max(.45,distance-420*mapScale)})
 camera.position.set(east+distance*sin(yaw)*cos(pitch),up+distance*sin(pitch),south+distance*cos(yaw)*cos(pitch))
 camera.lookAt(east,up,south)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
 if(!pins.hidden)for(const [button,point] of projected){
  const screen=point.clone().project(camera)
  button.style.left=(1+screen.x)*50+'%'
  button.style.top=(1-screen.y)*50+'%'
 }
}
function start(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 sun.position.set(-105*mapScale,233*mapScale,134*mapScale)
 sun.castShadow=true
 sun.shadow.mapSize.set(4096,4096)
 Object.assign(sun.shadow.camera,{left:-195*mapScale,right:195*mapScale,top:193*mapScale,bottom:-193*mapScale,near:.1,far:580*mapScale})
 sun.shadow.normalBias=.12
 sun.shadow.bias=-.00021
 scene.add(sun,sky)
 terrain()
 sea()
 woods()
 landmarks()
 wrecks()
 castle()
 citadel()
 const updateSky=skyline()
 finish()
 layer=roadLayer()
 const update=animateFire()
 const updateControls=controls()
 resize()
 Object.assign(current,target)
 window.onresize=resize
 const dayColor=new T.Color(0xffebc2),moonColor=new T.Color(0x79a8fa)
 let previous=0
 function frame(now){
  const elapsed=Math.min(.12,(now-previous)*.001)
  previous=now
  updateControls(elapsed)
  for(const key in current)current[key]+=(target[key]-current[key])*(1-Math.exp(-elapsed*9))
  day.value+=((night?0:1)-day.value)*(1-Math.exp(-elapsed*5))
  sky.intensity=.46+day.value
  sun.intensity=1.09+day.value*1.46
  sun.color.copy(moonColor).lerp(dayColor,day.value)
  clock.value=now*.001
  update(clock.value)
  position()
  updateSky(current.pitch)
  renderer.render(scene,camera)
  loader.hidden=true
  requestAnimationFrame(frame)
 }
 frame(performance.now())
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();loader.hidden=false;loader.textContent='正在恢复三维视图…'})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
requestAnimationFrame(()=>{try{start()}catch(error){console.error(error);loader.textContent='三维场景加载失败，请使用支持 WebGL 2 的浏览器。'}})
