import * as T from 'three'
import { cos, sin, PI, pick, put, rand, rawColliders } from './geometry.js'


function stoneMap(){
  const n=1024
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const g=canvas.getContext('2d')
  g.fillStyle='#aaa'
  g.fillRect(0,0,n,n)
  for(let i=0;i<8;i++){
    const stamp=document.createElement('canvas')
    stamp.width=stamp.height=6*2**i
    const ctx=stamp.getContext('2d')
    const img=ctx.createImageData(stamp.width,stamp.height)
    for(let j=0;j<img.data.length;j+=4){
      img.data[j]=rand(0,256)
      img.data[j+1]=rand(0,256)
      img.data[j+2]=rand(0,256)
      img.data[j+3]=255
    }
    ctx.putImageData(img,0,0)
    g.globalAlpha=[1,.43,.31,.21,.15,.12,.09,.085][i]
    g.drawImage(stamp,0,0,n,n)
  }
  g.globalAlpha=1
  function fracture(x,y,angle,steps,width){
    for(let i=0;i<steps;i++){
      const a=angle+rand(-.85,.85),len=rand(4,17)
      const u=x+len*cos(a),v=y+len*sin(a)
      for(const offset of [1,0]){
        g.lineWidth=width*(1-i/steps*.84)
        g.strokeStyle=offset?'#ffd9ae4f':'#102337a8'
        g.beginPath()
        g.moveTo(x,y+offset*width)
        g.lineTo(u,v+offset*width)
        g.stroke()
      }
      if(steps>8 && rand()<.13) fracture(x,y,a+pick([-1,1]),6,width*.56)
      x=u
      y=v
    }
  }
  for(let i=0;i<49;i++) fracture(rand(0,n),rand(0,n),rand(0,PI*2),Math.floor(rand(7,29)),rand(1.4,4))
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}

const granite=new T.MeshLambertMaterial({vertexColors:true})
const patina=stoneMap()
granite.onBeforeCompile=shader=>{
  shader.uniforms.patina={value:patina}
  shader.vertexShader=`varying vec3 vStone;
    varying float vCap;
    ${shader.vertexShader}`.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vStone=(instanceMatrix*vec4(position,1.)).xyz;
      vCap=position.y;
    `)
  shader.fragmentShader=`uniform sampler2D patina;
    varying vec3 vStone;
    varying float vCap;
    ${shader.fragmentShader}`.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 slope=normalize(cross(dFdx(vStone),dFdy(vStone)));
      vec3 weights=pow(abs(slope),vec3(4.));
      weights/=dot(weights,vec3(1.));
      vec3 p=vStone*.152;
      vec3 rock=texture2D(patina,p.yz).rgb*weights.x+
        texture2D(patina,p.xz).rgb*weights.y+texture2D(patina,p.xy).rgb*weights.z;
      vec3 grain=texture2D(patina,(vStone.xz+vStone.y*vec2(.57,.83))*.72).rgb;
      float bands=sin(vStone.y*4.6+vStone.x*.8+vStone.z*.34+rock.r*3.);
      float mineral=.99+(rock.r-.5)*.88+(grain.r-.5)*.335+.052*bands;
      mineral*=1.-.075*smoothstep(.91,1.,bands);
      float moss=rock.g+.23*slope.y+.24*(vCap-1.)+.21*(grain.g-.5);
      float cover=smoothstep(.54,.77,moss);
      vec3 green=mix(vec3(.033,.093,.041),vec3(.14,.226,.055),smoothstep(.38,.7,rock.b+grain.b*.16));
      vec3 base=diffuseColor.rgb+vec3(.035,.016,-.018)*(rock.b-.5);
      base=mix(base,green*(.47+.53*vCap),cover*.84);
      float lichen=smoothstep(.71,.81,grain.b+.41*(rock.g-.44));
      diffuseColor.rgb=(base+vec3(.102,.114,.046)*lichen*.44)*mineral;
    `)
}


function slab(){
  const geometry=new T.SphereGeometry(1,14,9)
  const position=geometry.attributes.position
  const phase=rand(0,6),lean=rand(-.21,.21)
  const colors=[]
  const soften=value=>Math.sign(value)*Math.abs(value)**.61
  for(let index=0;index<position.count;index++){
   const across=position.getX(index),level=position.getY(index),along=position.getZ(index)
   const scale=1+.16*sin(across*4+phase+level*2)*cos(along*3+phase)-.09*level+.053*sin(11*level+phase+along*3)
   const high=.44+.56*soften(level)+lean*across+.055*sin(across*4+phase+along*2)
   position.setXYZ(index,soften(across)*scale+lean*level,high,soften(along)*scale)
   const value=.36+high*.78
   colors.push(value,value,value+.06*(1-high))
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const normal=geometry.attributes.normal
  for(let offset=0;offset<position.count;offset+=15){
   const average=new T.Vector3().fromBufferAttribute(normal,offset).add(new T.Vector3().fromBufferAttribute(normal,offset+14)).normalize()
   for(const index of [offset,offset+14])normal.setXYZ(index,average.x,average.y,average.z)
  }
  return geometry
}
const shapes=Array.from({length:7},slab)
export function boulder(c,x,y,z,w,h,d,a=0,tilt=0){
  if(w>=0.85||d>=0.85)rawColliders.push({ kind: 'circle', x, z, r: Math.max(w, d) * 0.55 })
  put(pick(shapes),c,x,y,z,w,h,d,a,tilt,0,false,granite)
}
