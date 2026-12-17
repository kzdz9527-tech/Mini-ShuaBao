// Shim bridging ashwake-source Three.js imports to poe2/assetBridge.js singleton
import { THREE } from './assetBridge.js';
import {
  Shape as ThreeShape,
  ExtrudeGeometry as ThreeExtrudeGeometry,
} from '../ashwake-source/node_modules/three/build/three.module.js';

export const {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OctahedronGeometry,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  RoundedBoxGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} = THREE;

export class Data3DTexture extends THREE.Texture {
  constructor(data = null, width = 1, height = 1, depth = 1) {
    super(null);
    this.isData3DTexture = true;
    this.image = { data, width, height, depth };
    this.magFilter = THREE.NearestFilter;
    this.minFilter = THREE.NearestFilter;
    this.wrapR = THREE.ClampToEdgeWrapping;
    this.generateMipmaps = false;
    this.flipY = false;
    this.unpackAlignment = 1;
  }
}

export class DodecahedronGeometry extends THREE.IcosahedronGeometry {
  constructor(radius = 1, detail = 0) {
    super(radius, detail);
  }
}

export const Shape = ThreeShape;

export class ExtrudeGeometry extends THREE.BufferGeometry {
  constructor(shapes, options) {
    super();
    const src = new ThreeExtrudeGeometry(shapes, options);
    this.setAttribute('position', new THREE.Float32BufferAttribute(src.attributes.position.array, 3));
    if (src.attributes.normal) {
      this.setAttribute('normal', new THREE.Float32BufferAttribute(src.attributes.normal.array, 3));
    }
    if (src.attributes.uv) {
      this.setAttribute('uv', new THREE.Float32BufferAttribute(src.attributes.uv.array, 2));
    }
    if (src.index) {
      this.setIndex(Array.from(src.index.array));
    }
    this.groups = src.groups.map((g) => ({ ...g }));
    src.dispose();
  }
}
