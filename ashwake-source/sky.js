import * as T from 'three'
import {scene} from './geometry.js'
import {day,clock} from './effects.js'
export function skyline(){
 const alpha={value:0}
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,transparent:true,
  uniforms:{sunlight:day,amount:alpha,seconds:clock},
  vertexShader:`varying vec2 coord;
  void main(){
   coord=uv;
   gl_Position=vec4(position.xy,1.,1.);
  }`,
  fragmentShader:`varying vec2 coord;
  uniform float sunlight,amount,seconds;
  float hash(vec2 pos){return fract(sin(dot(pos,vec2(12.71,311.72)))*43758.54);}
  float noise(vec2 pos){
   vec2 cell=floor(pos),blend=fract(pos);
   blend=blend*blend*(3.-2.*blend);
   return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),blend.x),mix(hash(cell+vec2(0.,1.)),hash(cell+1.),blend.x),blend.y);
  }
  float cloud(vec2 pos){
   float value=0.;
   float weight=.52;
   for(int octave=0;octave<7;octave++){
    value+=noise(pos)*weight;
    weight*=.5;
    pos=pos*2.035+vec2(9.82,4.51);
   }
   return value;
  }
  void main(){
   vec2 uv=coord;
   float distanceSun=length((uv-vec2(.275,.624))*vec2(1.6,1.));
   float cover=cloud(uv*vec2(4.,6.)-vec2(seconds*.008,0.));
   float light=exp(-distanceSun*3.6);
   vec3 sky=mix(vec3(.83,.43,.245),vec3(.062,.113,.18),smoothstep(.34,.97,uv.y+cover*.19));
   sky+=light*vec3(1.23,.62,.17);
   sky=mix(sky,vec3(.052,.072,.099),smoothstep(.41,.78,cover+.18*(uv.y-.4))*.97);
   sky+=vec3(1.,.75,.39)*(.4*light+(1.-smoothstep(.026,.031,distanceSun)))*(1.-smoothstep(.37,.73,cover));
   for(int layer=0;layer<4;layer++){
    float index=float(layer);
    float line=.54-index*.078+cloud(vec2(uv.x*(6.+index),index*7.))*.27;
    sky=mix(sky,mix(vec3(.216,.173,.181),vec3(.032,.057,.086),index/3.)+vec3(.53,.25,.11)*light*(1.-index*.26),1.-smoothstep(line-.003,line,uv.y));
   }
   sky=mix(sky*vec3(.085,.19,.34),sky,sunlight);
   gl_FragColor=vec4(sky,amount);
   #include <colorspace_fragment>
  }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
 mesh.frustumCulled=false
 mesh.renderOrder=-9
 material.depthTest=true
 scene.add(mesh)
 return pitch=>{
  alpha.value=T.MathUtils.smoothstep(.44-pitch,0,.27)
  mesh.visible=alpha.value>0
 }
}
