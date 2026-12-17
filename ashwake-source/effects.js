import * as T from 'three'
import {mapScale,mapWidth,mapDepth} from './world.js'
import {illuminate} from './surfaces.js'
import {scene,aura,soft,point,rand,cos,sin,tau,ball} from './geometry.js'
export const clock={value:0},day={value:1}
export function sea(){
 const material=new T.ShaderMaterial({
  uniforms:{time:clock,light:day},
  vertexShader:`varying vec2 uvSea;
  void main(){
   uvSea=position.xz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 uvSea;
  uniform float time,light;
  float hash(vec2 pos){return fract(sin(dot(pos,vec2(12.71,311.72)))*43758.54);}
  float noise(vec2 pos){
   vec2 cell=floor(pos),blend=fract(pos);
   blend=blend*blend*(3.-2.*blend);
   return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),blend.x),mix(hash(cell+vec2(0.,1.)),hash(cell+1.),blend.x),blend.y);
  }
  vec3 wreck(vec3 water,vec2 center,float yaw,float size,float wave){
   vec2 delta=(uvSea-center)/size;
   if(abs(delta.x)>17.||abs(delta.y)>16.)return water;
   vec2 local=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*delta;
   float edge=length(local/vec2(11.7,3.86))+wave*.074;
   water*=mix(vec3(.16,.28,.33),vec3(1.),smoothstep(.87,1.44,edge));
   float foam=abs(edge-1.04+.059*sin(time*1.33+local.x*.69));
   water+=vec3(.43,.7,.65)*(1.-smoothstep(.003,.061,foam))*smoothstep(.19,.81,wave);
   vec2 reflected=local-vec2((wave-.5)*2.,3.15);
   float heat=min(length((reflected-vec2(5.,.54))*vec2(.83,.51)),length((reflected+vec2(4.,-.52))*vec2(.68,.46)));
   return water+vec3(.83,.245,.037)*exp(-heat*1.26)*(.21+wave*wave*2.);
  }
  void main(){
   float east=uvSea.x,south=uvSea.y;
   float scale=${mapScale};
   float depth=south-74.*scale-4.1*sin(.068*east/scale)-3.2*cos(.116*east/scale)-1.4*sin(.28*east)-.56*cos(east*.81);
   vec2 flow=uvSea+vec2(-.36,.52)*time;
   float wave=noise(flow*vec2(.74,2.4)+noise(uvSea+time*.25));
   float ripple=noise(flow*vec2(.43,1.5)+wave*.56)+noise(uvSea*1.6-time*.15)*.3;
   float crest=abs(sin(.63*depth+.6*time+wave*.62+noise(flow*.26)));
   vec3 col=mix(vec3(.064,.68,.59),vec3(.006,.107,.225),smoothstep(.1,22.,depth+3.*ripple));
   col+=vec3(.026,.16,.18)*(wave+noise(flow*.5)-.94);
   col+=vec3(.3,.62,.59)*(1.-smoothstep(.01,.05,abs(ripple-.68)))*.26;
   col+=vec3(.88,1.,.9)*((1.-smoothstep(.12,.85,abs(depth-.28-wave*.51)))*.76+smoothstep(.81,.95,wave)*.84+(1.-smoothstep(.01,.16,crest))*.5*(1.-smoothstep(1.,9.,depth)));
   col*=mix(vec3(.14,.32,.56),vec3(1.),light);
   col=wreck(col,vec2(-114.,83.)*scale,.21,1.12,wave);
   col=wreck(col,vec2(-33.,84.)*scale,-.36,1.25,wave);
   col=wreck(col,vec2(42.,84.)*scale,.19,1.38,wave);
   col=wreck(col,vec2(116.,82.)*scale,.64,.91,wave);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(mapWidth,mapDepth*.2).rotateX(-Math.PI/2).translate(0,0,mapDepth*.4),material))
}
const flames=[],plumes=[]
export function fire(){
 // All building and ground fires disabled
}
export function animateFire(){
 if(!flames.length)return ()=>{}
 const geometry=new T.SphereGeometry(1,10,10)
 const shades=[]
 for(let vertex=0;vertex<geometry.attributes.position.count;vertex++){
  const up=geometry.attributes.position.getY(vertex)
  const position=geometry.attributes.position
  const across=position.getX(vertex),along=position.getZ(vertex)
  const taper=.78-up*.53
  position.setXYZ(vertex,across*taper+up*up*.48+.18*Math.sin(6*up),up,along*taper)
  new T.Color(0xffcc56).lerp(new T.Color(0xf32402),Math.min(1,Math.max(0,up+.24))).toArray(shades,vertex*3)
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 const tongues=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending}),flames.length*27)
 const helper=new T.Object3D()
 const colors=[0xffae72,0xffd995,0xfffed4]
 for(let index=0;index<tongues.count;index++)tongues.setColorAt(index,new T.Color(colors[index%3]))
 tongues.frustumCulled=false
 scene.add(tongues)
 const flecks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffc747}),flames.length*20)
 flecks.frustumCulled=false
 scene.add(flecks)
 return time=>{
  flames.forEach(({origin,size,glow},group)=>{
   glow.material.opacity=1.05+.21*sin(time*9+group)
   for(let index=0;index<27;index++){
    const layer=index%3,angle=Math.floor(index/3)*2.4+group
    const pulse=time*6+angle*4
    const width=size*(.47-layer*.06)
    const reach=size*(1.52+.39*sin(pulse)+.17*cos(pulse*.65)-layer*.37)
    const radius=index<3?0:size*(.84-layer*.17)
    helper.position.copy(origin)
    helper.position.x+=cos(angle)*radius+.19*reach
    helper.position.z+=sin(angle)*radius
    helper.position.y+=reach*.72+size*.14
    helper.rotation.set(.16*sin(angle),angle+.43*cos(time*3.5+group),-.23+.16*cos(pulse))
    helper.scale.set(width,reach,width)
    helper.updateMatrix()
    tongues.setMatrixAt(group*27+index,helper.matrix)
   }
   for(let spark=0;spark<20;spark++){
    const age=(time*.61+spark*.378+group*.23)%1
    helper.position.copy(origin)
    helper.position.x+=size*(age*age*4+sin(spark*8.7+age*4)*1.48)
    helper.position.y+=size*(.9+age*5.32)
    helper.position.z+=size*(cos(spark*4.73+age*4)*1.16-age)
    helper.scale.set(.063,.17,.066).multiplyScalar(size*(1-age*.83))
    helper.rotation.set(.2,0,-age)
    helper.updateMatrix()
    flecks.setMatrixAt(group*20+spark,helper.matrix)
   }
  })
  flecks.instanceMatrix.needsUpdate=true
  tongues.instanceMatrix.needsUpdate=true
  for(const {origin,sprite,size,phase,drift} of plumes){
   const age=(time*.19+phase)%1
   sprite.position.copy(origin)
   sprite.position.x+=size*(age*6+age*age*8+sin(drift+age*5))
   sprite.position.y+=size*(1.8+age*10)
   sprite.position.z+=size*(cos(drift+age*4)-age*2)
   sprite.scale.setScalar(size*(3.7+age*6))
   sprite.material.opacity=1.24*(1-age)*Math.min(1,age*9)
  }
 }
}
