import * as T from 'three'

const random=T.MathUtils.seededRandom
const resolution=1024
function canvas(size=resolution){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=size
 return sheet.getContext('2d')
}
function texture(brush){
 const map=new T.CanvasTexture(brush.canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return map
}
function brushwork(){
 const brush=canvas()
 brush.fillStyle='#808080'
 brush.fillRect(0,0,resolution,resolution)
 brush.imageSmoothingQuality='high'
 for(let grid=4;grid<=resolution;grid*=2){
  const source=canvas(grid+2)
  const pixels=source.createImageData(grid+2,grid+2)
  for(let row=0;row<grid;row++)for(let column=0;column<grid;column++){
   const index=((row+1)*(grid+2)+column+1)*4
   pixels.data.set([random()*255,random()*255,random()*255,255],index)
  }
  source.putImageData(pixels,0,0)
  source.drawImage(source.canvas,grid,1,1,grid,0,1,1,grid)
  source.drawImage(source.canvas,1,1,1,grid,grid+1,1,1,grid)
  source.drawImage(source.canvas,0,grid,grid+2,1,0,0,grid+2,1)
  source.drawImage(source.canvas,0,1,grid+2,1,0,grid+1,grid+2,1)
  brush.globalAlpha=.8*Math.pow(grid/4,-.36)
  brush.drawImage(source.canvas,1,1,grid,grid,0,0,resolution,resolution)
 }
 return texture(brush)
}
function courses(tiles){
 const brush=canvas()
 brush.fillStyle='#383838'
 brush.fillRect(0,0,resolution,resolution)
 const rows=tiles?16:12
 const height=resolution/rows
 for(let row=0;row<rows;row++){
  const count=tiles?18:6+Math.floor(random()*3)
  const width=resolution/count
  const cuts=Array.from({length:count},(_,index)=>width*(index+row%2*.5+(tiles?0:(random()-.5)*.49)))
  for(let index=0;index<count;index++){
   const left=cuts[index],right=cuts[index+1]??cuts[0]+resolution
   const top=row*height,base=top+height
   const value=121+random()*21
   const shade=brush.createLinearGradient(0,top,0,base)
   for(const [offset,multiplier] of [[0,.59],[.07,.9],[.23,1],[.93,1.02],[1,1.3]]){
    const tone=value*multiplier
    shade.addColorStop(offset,'rgb('+tone+','+tone+','+tone+')')
   }
   brush.fillStyle=shade
   for(const shift of [-resolution,0,resolution]){
    brush.beginPath()
    const margin=tiles?1.4:2.1
    brush.roundRect(left+shift+margin,top+1,right-left-margin*2,height-2,tiles?[0,0,15,15]:[4,7,5,9])
    brush.fill()
    brush.lineWidth=1.66
    brush.strokeStyle='#eeeeee66'
    brush.beginPath()
    brush.moveTo(left+shift+margin+3,base-5)
    brush.lineTo(right+shift-margin-4,base-5)
    brush.stroke()
   }
  }
 }
 return texture(brush)
}
function timber(){
 const brush=canvas()
 brush.fillStyle='#858585'
 brush.fillRect(0,0,resolution,resolution)
 for(let stripe=0;stripe<1240;stripe++){
  const offset=random()*resolution
  const frequency=1+Math.floor(random()*4),bend=1+random()*6
  brush.strokeStyle=random()>.45?'#1e1e1e3d':'#fefefe38'
  brush.lineWidth=random()*2.8+.4
  brush.beginPath()
  for(let step=0;step<=256;step++){
   const phase=step*Math.PI/128
   brush.lineTo(step*4,offset+bend*Math.sin(frequency*phase+offset*.07)+3*Math.cos(phase*12+offset*.018))
  }
  brush.stroke()
 }
 return texture(brush)
}
export const pigment=brushwork()
const ashlar=courses(false),slates=courses(true),oak=timber()
const radiance=new Uint8Array(160*48*104)
const illumination=new T.Data3DTexture(radiance,160,48,104)
illumination.format=T.RedFormat
illumination.minFilter=illumination.magFilter=T.LinearFilter
illumination.needsUpdate=true
export function illuminate(origin,size){
 const center=[(origin.x+159)/2,(origin.y+1)/2,(origin.z+103)/2]
 const extent=size*4.5
 for(let depth=Math.max(0,Math.floor(center[2]-extent));depth<=Math.min(103,center[2]+extent);depth++)
 for(let row=Math.max(0,Math.floor(center[1]-extent));row<=Math.min(47,center[1]+extent);row++)
 for(let col=Math.max(0,Math.floor(center[0]-extent));col<=Math.min(159,center[0]+extent);col++){
  const distance=Math.hypot(depth-center[2],row-center[1],col-center[0])/size
  const index=col+160*(row+48*depth)
  radiance[index]=Math.min(255,radiance[index]+Math.round(255*Math.exp(-distance*1.1)))
 }
 illumination.needsUpdate=true
}
export function detail(material,land=false){
 material.customProgramCacheKey=()=>land?'road-surface':'architecture'
 material.onBeforeCompile=shader=>{
  for(const [key,value] of Object.entries({pigment,ashlar,slates,oak,illumination}))shader.uniforms[key]={value}
  const header='varying vec3 surface; varying vec3 grainCoord; varying vec3 dimensions;\n'
  shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   #ifdef USE_INSTANCING
    surface=(instanceMatrix*vec4(position,1.)).xyz;
    dimensions=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    grainCoord=position*dimensions;
   #else
    surface=position;
    dimensions=vec3(1.);
    grainCoord=position;
   #endif`)
  shader.fragmentShader=header+`
   uniform sampler2D pigment,ashlar,slates,oak;
   uniform highp sampler3D illumination;
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 orient=abs(normalize(cross(dFdx(surface),dFdy(surface))));
   vec2 uv=orient.y>.72?surface.xz:vec2(orient.x>orient.z?surface.z:surface.x,surface.y);
   vec3 wash=texture2D(pigment,uv*.071).rgb-.5;
   vec3 fleck=texture2D(pigment,uv*.38).rgb-.5;
   float patina=wash.r*.87+wash.g*.41+fleck.b*.71;
   vec3 tint=diffuseColor.rgb;
   ${land?`
   float dry=smoothstep(.015,.18,tint.r-tint.g*.7);
   float sand=1.-smoothstep(61.,73.,surface.z);
   float court=1.-smoothstep(.71,1.18,min(length((surface.xz-vec2(0.,26.))/vec2(17.,12.)),length((surface.xz-vec2(115.,-56.))/vec2(19.,17.)))+wash.r*.57);
   float joints=texture2D(ashlar,uv/vec2(13.,16.)+.016*wash.rg).r*2.-1.;
   float exposed=smoothstep(-.15,.075,wash.b+fleck.g*.48);
   tint*=1.+patina*.82+(joints*.74-.07)*court*exposed;
   tint=mix(tint,vec3(.13,.23,.064),smoothstep(.07,.31,wash.r+fleck.g*.4)*(1.-dry*.81)*sand*.53);
   tint+=vec3(.042,.023,.002)*smoothstep(.08,.3,fleck.r)*dry;
   `:`
   vec2 shifted=uv+.16*wash.gb+.034*fleck.rg;
   float masonry=texture2D(ashlar,shifted/vec2(14.,10.)).r*2.-1.;
   vec2 incline=vec2(orient.x>orient.z?surface.z:surface.x,surface.y*1.26);
   float scaleTile=texture2D(slates,incline/vec2(14.,10.)).r*2.-1.;
   vec2 fiber=dimensions.y>max(dimensions.x,dimensions.z)?vec2(grainCoord.y,grainCoord.x+grainCoord.z):dimensions.x>dimensions.z?vec2(grainCoord.x,grainCoord.y+grainCoord.z):vec2(grainCoord.z,grainCoord.y+grainCoord.x);
   float grain=texture2D(oak,fiber/vec2(6.,3.8)+wash.gr*.06).r*2.-1.;
   bool roof=orient.y>.38&&orient.y<.89&&(tint.b>tint.r*1.5||tint.r>tint.g*2.);
   if(roof){
    tint*=1.+scaleTile*.85+patina*.69;
   }else if(tint.r>tint.g*1.65){
    tint*=1.+grain*.93+patina*.68;
   }else{
    float body=1.-smoothstep(.28,.54,tint.r);
    tint*=1.+patina*.78+masonry*body*.57;
    tint=mix(tint,vec3(.075,.13,.061),body*smoothstep(.12,.3,wash.g+fleck.b*.3)*(1.-smoothstep(2.,11.,surface.y))*.48);
   }
   `}
   float heat=texture(illumination,(surface+vec3(160.,2.,104.))/vec3(320.,96.,208.)).r;
   float soot=smoothstep(.19,.45,heat+wash.b*.28+fleck.r*.15);
   tint*=1.-soot*.61;
   diffuseColor.rgb=max(vec3(.001),tint);
  `).replace('#include <opaque_fragment>',`
   outgoingLight+=vec3(1.,.245,.031)*heat*(.22+diffuseColor.r*2.02);
   #include <opaque_fragment>`)
 }
 return material
}
