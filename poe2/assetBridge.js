/**
 * poe2/assetBridge.js
 *
 * Zero-build native ES module bridging 100% of Starglade's bundled Three.js,
 * 3D Aster Reach terrain/water/arbor world, 20 Pilot hero rigs, Legion/Wildlife
 * monster packs, Arcana shrine structures, walkability SDF, icon atlases, and
 * Web Audio sprite/BGM bank for the Path of Exile 2 ARPG conversion.
 *
 * Coordinate system (native Starglade Aster Reach):
 *   - World bounds: 0 .. 3840 on X and Z (WORLD_SIZE = 3840, WORLD_SCALE = 1).
 *   - 1:1 world-to-scene XZ mapping so terrain, walk.png, water, arbor plots,
 *     hero rigs (~60-80 units tall), monsters (~29-94 units), and shrines align.
 *   - Facing convention: facing = Math.atan2(dz, dx) in radians (0 = +X, PI/2 = +Z).
 *     Hero rigs, Legion rigs, and Wildlife rigs all align to this exact facing.
 */

import * as T from '../assets/three-BwUlB-bb.js';
import { n as RoundedBoxGeometry, t as MeshoptDecoder } from '../assets/models-Dr93gRH9.js';
import { n as worldLoaderNS } from '../assets/world-nTRmKwOz.js';

const ASSET_ROOT = new URL('../', import.meta.url).href;
const ASSETS_DIR = new URL('../assets/', import.meta.url).href;

// ---------------------------------------------------------------------------
// 1. Standard Three.js Namespace mapped from bundled three-BwUlB-bb.js
//    + lightweight standard helpers for classes tree-shaken out of the bundle.
// ---------------------------------------------------------------------------

class ConeGeometry extends T.f {
  constructor(radius = 1, height = 1, radialSegments = 32, heightSegments = 1, openEnded = false, thetaStart = 0, thetaLength = Math.PI * 2) {
    super(0, radius, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength);
    this.type = 'ConeGeometry';
    this.parameters = { radius, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength };
  }
}

class RingGeometry extends T.o {
  constructor(innerRadius = 0.5, outerRadius = 1, thetaSegments = 32, phiSegments = 1, thetaStart = 0, thetaLength = Math.PI * 2) {
    super();
    this.type = 'RingGeometry';
    this.parameters = { innerRadius, outerRadius, thetaSegments, phiSegments, thetaStart, thetaLength };
    thetaSegments = Math.max(3, Math.floor(thetaSegments));
    phiSegments = Math.max(1, Math.floor(phiSegments));
    const indices = [];
    const vertices = [];
    const normals = [];
    const uvs = [];
    let radius = innerRadius;
    const radiusStep = (outerRadius - innerRadius) / phiSegments;
    for (let j = 0; j <= phiSegments; j++) {
      for (let i = 0; i <= thetaSegments; i++) {
        const seg = thetaStart + (i / thetaSegments) * thetaLength;
        const vx = radius * Math.cos(seg);
        const vy = radius * Math.sin(seg);
        vertices.push(vx, vy, 0);
        normals.push(0, 0, 1);
        uvs.push((vx / outerRadius + 1) * 0.5, (vy / outerRadius + 1) * 0.5);
      }
      radius += radiusStep;
    }
    for (let j = 0; j < phiSegments; j++) {
      const row = j * (thetaSegments + 1);
      for (let i = 0; i < thetaSegments; i++) {
        const a = row + i;
        const b = row + i + thetaSegments + 1;
        const c = row + i + thetaSegments + 2;
        const d = row + i + 1;
        indices.push(a, b, d, b, c, d);
      }
    }
    this.setIndex(indices);
    this.setAttribute('position', new T.b(vertices, 3));
    this.setAttribute('normal', new T.b(normals, 3));
    this.setAttribute('uv', new T.b(uvs, 2));
  }
}

class Plane {
  constructor(normal = new T.Ct(1, 0, 0), constant = 0) {
    this.isPlane = true;
    this.normal = normal;
    this.constant = constant;
  }
  set(normal, constant) {
    this.normal.copy(normal);
    this.constant = constant;
    return this;
  }
  setComponents(x, y, z, w) {
    this.normal.set(x, y, z);
    this.constant = w;
    return this;
  }
  setFromNormalAndCoplanarPoint(normal, point) {
    this.normal.copy(normal);
    this.constant = -point.dot(this.normal);
    return this;
  }
  distanceToPoint(point) {
    return this.normal.dot(point) + this.constant;
  }
  clone() {
    return new Plane().copy(this);
  }
  copy(plane) {
    this.normal.copy(plane.normal);
    this.constant = plane.constant;
    return this;
  }
}

class Ray {
  constructor(origin = new T.Ct(), direction = new T.Ct(0, 0, -1)) {
    this.origin = origin;
    this.direction = direction;
  }
  set(origin, direction) {
    this.origin.copy(origin);
    this.direction.copy(direction);
    return this;
  }
  at(t, target) {
    return target.copy(this.origin).addScaledVector(this.direction, t);
  }
  distanceToPlane(plane) {
    const denom = plane.normal.dot(this.direction);
    if (denom === 0) {
      return plane.distanceToPoint(this.origin) === 0 ? 0 : null;
    }
    const t = -(this.origin.dot(plane.normal) + plane.constant) / denom;
    return t >= 0 ? t : null;
  }
  intersectPlane(plane, target) {
    const t = this.distanceToPlane(plane);
    if (t === null) return null;
    return this.at(t, target);
  }
  clone() {
    return new Ray().copy(this);
  }
  copy(ray) {
    this.origin.copy(ray.origin);
    this.direction.copy(ray.direction);
    return this;
  }
}

class Raycaster {
  constructor(origin, direction, near = 0, far = Infinity) {
    this.ray = new Ray(origin, direction);
    this.near = near;
    this.far = far;
    this.camera = null;
    this.layers = new T.J().layers;
    this.params = { Mesh: {}, Line: { threshold: 1 }, LOD: {}, Points: { threshold: 1 }, Sprite: {} };
  }
  set(origin, direction) {
    this.ray.set(origin, direction);
  }
  setFromCamera(coords, camera) {
    if (camera && camera.isPerspectiveCamera) {
      this.ray.origin.setFromMatrixPosition(camera.matrixWorld);
      this.ray.direction.set(coords.x, coords.y, 0.5).unproject(camera).sub(this.ray.origin).normalize();
      this.camera = camera;
    } else if (camera && camera.isOrthographicCamera) {
      this.ray.origin.set(coords.x, coords.y, (camera.near + camera.far) / (camera.near - camera.far)).unproject(camera);
      this.ray.direction.set(0, 0, -1).transformDirection(camera.matrixWorld);
      this.camera = camera;
    }
  }
  intersectObject(object, recursive = true, intersects = []) {
    if (object.layers && !object.layers.test(this.layers)) return intersects;
    if (typeof object.raycast === 'function') {
      object.raycast(this, intersects);
    }
    if (recursive && object.children) {
      for (let i = 0; i < object.children.length; i++) {
        this.intersectObject(object.children[i], true, intersects);
      }
    }
    intersects.sort((a, b) => a.distance - b.distance);
    return intersects;
  }
  intersectObjects(objects, recursive = true, intersects = []) {
    for (let i = 0; i < objects.length; i++) {
      this.intersectObject(objects[i], recursive, intersects);
    }
    intersects.sort((a, b) => a.distance - b.distance);
    return intersects;
  }
}

class AmbientLight extends T.T {
  constructor(color = 0xffffff, intensity = 1) {
    super(color, color, intensity);
    this.type = 'AmbientLight';
  }
}

class FogExp2 {
  constructor(color = 0x000000, density = 0.00025) {
    this.isFogExp2 = true;
    this.name = '';
    this.color = new T.d(color);
    this.density = density;
  }
  clone() {
    return new FogExp2(this.color, this.density);
  }
}

class Fog {
  constructor(color = 0x000000, near = 1, far = 1000) {
    this.isFog = true;
    this.name = '';
    this.color = new T.d(color);
    this.near = near;
    this.far = far;
  }
  clone() {
    return new Fog(this.color, this.near, this.far);
  }
}

class Clock {
  constructor(autoStart = true) {
    this.autoStart = autoStart;
    this.startTime = 0;
    this.oldTime = 0;
    this.elapsedTime = 0;
    this.running = false;
  }
  start() {
    this.startTime = performance.now();
    this.oldTime = this.startTime;
    this.elapsedTime = 0;
    this.running = true;
  }
  stop() {
    this.getElapsedTime();
    this.running = false;
    this.autoStart = false;
  }
  getElapsedTime() {
    this.getDelta();
    return this.elapsedTime;
  }
  getDelta() {
    let diff = 0;
    if (this.autoStart && !this.running) {
      this.start();
      return 0;
    }
    if (this.running) {
      const now = performance.now();
      diff = (now - this.oldTime) / 1000;
      this.oldTime = now;
      this.elapsedTime += diff;
    }
    return diff;
  }
}

class PointsMaterial extends T.lt {
  constructor(params = {}) {
    const color = new T.d(params.color !== undefined ? params.color : 0xffffff);
    const size = params.size !== undefined ? params.size : 4;
    const opacity = params.opacity !== undefined ? params.opacity : 1;
    const sizeAttenuation = params.sizeAttenuation !== undefined ? params.sizeAttenuation : true;
    const useMap = !!params.map;
    const useVC = !!params.vertexColors;
    super({
      transparent: params.transparent !== undefined ? params.transparent : true,
      depthWrite: params.depthWrite !== undefined ? params.depthWrite : false,
      depthTest: params.depthTest !== undefined ? params.depthTest : true,
      blending: params.blending !== undefined ? params.blending : 1,
      uniforms: {
        uColor: { value: color },
        uSize: { value: size },
        uOpacity: { value: opacity },
        uMap: { value: params.map || null },
        uHasMap: { value: useMap ? 1.0 : 0.0 },
        uAtten: { value: sizeAttenuation ? 1.0 : 0.0 },
      },
      vertexShader: `
        uniform float uSize;
        uniform float uAtten;
        ${useVC ? 'attribute vec3 color; varying vec3 vPColor;' : ''}
        void main() {
          ${useVC ? 'vPColor = color;' : ''}
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float dist = max(1.0, -mvPos.z);
          gl_PointSize = uAtten > 0.5 ? uSize * (360.0 / dist) : uSize;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform sampler2D uMap;
        uniform float uHasMap;
        ${useVC ? 'varying vec3 vPColor;' : ''}
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r2 = dot(c, c);
          if (uHasMap < 0.5 && r2 > 0.25) discard;
          vec4 tex = uHasMap > 0.5 ? texture2D(uMap, gl_PointCoord) : vec4(1.0, 1.0, 1.0, smoothstep(0.25, 0.05, r2));
          vec3 col = uColor * tex.rgb${useVC ? ' * vPColor' : ''};
          float alpha = tex.a * uOpacity;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    this._color = color;
    this._opacity = opacity;
    this._size = size;
    this._map = params.map || null;
    this.isPointsMaterial = true;
    this.type = 'PointsMaterial';
  }
  get color() { return this._color; }
  set color(v) {
    if (!this._color) this._color = new T.d();
    this._color.set(v);
    if (this.uniforms?.uColor) this.uniforms.uColor.value.copy(this._color);
  }
  get size() { return this.uniforms?.uSize ? this.uniforms.uSize.value : (this._size ?? 4); }
  set size(v) {
    this._size = v;
    if (this.uniforms?.uSize) this.uniforms.uSize.value = v;
  }
  get opacity() { return this.uniforms?.uOpacity ? this.uniforms.uOpacity.value : (this._opacity ?? 1); }
  set opacity(v) {
    this._opacity = v;
    if (this.uniforms?.uOpacity) this.uniforms.uOpacity.value = v;
  }
  get map() { return this.uniforms?.uMap ? this.uniforms.uMap.value : (this._map ?? null); }
  set map(v) {
    this._map = v;
    if (this.uniforms?.uMap) {
      this.uniforms.uMap.value = v;
      this.uniforms.uHasMap.value = v ? 1.0 : 0.0;
    }
  }
}

class SpriteMaterial extends T.V {
  constructor(params = {}) {
    super({
      color: params.color !== undefined ? params.color : 0xffffff,
      map: params.map || null,
      transparent: params.transparent !== undefined ? params.transparent : true,
      opacity: params.opacity !== undefined ? params.opacity : 1,
      blending: params.blending !== undefined ? params.blending : 1,
      depthWrite: params.depthWrite !== undefined ? params.depthWrite : false,
      depthTest: params.depthTest !== undefined ? params.depthTest : true,
      side: 2,
    });
    this.type = 'SpriteMaterial';
  }
}

let _sharedSpriteGeo = null;
class Sprite extends T.B {
  constructor(material) {
    if (!_sharedSpriteGeo) _sharedSpriteGeo = new T.Q(1, 1);
    super(_sharedSpriteGeo, material || new SpriteMaterial());
    this.type = 'Sprite';
    this.center = new T.St(0.5, 0.5);
    this.onBeforeRender = (_renderer, _scene, camera) => {
      this.quaternion.copy(camera.quaternion);
    };
  }
}

export const THREE = {
  // Core scene, camera, renderer
  Scene: T.ct,
  Camera: T.s,
  PerspectiveCamera: T.Z,
  OrthographicCamera: T.X,
  WebGLRenderer: T.t,
  WebGLRenderTarget: T.Tt,

  // Math
  Vector2: T.St,
  Vector3: T.Ct,
  Vector4: T.wt,
  Quaternion: T.tt,
  Euler: T.y,
  Matrix3: T.R,
  Matrix4: T.z,
  Color: T.d,
  Box3: T.r,
  Sphere: T.pt,
  Frustum: T.S,
  Plane,
  Ray,
  Raycaster,
  Clock,
  MathUtils: T.L,
  DataUtils: T.m,
  Uniform: T.yt,

  // Scene graph & objects
  Object3D: T.J,
  Group: T.C,
  Mesh: T.B,
  InstancedMesh: T.j,
  SkinnedMesh: T.ft,
  Bone: T.n,
  Skeleton: T.dt,
  Points: T.et,
  Sprite,

  // Geometries & attributes
  BufferGeometry: T.o,
  InstancedBufferGeometry: T.k,
  BufferAttribute: T.a,
  Float32BufferAttribute: T.b,
  InterleavedBuffer: T.M,
  InstancedInterleavedBuffer: T.A,
  InterleavedBufferAttribute: T.N,
  InstancedBufferAttribute: T.O,
  PlaneGeometry: T.Q,
  BoxGeometry: T.i,
  RoundedBoxGeometry,
  SphereGeometry: T.mt,
  CylinderGeometry: T.f,
  ConeGeometry,
  CircleGeometry: T.u,
  RingGeometry,
  TorusGeometry: T._t,
  TubeGeometry: T.vt,
  IcosahedronGeometry: T.E,
  OctahedronGeometry: T.Y,
  CatmullRomCurve3: T.l,

  // Materials
  MeshBasicMaterial: T.V,
  MeshLambertMaterial: T.U,
  MeshPhongMaterial: T.W,
  MeshStandardMaterial: T.G,
  MeshDepthMaterial: T.H,
  ShaderMaterial: T.lt,
  ShadowMaterial: T.ut,
  PointsMaterial,
  SpriteMaterial,

  // Textures
  Texture: T.ht,
  CanvasTexture: T.c,
  DataTexture: T.p,
  DepthTexture: T.g,
  TextureLoader: T.gt,

  // Lights & fog
  AmbientLight,
  DirectionalLight: T._,
  HemisphereLight: T.T,
  PointLight: T.$,
  FogExp2,
  Fog,

  // Constants
  FrontSide: 0,
  BackSide: 1,
  DoubleSide: 2,
  NoBlending: 0,
  NormalBlending: 1,
  AdditiveBlending: 2,
  SubtractiveBlending: 3,
  MultiplyBlending: 4,
  NoToneMapping: 0,
  LinearToneMapping: 1,
  ReinhardToneMapping: 2,
  CineonToneMapping: 3,
  ACESFilmicToneMapping: 4,
  BasicShadowMap: 0,
  PCFShadowMap: 1,
  PCFSoftShadowMap: 2,
  VSMShadowMap: 3,
  RepeatWrapping: T.at,
  ClampToEdgeWrapping: 1001,
  MirroredRepeatWrapping: T.K,
  NearestFilter: T.q,
  LinearFilter: T.F,
  LinearMipmapLinearFilter: T.I,
  UnsignedByteType: T.bt,
  FloatType: T.x,
  HalfFloatType: T.w,
  UnsignedInt248Type: T.xt,
  RGBAFormat: T.rt,
  DepthStencilFormat: T.h,
  RedFormat: T.it,
  RGBADepthPacking: T.nt,
  KeepStencilOp: T.P,
  ReplaceStencilOp: T.ot,
  IncrementStencilOp: T.D,
  DynamicDrawUsage: T.v,
  SRGBColorSpace: T.st,
};

// ---------------------------------------------------------------------------
// 2. Coordinate System & Constants
// ---------------------------------------------------------------------------

export const WORLD_SIZE = 3840;
export const WORLD_SCALE = 1;
export const WORLD_ASPECT_K = 0.6;

export const PILOT_IDS = [
  'sola', 'vesk', 'kiri', 'orro', 'vela',
  'pip', 'rook', 'ossa', 'luma', 'nix',
  'tor', 'brin', 'senn', 'eira', 'tarn',
  'ibis', 'fen', 'quin', 'muir', 'rue',
];

export const MONSTER_ARCHETYPES = [
  'legion_melee',
  'legion_caster',
  'legion_siege',
  'legion_guardian',
  'wild_fox',
  'wild_shell',
  'wild_crown',
  'rogue_exile',
];

export const SHRINE_KINDS = [
  'emberPylon',
  'tidePylon',
  'emberRelay',
  'tideRelay',
  'emberCore',
  'tideCore',
];

export function worldToScene(wx, wz, wy = 0) {
  return { x: wx * WORLD_SCALE, y: wy, z: wz * WORLD_SCALE };
}

export function sceneToWorld(sx, sz) {
  return { x: sx / WORLD_SCALE, z: sz / WORLD_SCALE };
}

// ---------------------------------------------------------------------------
// 3. Shared Binary / Gzip / Image Helpers
// ---------------------------------------------------------------------------

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const fract = (v) => v - Math.floor(v);
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

async function fetchBuffer(relPath) {
  const res = await fetch(ASSET_ROOT + relPath);
  if (!res.ok) throw new Error(`Failed to fetch ${relPath}: ${res.status}`);
  return res.arrayBuffer();
}

async function gunzip(buf) {
  const u8 = new Uint8Array(buf);
  if (u8.length < 2 || u8[0] !== 0x1f || u8[1] !== 0x8b) return buf;
  if (typeof DecompressionStream !== 'undefined') {
    const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  }
  const { gunzipSync } = await import('../assets/browser-C8g77Xor.js');
  return gunzipSync(u8).slice().buffer;
}

async function loadSurfaceTexture(name, isTiled = false) {
  const loader = new THREE.TextureLoader();
  const base = ASSET_ROOT + 'art/surface/' + name;
  let tex;
  if (isTiled) {
    tex = await loader.loadAsync(base + '.webp');
    tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
  } else {
    tex = await loader.loadAsync(base + '.webp').catch(() => loader.loadAsync(base + '.avif'));
  }
  tex.flipY = false;
  return tex;
}

function makeSamplerFromTexture(tex) {
  const canvas = document.createElement('canvas');
  const img = tex.image;
  const w = (canvas.width = img.naturalWidth || img.width);
  const h = (canvas.height = img.naturalHeight || img.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  canvas.width = canvas.height = 1;
  return (wx, wz, ch) => {
    const u = clamp((w / WORLD_SIZE) * wx - 0.5, 0, w - 1);
    const v = clamp((h / WORLD_SIZE) * wz - 0.5, 0, h - 1);
    const x0 = u | 0;
    const y0 = v | 0;
    const i00 = 4 * (x0 + w * y0) + ch;
    const i10 = x0 < w - 1 ? i00 + 4 : i00;
    const dy = y0 < h - 1 ? 4 * w : 0;
    const fx = u - x0;
    const fy = v - y0;
    return (1 - fy) * (data[i00] + (data[i10] - data[i00]) * fx) +
      fy * (data[i00 + dy] + (data[i10 + dy] - data[i00 + dy]) * fx);
  };
}

function makeLcg(seed) {
  let s = seed | 0;
  return () => (((s = (Math.imul(s, 1664525) + 0x3c6ef35f) | 0) >>> 0) / 4294967296);
}

function buildProceduralNoiseTexture() {
  const bytes = new Uint8Array(262144);
  const rand = makeLcg(161906);
  const acc = new Float32Array(262144);
  for (let oct = 4; oct <= 128; oct *= 2) {
    const w0 = 3.2 / oct ** 0.95;
    const w1 = 7.5 / oct ** 0.85;
    const grid = Float32Array.from({ length: oct * oct }, () => rand() - 0.5);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const gx = (x / 256) * oct;
        const gy = (y / 256) * oct;
        const ix = gx | 0;
        const iy = gy | 0;
        const fx = smoothstep(0, 1, gx - ix);
        const fy = smoothstep(0, 1, gy - iy);
        const a = grid[ix + oct * iy];
        const b = grid[((ix + 1) % oct) + oct * iy];
        const c = grid[ix + oct * ((iy + 1) % oct)];
        const d = grid[((ix + 1) % oct) + oct * ((iy + 1) % oct)];
        const v = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
        const idx = (y * 256 + x) * 4;
        acc[idx] += v * w0;
        if (oct >= 16) acc[idx + 1] += v * w1;
        if (oct <= 16) acc[idx + 2] += v * 0.65;
        if (oct === 128) acc[idx + 3] = rand() - 0.5;
      }
    }
  }
  for (let i = 0; i < bytes.length; i++) bytes[i] = clamp(0.5 + acc[i], 0, 1) * 255;
  const tex = new THREE.DataTexture(bytes, 256, 256, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// Shared elevation sampler populated when terrain builds
let _terrainElevation = (_wx, _wz) => 0;
let _terrainField = null;

// ---------------------------------------------------------------------------
// 4. Walkability & Navigation (from world-nTRmKwOz.js + walk.png + water.png)
// ---------------------------------------------------------------------------

let _walkabilityPromise = null;

export function loadWalkability() {
  if (_walkabilityPromise) return _walkabilityPromise;
  _walkabilityPromise = (async () => {
    const [world, arenaJson] = await Promise.all([
      worldLoaderNS.loadWorld(),
      fetch(ASSET_ROOT + 'art/surface/arena.json').then((r) => r.json()).catch(() => null),
    ]);
    const { map, field, nav, wet } = world;
    const structs = arenaJson?.structures || map?.structures || [];

    const towerPads = structs
      .filter((s) => s.type !== 'fountain' && Array.isArray(s.pos))
      .map((s) => ({ x: s.pos[0], z: s.pos[1], r: s.type === 'core' ? 115 : 85 }));

    const isOnTowerPad = (wx, wz) => {
      for (let i = 0; i < towerPads.length; i++) {
        const tp = towerPads[i];
        const dx = wx - tp.x;
        const dz = wz - tp.z;
        if (dx * dx + dz * dz <= tp.r * tp.r) return true;
      }
      return false;
    };

    const isWalkable = (wx, wz, radius = 10) => {
      if (wx < 24 || wz < 24 || wx > WORLD_SIZE - 24 || wz > WORLD_SIZE - 24) return false;
      if (isOnTowerPad(wx, wz)) return true;
      return field.isFree(wx, wz, radius);
    };

    const getHeight = (wx, wz) => {
      const h = _terrainElevation(wx, wz);
      return Number.isFinite(h) ? Math.max(-6, h) : 0;
    };

    const clampWalkable = (wx, wz, prevX, prevZ, radius = 10) => {
      if (isWalkable(wx, wz, radius)) return { x: wx, z: wz, blocked: false };
      // Slide along X or Z axis for smooth ARPG wall gliding
      if (isWalkable(wx, prevZ, radius)) return { x: wx, z: prevZ, blocked: true };
      if (isWalkable(prevX, wz, radius)) return { x: prevX, z: wz, blocked: true };
      const pushed = field.pushOut(wx, wz, radius);
      if (pushed && Math.hypot(pushed.x - prevX, pushed.y - prevZ) < 64 && isWalkable(pushed.x, pushed.y, radius)) {
        return { x: pushed.x, z: pushed.y, blocked: true };
      }
      return { x: prevX, z: prevZ, blocked: true };
    };

    const findNearestWalkable = (wx, wz, radius = 10) => {
      const pad = Math.max(0.5, radius - field.R + 0.5);
      const res = field.nearestFree(wx, wz, -1, 900, pad);
      if (res) return { x: res.x, z: res.y };
      return { x: 1920, z: 1920 };
    };

    return {
      isWalkable,
      getHeight,
      isWater: (wx, wz) => wet(wx, wz),
      clampWalkable,
      findNearestWalkable,
      arenaData: map,
      field,
      nav,
    };
  })().catch((err) => {
    _walkabilityPromise = null;
    throw err;
  });
  return _walkabilityPromise;
}

// ---------------------------------------------------------------------------
// 5. Full Starglade 3D Arena World Builder (Terrain + Water + Sky + Arbor)
// ---------------------------------------------------------------------------

const TERRAIN_UNIFORMS_GLSL = `
varying vec3 vEarth;
uniform float palma;
uniform sampler2D geoTex;
uniform sampler2D irrTex;
uniform sampler2D penumbraTex;
uniform sampler2D pathTex;
uniform sampler2D noiseTex;
uniform sampler2D slateTex;
uniform sampler2D grassTex;
uniform sampler2D redTex;
uniform sampler2D dryTex;
uniform sampler2D sandTex;
uniform sampler2D deckTex;
uniform sampler2D rockTex;
uniform float time;
uniform vec3 p1;
uniform vec3 p2;
float stampLine(float x, float radius) {
  float w=max(fwidth(x)*0.75,0.16);
  return 1.0-smoothstep(radius-w,radius+w,abs(x));
}
vec2 diag(vec2 p){return vec2(p.x+p.y,p.y-p.x)*0.707107;}
`;

const TERRAIN_MAP_GLSL = `
  vec2 ws=vEarth.xz;
  vec2 g=ws/3840.;
  vec3 reg=texture2D(geoTex,g).rgb*255.-128.;
  vec3 ways=texture2D(pathTex,g).rgb*255.-128.;
  vec3 ir=texture2D(irrTex,g).rgb;
  vec3 canopy=texture2D(penumbraTex,g).rgb;
  float centerDist=min(length(p1.xz-ws),length(p2.xz-ws));
  float calm=1.-smoothstep(35.,202.,centerDist);
  vec3 n=texture2D(noiseTex,ws/507.1).rgb;
  vec3 fine=texture2D(noiseTex,diag(ws)/137.1).rgb;
  vec3 cloud=texture2D(noiseTex,ws*.00092+vec2(time*.0032,-time*.0025)).rgb;
  float wind=(n.g-.5)*10.+(fine.g-.5)*7.+(n.r-.5)*37.;
  float waterDist=reg.b*1.785714;
  float wallDist=reg.r;
  float pathDist=ways.r;
  float bushDist=ways.g;
  float rimDist=ways.b*1.42857;
  float side=smoothstep(-140.,140.,ws.x-ws.y+wind*5.);
  vec2 corner=ws.x<ws.y?vec2(0.,3840.):vec2(3840.,0.);
  float baseDist=length(ws-corner);
  float gate=1.-smoothstep(991.,1007.,baseDist);
  vec3 teamLight=mix(vec3(.105,.78,1.),vec3(1.,.355,.06),side);
  vec3 grass=mix(texture2D(grassTex,ws/311.).rgb*vec3(.91,.81,.71),texture2D(redTex,diag(ws)/352.).rgb*vec3(.76,.77,.83),side);
  grass*=.69+.53*n.r;
  vec3 soil=texture2D(dryTex,diag(ws)/287.).rgb*mix(vec3(.48,.69,.62),vec3(.63,.55,.49),side);
  float earthMix=.17+.66*smoothstep(-35.,21.,pathDist+wind*1.6);
  earthMix+=.17*smoothstep(.45,.93,n.r);
  vec3 albedo=mix(grass,soil,earthMix);
  vec2 straight=diag(ws);
  float onDiagonal=1.-smoothstep(162.,235.,abs(straight.x-2715.29));
  vec2 laneST=mix(ws,straight,step(.5,onDiagonal))/297.+vec2(.095,.16);
  vec3 slab=texture2D(slateTex,laneST).rgb;
  vec3 tile=slab*mix(vec3(.66,.80,.985),vec3(.963,.812,.832),side);
  float ln=reg.g-10.+wind*1.45+8.*(fine.r-.5);
  float lane=smoothstep(-17.,23.,ln)*(1.-smoothstep(.74,.87,n.b)*.38);
  vec3 erosion=mix(soil,grass,smoothstep(.12,.9,n.b));
  vec3 pavement=mix(tile*.926,erosion,.14+.49*smoothstep(.38,.81,n.r+.23*fine.g-.13));
  albedo=mix(albedo,pavement,lane);
  float span=abs(straight.x-2715.29);
  float sideA=abs(ws.x-350.),sideB=abs(ws.y-350.);
  float sideC=abs(ws.x-3490.),sideD=abs(ws.y-3490.);
  float edge=min(min(sideA,sideB),min(sideC,sideD));
  float road=min(span,edge);
  float bar=span<edge?straight.y:min(sideA,sideC)<min(sideB,sideD)?ws.y:ws.x;
  float seam=abs(road-94.);
  float track=lane*(1.-smoothstep(-21.,-4.,waterDist))*(1.-gate);
  float lineSide=span<edge?straight.x-2715.29:min(sideA,sideC)<min(sideB,sideD)?ws.x:ws.y;
  float panel=(bar+36.+step(0.,lineSide)*41.)/198.;
  float cuts=abs(fract(panel)-.5)*198.;
  float patina=smoothstep(.45,.69,n.r+.31*(fine.r-.5)+.28*(fine.b-.5));
  float damage=smoothstep(.43,.64,.5*n.b+.33*n.g+.17*fine.r);
  float openCut=1.-smoothstep(15.,37.,cuts+9.*(fine.r-.5)-damage*16.);
  float surviving=(1.-.83*openCut)*(1.-.62*patina);
  track*=surviving;
  float plates=1.-smoothstep(4.,12.,cuts);
  float key=smoothstep(50.,52.,cuts)*(1.-smoothstep(66.,69.,cuts));
  vec2 pin=vec2(road-94.,cuts-59.5);
  float boss=max(max(abs(pin.x),abs(pin.y)),dot(abs(pin),vec2(.7071)));
  float recessedBolt=stampLine(boss,7.15)*track;
  float outerKey=min(seam,max(0.,boss-3.56));
  float channel=stampLine(outerKey,6.8)*track;
  float trim=stampLine(abs(outerKey-5.96),.82)*track;
  float gilt=stampLine(outerKey,1.54)*track;
  float gentle=.926-.30*calm;
  float bolt=length(pin);
  float inset=stampLine(abs(bolt-4.93),.66);
  float lip=clamp(.49+.066*(pin.x+.72*pin.y)+.31*(n.r-.46),0.,1.);
  vec3 alloy=mix(vec3(.147,.086,.054),vec3(.604,.413,.268),lip);
  alloy=mix(alloy,vec3(.121,.246,.244),.67*patina);
  vec3 rivet=mix(vec3(.036,.058,.077),alloy,inset*.94);
  rivet=mix(rivet,1.19*alloy,.9*stampLine(bolt,2.));
  albedo=mix(albedo,vec3(.027,.052,.07),.76*channel*gentle);
  vec3 brass=mix(vec3(.392,.236,.124),vec3(.128,.211,.182),.81*patina);
  albedo=mix(albedo,brass,(.49*trim+.34*gilt)*gentle*(1.-.78*plates));
  albedo=mix(albedo,rivet,recessedBolt*gentle);
  float lintel=(.38+.48*lip+.12*fine.g)*(1.-.68*patina);
  float brassEdge=trim*(1.-.82*plates)*(1.-.65*recessedBolt)*gentle;
  albedo+=brassEdge*lintel*vec3(.18,.106,.041);
  albedo*=1.-channel*.115*gentle;
  float charge=pow(max(.0,cos(bar*.031-time*.52)),11.);
  totalEmissiveRadiance+=teamLight*gilt*(.013+.21*charge+.045*key)*(.86-.78*plates)*(1.-.81*recessedBolt)*(1.-.72*calm);
  float shoreline=smoothstep(-62.,-9.,waterDist+wind*.72);
  vec3 gravel=mix(texture2D(sandTex,(ws+n.gb*14.)/322.).rgb,texture2D(sandTex,diag(ws)/379.1).rgb,smoothstep(.22,.68,cloud.b));
  albedo=mix(albedo,mix(soil*1.19,gravel,smoothstep(-32.,2.,waterDist+wind*.93)),shoreline);
  albedo=mix(albedo,texture2D(rockTex,(ws+vec2(.34,-.62)*vEarth.y)/260.).rgb*mix(vec3(.54,.62,.63),vec3(.94,.48,.64),side),
     smoothstep(-4.,15.,wallDist+wind*.3));
  albedo=mix(albedo,vec3(.071,.039,.14)*(.7+.7*fine.r),.84*smoothstep(-8.,11.,bushDist+wind*.16));
  vec2 deckST=diag(ws)/324.;
  vec3 naval=texture2D(deckTex,deckST).rgb*.66*mix(vec3(.69,.86,1.),vec3(1.48,.88,.68),side);
  albedo=mix(albedo,naval,gate);
  vec2 course=mix(vec2(bar,edge),straight.yx,step(span,edge));
  vec2 wear=texture2D(noiseTex,course*vec2(.00571,.0244)).rg;
  float retreat=(1.-smoothstep(-23.,-2.,waterDist))*(1.-gate);
  float openWay=retreat*(1.-smoothstep(-6.,19.,wallDist));
  float inlay=track*(1.-smoothstep(-6.,19.,wallDist))*(1.-channel);
  float aggregate=dot(slab,vec3(.261,.628,.111));
  float grout=1.-smoothstep(.108,.21,aggregate);
  float scuffed=smoothstep(.247,.354,aggregate);
  float moss=smoothstep(.016,.078,slab.g-slab.b);
  float rake=(wear.g-.53)+.26*(wear.r-.5);
  float scratches=smoothstep(.142,.292,rake)*smoothstep(.53,.794,fine.g);
  float grain=clamp(1.16-.63*fwidth(course.y),.23,1.);
  float worn=(.132*(wear.r-.5)+grain*(.26*(wear.g-.54)+.156*scratches)+.207*scuffed-.24*grout-.021)*inlay;
  float chalk=smoothstep(.662,.837,fine.g+.34*(n.g-.54)+.284*(soil.b-.10));
  float shoulder=(1.-track)*smoothstep(-35.,6.,pathDist+wind)*openWay;
  float grit=.32*(fine.g-.524)+.17*chalk-.113*smoothstep(.58,.792,fine.r+.35*(n.r-.51));
  float friction=gate*clamp((naval.b-.105)*.74+.086*(fine.g-.5),-.09,.18);
  float stoneShade=retreat*smoothstep(-4.,19.,wallDist)*(.18*(fine.g-.54)+.17*(n.r-.51)+.129*chalk);
  albedo*=clamp(1.+(1.-calm*.46)*(worn+grit*shoulder+friction+stoneShade),.61,1.45);
  albedo*=mix(vec3(1.),vec3(.803,1.06,.821),inlay*moss);
  albedo+=vec3(.072,.052,.026)*inlay*smoothstep(.062,.181,slab.r-slab.b);
  float bump=inlay*(clamp(aggregate,.056,.34)*1.38+grain*.059*rake)+.06*grit*shoulder+.147*friction-.126*channel+.089*trim;
  float south=step(3840.,ws.x+ws.y);
  vec2 bend=diag(ws-mix(vec2(476.),vec2(3364.),south));
  float reach=length(bend);
  float stoneAA=clamp(length(fwidth(ws))*.63,.48,3.5);
  if(reach<121.){
    vec2 p=bend*(1.-2.*south);
    float a=atan(p.y,p.x+.0001);
    float leaves=abs(cos(4.*a));
    float spoke=abs(sin(16.*a))*reach*.0625;
    float border=min(abs(reach-93.),abs(reach-101.));
    float rose=abs(reach-43.-27.*leaves*leaves*leaves*leaves);
    float tooth=max(spoke,abs(reach-83.)-5.);
    float arc=max(reach-39.,30.-length(p-vec2(9.,13.)));
    float emblem=mix(arc,abs(reach-28.)-3.,south);
    float pattern=min(min(border,tooth),min(rose,abs(emblem)));
    float line=1.-smoothstep(.84,1.52+stoneAA,pattern);
    float groove=1.-smoothstep(2.,3.7+stoneAA,pattern);
    float gold=clamp(.52+.63*fine.g+.41*(n.r-.52),.25,1.);
    float wornMetal=(.45+.34*gold)*(1.-smoothstep(99.,109.,reach))*openWay*(1.-.38*calm);
    vec3 crest=mix(vec3(.322,.429,.49),vec3(.52,.289,.102),south)*gold;
    albedo=mix(albedo,albedo*.43,groove*wornMetal);
    albedo=mix(albedo,crest,(line+.21*(1.-smoothstep(-2.,2.,emblem))*(1.-line))*wornMetal);
    bump+=wornMetal*(line*.097-groove*.13);
  }
  vec2 rel=ws-mix(vec2(495.,3345.),vec2(3345.,495.),step(.5,side));
  vec2 cityRot=diag(rel);
  float rx=length(rel);
  float re=min(abs(rel.x),abs(rel.y));
  float edges=min(re,min(abs(cityRot.x),abs(cityRot.y)));
  float conduit=min(abs(rx-152.),min(abs(rx-275.),min(abs(rx-360.),edges)));
  float recessed=stampLine(conduit,6.4)*gate;
  float bevel=stampLine(abs(conduit-6.15),.95)*gate;
  float baseLine=stampLine(abs(baseDist-980.),3.);
  float plaza=mix(.92,.50,calm);
  albedo=mix(albedo,vec3(.022,.036,.057),recessed*.64*plaza);
  albedo=mix(albedo,vec3(.382,.247,.146),(bevel*.38+baseLine*.46)*plaza);
  float electric=stampLine(conduit,1.4)*gate;
  float live=.053+.25*pow(max(0.,cos(.049*rx-1.58*time)),13.);
  float lightGutter=exp(-.095*conduit)*gate;
  totalEmissiveRadiance+=teamLight*(electric*live+lightGutter*.047+baseLine*.17)*plaza;
  albedo*=.51+.49*ir.r;
  vec3 biolum=ir.g*vec3(.015,.238,.41)+ir.b*vec3(.4,.081,.008);
  totalEmissiveRadiance+=biolum*(.39+.35*n.g+.06*cos(time*2.+fine.g*5.))*(.4+.6*ir.r);
  float caustic=.08+.09*sin(time+cloud.r*8.);
  float dapple=(.62+.38*smoothstep(.07,.68,cloud.r))*(.76+.24*smoothstep(.1,.68,n.b+caustic));
  float boundary=smoothstep(-127.,12.,rimDist);
  float west=sin(.0045*ws.x+1.1*cos(.007*ws.y))+.44*cos(.0061*ws.y)+.3*sin(.017*ws.y+.0071*ws.x);
  float sun=smoothstep(-1.37,1.24,west+.61*lane+.41*(cloud.g-.56));
  float shafts=smoothstep(.14,.84,.51*n.r+.31*canopy.r+.31*cloud.r);
  vec3 shade=mix(vec3(.58,.705,.904),vec3(1.162,1.063,.965),.59*sun+.41*shafts);
  shade*=mix(vec3(1.),vec3(.562,.674,.797),.76*canopy.g);
  shade*=1.-.124*canopy.b;
  float outer=smoothstep(730.,1590.,abs(straight.x-2715.29));
  vec3 skylight=mix(vec3(.89,1.055,1.108),vec3(1.156,1.037,.927),south);
  shade*=mix(vec3(1.),skylight,outer);
  float glade=smoothstep(.447,.65,.46*cloud.r+.28*canopy.r+.23*n.b+.095*fine.r);
  float pathLight=mix(.085,.25,1.-lane)*(1.-.81*gate)*(1.-.61*calm);
  shade*=mix(vec3(1.),mix(vec3(.65,.79,.997),vec3(1.46,1.22,.964),glade),pathLight);
  float rootShade=smoothstep(-44.,9.,max(wallDist,bushDist)+wind*.32)*(1.-gate);
  shade*=mix(vec3(1.),vec3(.704,.795,.947),rootShade);
  float lipLight=clamp(.47*dFdy(aggregate)-.68*dFdx(aggregate),-.115,.115);
  float paver=lane*openWay*(1.-.51*calm)*(1.-channel);
  albedo*=1.+paver*(1.36*lipLight-.108*grout+.047*scuffed);
  albedo*=mix(vec3(1.),vec3(.83,.876,.935),gate*recessed);
  albedo+=gate*bevel*(.51+.49*n.g)*vec3(.086,.059,.023);
  albedo*=shade*(.39+.61*boundary)*(.596+.477*dapple);
  // Subtle PoE2 dark-fantasy mood grading while preserving full readability
  albedo=mix(vec3(dot(albedo,vec3(.248,.678,.074))),albedo,0.92)*0.78;
  diffuseColor.rgb=albedo*(1.-.145*calm);
`;

const TERRAIN_NORMAL_GLSL = `
  vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
  vec3 ax=cross(dy,normal),ay=cross(normal,dx);
  float det=dot(dx,ax);
  vec3 lift=sign(det)*(dFdx(bump)*ax+dFdy(bump)*ay);
  normal=normalize(normal*max(.00001,abs(det))+.62*lift);
`;

const TERRAIN_OPAQUE_GLSL = `
  outgoingLight+=vec3(.006,.012,.026)*(.75+.75*cloud.r);
  float drop=clamp((-vEarth.y-6.)*.008,0.,1.);
  outgoingLight=mix(outgoingLight,vec3(.014,.026,.052)+cloud.r*vec3(.01,.012,.018),drop);
  outgoingLight*=1.+.016*calm;
`;

const WATER_VERT_GLSL = `
varying vec3 vBank;
void main(){
  vBank=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
`;

const WATER_FRAG_GLSL = `
varying vec3 vBank;
uniform float palma;
uniform sampler2D geoTex,noiseTex,irrTex;
uniform float time;
uniform vec4 wake[10];
float pulse(float r,float b,float d){return (1.-smoothstep(b,b+d,abs(r)));}
void main(){
  vec2 p=vBank.xz;
  vec2 tc=p/3840.;
  float sd=(texture2D(geoTex,tc).b*255.-128.)*1.785714;
  vec2 water=vec2(p.x-p.y,p.x+p.y)*.707107;
  vec4 wind=texture2D(noiseTex,water/422.+vec2(0.,-.025*time));
  float f=time;
  float coast=sd+(wind.g-.5)*6.+1.75*sin(water.y*.145+f*2.4+wind.r);
  if(coast<0.)discard;
  float depth=smoothstep(.0,99.,sd);
  vec3 occlusion=texture2D(irrTex,tc).rgb;
  float river=1.-abs(fract((water.y+wind.r*33.-f*9.)*.007)*2.-1.);
  vec2 shift=vec2(.016,-.071)*f;
  vec4 flow=texture2D(noiseTex,(water*vec2(.72,1.4)+wind.rg*20.)/210.+shift);
  vec4 flow2=texture2D(noiseTex,(p*vec2(.65,1.65)+wind.bg*14.)/141.-shift*.39);
  vec2 ripple=(vec2(flow.g,flow2.g)*.58+flow.rb*.42-.5);
  float crest=0.;
  for(int i=0;i<10;++i){
    float age=f-wake[i].z;
    vec2 delta=p-wake[i].xy;
    if(age>=0.&&age<1.34&&dot(delta,delta)<13400.){
      float rad=length(delta);
      float band=rad-(.12+age)*54.*wake[i].w;
      float mag=smoothstep(0.,.10,age)*(1.-smoothstep(.2,1.34,age))*min(1.,wake[i].w*1.12);
      crest+=mag*(pulse(band,.65,1.3)+pulse(band+6.,.25,1.1)*.34)*(.53+.82*flow2.r);
      ripple+=mag*delta/max(1.,rad)*pulse(band,1.,6.)*.54;
    }
  }
  vec3 caust=texture2D(noiseTex,p/135.+ripple*.069).rgb;
  float br=smoothstep(.35,.97,wind.r);
  float drift=smoothstep(.27,.74,wind.b+.36*(flow2.r-.5));
  vec3 bottom=mix(vec3(.016,.148,.166),vec3(.008,.024,.068),depth);
  bottom+=vec3(.002,.015,.024)*(flow.r+river*.37+wind.g*.44);
  bottom+=vec3(.003,.018,.021)*(br*.69+drift*.42);
  vec3 col=bottom;
  col+=vec3(.003,.021,.027)*br*(1.-depth);
  float breeze=sin(water.x*.103+wind.g*6.+time*.97)+cos(water.x*.16-water.y*.046-.87*time+flow.g*4.);
  float silvers=smoothstep(1.44,1.96,breeze+.27*(flow2.r-.5))*smoothstep(.57,.87,wind.g+.46*flow.r);
  col+=vec3(.009,.039,.056)*silvers;
  float plateMask=1.-smoothstep(79.,177.,abs(water.y-2715.29));
  vec2 compass=vec2(water.x,water.y-2715.29)+ripple*3.74;
  float radius=length(compass);
  float axis=abs(compass.y);
  float w=clamp(fwidth(radius),.68,3.);
  float u=atan(compass.x,compass.y);
  float floorZone=(1.-smoothstep(100.,113.,axis))*(1.-smoothstep(192.,254.,abs(compass.x)));
  if(radius<154.||floorZone>.0) {
    vec2 pnt=abs(compass);
    float circle=min(abs(radius-95.),abs(radius-126.));
    float cut=abs(sin(u*12.))*.08333*radius;
    float border=min(abs(axis-88.),abs(axis-99.));
    float stripes=abs(fract((compass.x+36.)/51.)-.5)*51.;
    float plane=max(floorZone,1.-smoothstep(124.,135.,radius));
    float star=abs(cos(u*4.));
    float etch=abs(radius-(23.+47.*pow(star,6.)));
    float petal=pow(star,6.)*(1.-smoothstep(29.,72.,radius));
    float crown=pulse(cut,1.4,w)*smoothstep(95.,100.,radius)*(1.-smoothstep(116.,120.,radius));
    float curb=pulse(border,2.,w)*smoothstep(110.,140.,radius);
    float bronze=max(max(pulse(circle,1.9,w),curb),max(crown,pulse(etch,1.2,w)));
    float laid=pulse(stripes,.9,w)*smoothstep(128.,135.,radius);
    float seam=max(max(pulse(circle,5.5,w),pulse(border,5.,w)*smoothstep(110.,140.,radius)),laid);
    vec3 stone=mix(vec3(.021,.063,.105),vec3(.077,.139,.186),.4*flow.r+.55*wind.g);
    float burnish=smoothstep(.18,.86,flow.g+.28*flow2.r-.08);
    vec3 alloy=mix(vec3(.142,.079,.058),vec3(.483,.288,.121),burnish);
    float dialEdge=pulse(abs(circle-1.9),.23,.88*w)*smoothstep(.19,.86,wind.g+.59*flow.r);
    float ridge=pulse(abs(radius-111.)-1.,.17,w)*(.3+.7*burnish);
    float diamond=abs(radius-110.)+.82*min(pnt.x,pnt.y);
    float gem=pulse(diamond,5.1,w);
    float setting=pulse(diamond-6.6,1.4,w);
    bronze=max(bronze,setting);
    col=mix(col,mix(stone,alloy,bronze)*(.98-.42*seam*(1.-bronze)),.44*plane);
    float solar=pulse(radius-82.,.99,w)*smoothstep(.14,.84,cos(u*4.-time*.62));
    col+=vec3(.035,.343,.553)*(petal*.195+solar*.17+pulse(radius-14.,1.,1.6)*.27);
    col+=vec3(.068,.057,.047)*plane*bronze*.23;
    col+=vec3(.143,.108,.052)*plane*(.52*dialEdge+.32*ridge);
    col=mix(col,vec3(.027,.217,.264)*(.73+.54*burnish),.86*gem);
    col+=vec3(.113,.246,.248)*gem*(1.-smoothstep(.4,4.8,diamond));
  }
  float glint=smoothstep(.77,.9,.45*flow.g+.55*flow2.g)*smoothstep(.25,.67,wind.r);
  float shimmer=pow(clamp(.64*flow.r+.36*flow2.b,0.,1.),8.);
  float rim=pulse(coast-2.8,1.3,2.6)*(.28+.72*wind.r)+pulse(coast-10.-3.*sin(flow.g+f),.45,1.)*smoothstep(.39,.73,wind.r)*.4;
  float strands=pulse(abs(flow.g-flow2.r),.012,.050)*smoothstep(.47,.71,caust.r);
  float lace=pulse(caust.b-.49+.25*(flow.r-.5),.005,.046);
  float weave=max(strands,lace*smoothstep(.41,.65,caust.g));
  col+=vec3(.064,.249,.274)*(1.-depth)*weave*.33;
  float shoal=1.-smoothstep(9.,62.,coast);
  float shelf=coast-5.6-2.8*(flow.g-.5)-1.1*(wind.b-.5);
  float driftEdge=smoothstep(.32,.67,.57*wind.g+.43*flow.r);
  float foam=pulse(shelf,.54,1.65)*(.19+.81*driftEdge)
      +pulse(shelf-6.4-4.8*flow2.g,.38,1.37)*.47*driftEdge;
  col*=1.-.19*shoal*pulse(shelf+2.,1.3,3.3);
  col+=vec3(.16,.315,.321)*foam*shoal;
  col+=vec3(.009,.041,.052)*weave*(.19+.81*shoal);
  float sunFleck=pulse(flow2.g+.29*flow.g-.68,.007,.038)*silvers;
  col+=vec3(.193,.254,.26)*sunFleck*depth*(1.-.73*plateMask);
  col*=mix(vec3(.89,.976,.96),vec3(1.033,1.02,1.05),drift);
  col*=.49+.51*occlusion.r;
  float glimmer=glint*.85+shimmer*.119;
  col+=vec3(.124,.421,.497)*(rim*(.52+.42*silvers)+.79*crest)+vec3(.73,1.07,1.31)*glimmer*(1.-.56*plateMask);
  col+=vec3(.031,.232,.348)*pow(1.-min(1.,occlusion.r),2.1)*.24;
  float density=mix(.535,.942-.088*plateMask,smoothstep(3.,26.,coast));
  gl_FragColor=vec4(col,clamp(density+.21*rim+.29*crest+glint,.0,1.)*smoothstep(-1.,3.,coast));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const ARBOR_VERT_GLSL = `
  vec4 stage=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    stage=instanceMatrix*stage;
  #endif
  vec3 site=(modelMatrix*stage).xyz;
  vec3 movement=vec3(0.);
  float stem=finish.y*(1./15.);
  #if defined(CROWN) || defined(VERGE)
    vec2 rootSpace=site.xz;
    float u=.052*site.x-.026*site.z;
    float breeze=sin(sunTime*1.47+site.x*.012-site.z*.019)+.5*sin(sunTime*2.43+site.y*.026+site.x*.015);
    float leaf=sin(sunTime*4.2+u+site.y*.033);
    #ifdef CROWN
      movement=vec3(.87*breeze,.23*sin(.53*u+sunTime),-.74*breeze)*smoothstep(-6.,158.,site.y);
      movement+=stem*vec3(.5*leaf,.21*leaf,.51*cos(sunTime*3.6+u+site.y*.043));
    #else
      movement=stem*vec3(.64*breeze+.32*leaf,.17*leaf,-.46*breeze);
    #endif
    #ifdef USE_INSTANCING
      mat3 basis=mat3(instanceMatrix);
      transformed+=vec3(dot(movement,basis[0]),dot(movement,basis[1]),dot(movement,basis[2])) /
        max(vec3(.0001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
    #endif
    site+=movement;
  #endif
  vChart=uv;
  vLayer=vec3(finish.x,stem,finish.z*finish.z*(2.30/225.));
  vDistrict=site;
`;

const ARBOR_COLOR_GLSL = `
  float kind=vLayer.x;
  float shine=vLayer.z;
  vec2 ws=vDistrict.xz;
  vec2 brush=(ws+vDistrict.y*vec2(.445,-.643));
  vec3 mist=texture2D(windMap,ws*.00079+vec2(.19+sunTime*.0023,-sunTime*.0019)).rgb;
  vec3 ir=texture2D(irrTex,ws/3840.).rgb;
  vec3 local=texture2D(windMap,brush*.00721).rgb;
  vec4 stipple=texture2D(windMap,brush*.03456);
  float direct=smoothstep(.21,.754,mist.r+.37*(local.r-.5));
  vec3 c=diffuseColor.rgb;
  #ifdef CROWN
    if(kind>.5&&kind<2.5){
      float x=vChart.x-.5;
      float h=abs(x),v=vChart.y;
      float drive=1.-smoothstep(.038,.175,fwidth(v)+.36*fwidth(x));
      float side=step(0.,x);
      float r=clamp(v*(1.-v)*4.,0.,1.);
      float edge=abs(fract(7.*(v-h*(.71+.36*v))+side*.43)-.47);
      float veins=abs(fract((v-.42*h)*9.+.35*side)-.55);
      float mid=1.-smoothstep(.003,.051,h);
      float tooth=kind<1.5?1.-smoothstep(.18,.443,edge):1.-smoothstep(.01,.138,veins);
      float shape=kind<1.5?.443*pow(r,.723):.427*pow(r,.714)*(1.18-.38*v);
      float notch=kind<1.5?.61:.103;
      if(h>max(.043,shape*mix(1.,1.-notch*(1.-tooth),drive)))discard;
      float amber=smoothstep(.474,.841,.19*v+.637*local.r+.175*stipple.g);
      c*=mix(vec3(.79,.91,1.16),vec3(1.25,1.096,.811),amber);
      c*=(.69+.35*v+.39*local.g)*mix(1.,.85+.34*tooth+.37*mid,drive);
      c+=drive*(.012*mid+.009*tooth);
    }else if(kind<.5){
      float bark=texture2D(windMap,vChart*vec2(.55,.072)).g;
      float grain=sin(65.*vChart.x+local.g*9.+stipple.r)*.084;
      c*=.65+.57*bark+.183*stipple.r+grain;
      c=mix(c,vec3(.044,.091,.05),.68*smoothstep(.58,.782,local.g));
    }
  #endif
  #ifdef VERGE
    c*=mix(vec3(.67,.79,.98),vec3(1.19,1.13,.97),local.r);
    c*=.66+.357*stipple.g+.324*vLayer.y;
  #endif
  #ifdef CLIFF
    float mineral=step(3.56,kind)*step(kind,4.55);
    float facet=dot(vDistrict,vec3(.23,1.,-.12))*.42+local.g*4.+local.r;
    float seam=abs(fract(facet*.173)-.5);
    float vein=1.-smoothstep(.006,.041+fwidth(facet)*.16,seam);
    float lichen=smoothstep(.55,.724,local.g+.32*(stipple.r-.48));
    c*=.73+.46*stipple.r+.25*(local.g-.41)+.133*mineral*cos(facet);
    c*=1.-.34*vein*mineral;
    c=mix(c,vec3(.091,.13,.068)*(.72+.68*stipple.r),mineral*lichen*.64);
    float fluorite=smoothstep(6.48,6.99,kind);
    float growth=.5+.5*sin(.83*vDistrict.y+1.7*local.g+.7*cos(.13*ws.x-.21*ws.y));
    c*=mix(vec3(1.),vec3(.54,.695,.895)*(.66+.25*stipple.r+.28*growth),fluorite);
  #endif
  #ifdef CIVIC
    float brass=1.-smoothstep(.1,.48,abs(kind-9.));
    float glass=1.-smoothstep(.13,.62,abs(kind-8.));
    float burnish=smoothstep(.56,.73,local.r+.43*(stipple.g-.43));
    vec2 q=ws+vDistrict.y*vec2(.467,.396);
    float fine=sin(q.x*2.44+q.y*1.23+local.g*6.6);
    float etch=(.035+.026*fine)*(1.-smoothstep(.072,1.46,fwidth(q.x)));
    c*=.791+.265*stipple.g+.19*local.r+etch;
    c=mix(c,c*vec3(.24,.56,.59)+vec3(.02,.063,.063),brass*burnish*.64);
    c+=brass*.025*vec3(1.,.59,.22)*direct;
    c*=1.-.32*glass*smoothstep(.24,1.25,shine);
  #endif
  c*=mix(vec3(.68,.79,.98),vec3(1.13,1.036,.942),direct);
  float footing=smoothstep(-1.,26.,vDistrict.y);
  c*=mix(.795+.16*ir.r,1.,footing);
  diffuseColor.rgb=c*0.84;
`;

const ARBOR_METAL_GLSL = `
  float metal=smoothstep(8.3,8.95,kind);
  float ceramic=smoothstep(6.4,7.22,kind);
  metalnessFactor=.016+.477*metal+.196*ceramic;
  roughnessFactor=.859-.39*ceramic-.069*metal+.084*(stipple.g-.5);
`;

const ARBOR_OPAQUE_GLSL = `
  vec3 direction=normalize(vViewPosition);
  float fringe=1.-clamp(dot(normal,direction),.0,1.);
  float facing=dot(normal,vec3(-.563,.774,.291));
  float wash=smoothstep(-.14,.21,facing);
  float cap=smoothstep(.59,.78,facing);
  float edgeTint=smoothstep(.58,.87,fringe);
  float reliefLight=(.64+.36*direct)*footing;
  vec3 paintTone=mix(vec3(.686,.802,.984),vec3(1.024,1.016,.987),wash);
  paintTone+=cap*vec3(.175,.117,.042);
  #if defined(CROWN) || defined(VERGE)
    float summer=smoothstep(.31,.75,.68*local.r+.25*mist.r+.18*vLayer.y);
    float greenLeaf=smoothstep(.0,.072,c.g-c.r*.97);
    vec3 root=mix(vec3(.785,.935,1.055),vec3(1.193,1.096,.851),summer);
    paintTone*=mix(vec3(1.),root,greenLeaf);
    float canopyShade=mix(.64,1.,smoothstep(1.,47.,vDistrict.y));
    outgoingLight*=mix(vec3(1.),paintTone,.52*canopyShade);
    outgoingLight+=diffuseColor.rgb*vec3(.153,.098,.042)*cap*summer;
    outgoingLight*=1.-.087*edgeTint*(1.-cap);
    outgoingLight+=vec3(.016,.026,.038)*fringe*fringe;
  #else
    outgoingLight*=mix(vec3(1.),paintTone,.70);
    vec3 rimPaint=mix(vec3(.023,.057,.093),vec3(.177,.124,.061),wash);
    outgoingLight+=rimPaint*edgeTint*reliefLight;
    outgoingLight*=1.-.229*edgeTint*(1.-wash);
  #endif
  outgoingLight+=diffuseColor.rgb*(vec3(.056,.096,.152)*(.38+.66*footing));
  float heightFog=smoothstep(9.,681.,-vDistrict.y);
  outgoingLight=mix(outgoingLight,vec3(.04,.07,.12)+vec3(.04,.025,.018)*mist.r,heightFog*.92);
`;

function createArborMaterial(groupKind, sharedUniforms) {
  const isTree = groupKind === 'tree';
  const isVerge = groupKind === 'lawn' || groupKind === 'sylvan';
  const isDouble = isTree || isVerge || groupKind === 'mineral';
  const opts = { vertexColors: true, side: isDouble ? THREE.DoubleSide : THREE.FrontSide };
  const mat = isDouble ? new THREE.MeshLambertMaterial(opts) : new THREE.MeshStandardMaterial(opts);
  const define = isTree
    ? '#define CROWN'
    : isVerge
      ? `#define VERGE${groupKind === 'lawn' ? '\n#define LAWN' : ''}`
      : isDouble
        ? '#define CLIFF'
        : '#define CIVIC';
  mat.name = `District ${groupKind}`;
  mat.customProgramCacheKey = () => `poe2-arbor-${groupKind}`;
  mat.shadowSide = isDouble ? THREE.DoubleSide : THREE.BackSide;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedUniforms);
    const header = `${define}\nvarying vec3 vDistrict,vLayer;\nvarying vec2 vChart;\nuniform float sunTime;\n`;
    shader.vertexShader = `${header}attribute vec3 finish;\n` +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${ARBOR_VERT_GLSL}`);
    shader.fragmentShader = `${header}uniform sampler2D irrTex, windMap;\n` +
      shader.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>\n${ARBOR_COLOR_GLSL}`)
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${ARBOR_METAL_GLSL}`)
        .replace('#include <opaque_fragment>', `${ARBOR_OPAQUE_GLSL}\n#include <opaque_fragment>`);
  };
  return mat;
}

async function decodeArborBinary(name) {
  const buf = await gunzip(await fetchBuffer(`art/arbor/${name}.bin.gz`));
  const headerLen = new DataView(buf).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, headerLen)));
  return { header, bytes: buf, start: 4 + headerLen };
}

async function loadArborDistrict() {
  const [districtRaw, plotsRaw] = await Promise.all([
    decodeArborBinary('district'),
    decodeArborBinary('plots'),
    MeshoptDecoder.ready,
  ]);
  const plotsView = new DataView(plotsRaw.bytes);
  const plots = {};
  let pOff = plotsRaw.start;
  for (const [key, count] of Object.entries(plotsRaw.header.place)) {
    const arr = (plots[key] = new Array(count));
    for (let i = 0; i < count; i++, pOff += 14) {
      arr[i] = [
        plotsView.getInt16(pOff, true) * 0.25,
        plotsView.getInt16(pOff + 4, true) * 0.125,
        plotsView.getInt16(pOff + 2, true) * 0.25,
        plotsView.getUint16(pOff + 6, true) * 0.0625,
        plotsView.getInt16(pOff + 8, true) / 4096,
        plotsView.getUint8(pOff + 10) * 0.01,
        plotsView.getUint8(pOff + 11) * 0.01,
        plotsView.getUint8(pOff + 12) * 0.01,
        plotsView.getInt8(pOff + 13) * 0.005,
      ];
    }
  }

  let off = districtRaw.start;
  const slice = (len) => {
    const u8 = new Uint8Array(districtRaw.bytes, off, len);
    off += len;
    return u8;
  };
  const pieces = new Map();
  let t0 = performance.now();
  for (const [key, info] of Object.entries(districtRaw.header)) {
    const { n: vertCount, u: unitScale, group } = info;
    const raw = new Uint8Array(vertCount * 16);
    const i16 = new Int16Array(raw.buffer);
    const i8 = new Int8Array(raw.buffer);
    MeshoptDecoder.decodeVertexBuffer(raw, vertCount, 16, slice(info.v));
    const pos = new Float32Array(vertCount * 3);
    const norm = new Int8Array(vertCount * 3);
    const colLin = new Float32Array(vertCount * 3);
    const fin = new Uint8Array(vertCount * 3);
    const uv = new Uint8Array(vertCount * 2);
    for (let i = 0, b = 0; i < vertCount; i++, b += 16) {
      const t = i * 3;
      for (let k = 0; k < 3; k++) {
        pos[t + k] = i16[i * 8 + k] * unitScale;
        norm[t + k] = i8[b + 6 + k] * 2;
        const c8 = raw[b + 9 + k] * 2;
        colLin[t + k] = (c8 / 254) ** 2;
      }
      fin[t] = raw[b + 12];
      fin[t + 1] = raw[b + 13] & 15;
      fin[t + 2] = raw[b + 13] >> 4;
      uv[i * 2] = raw[b + 14];
      uv[i * 2 + 1] = raw[b + 15];
    }
    const decodeIdx = (count, len) => {
      const idx = new Uint16Array(count);
      MeshoptDecoder.decodeIndexBuffer(new Uint8Array(idx.buffer), count, 2, slice(len));
      return new THREE.BufferAttribute(idx, 1);
    };
    const nearGeo = new THREE.BufferGeometry();
    nearGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3, false));
    nearGeo.setAttribute('normal', new THREE.BufferAttribute(norm, 3, true));
    nearGeo.setAttribute('color', new THREE.BufferAttribute(colLin, 3, false));
    nearGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    nearGeo.setAttribute('finish', new THREE.BufferAttribute(fin, 3, false));
    nearGeo.setIndex(decodeIdx(info.n1, info.i));
    nearGeo.computeBoundingBox();
    nearGeo.computeBoundingSphere();

    const farGeo = new THREE.BufferGeometry();
    for (const [ak, av] of Object.entries(nearGeo.attributes)) farGeo.setAttribute(ak, av);
    farGeo.boundingBox = nearGeo.boundingBox;
    farGeo.boundingSphere = nearGeo.boundingSphere;
    farGeo.setIndex(decodeIdx(info.n2, info.l));

    pieces.set(key, { mesh: nearGeo, far: farGeo, group });
    if (performance.now() - t0 > 18) {
      await new Promise((r) => setTimeout(r, 0));
      t0 = performance.now();
    }
  }
  return { pieces, plots, climate: plotsRaw.header.climate };
}

class ArborLayer {
  constructor(district, sharedUniforms) {
    this.group = new THREE.Group();
    this.group.name = 'Aster Reach • Arbor';
    this.beds = [];
    this.frustum = new THREE.Frustum();
    this.clip = new THREE.Matrix4();
    this.sphere = new THREE.Sphere();
    this.lastClip = new THREE.Matrix4();
    this.hasUpdated = false;

    const mats = new Map();
    const dummy = new THREE.Object3D();
    const center = new THREE.Vector3();
    const box = new THREE.Box3();
    const color = new THREE.Color();

    for (const [key, list] of Object.entries(district.plots)) {
      const piece = district.pieces.get(key);
      if (!piece || !list.length) continue;
      const grp = piece.group;
      if (!mats.has(grp)) mats.set(grp, createArborMaterial(grp, sharedUniforms));
      const mat = mats.get(grp);

      const bounds = new Float32Array(4 * list.length);
      const transforms = new Float32Array(16 * list.length);
      const tones = new Float32Array(3 * list.length);
      const makeInst = (geo) => {
        const mesh = new THREE.InstancedMesh(geo, mat, list.length);
        mesh.name = `${key}`;
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        mesh.castShadow = grp !== 'lawn' && !/Seat$|Spring$|Drum|Terrace|Hearth|Tenement|Pinnacle|Needle|Aqueduct|Rosette/.test(key);
        mesh.receiveShadow = true;
        mesh.setColorAt(0, color);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
        mesh.count = 0;
        this.group.add(mesh);
        return mesh;
      };
      const near = makeInst(piece.mesh);
      const far = makeInst(piece.far);

      const cellsMap = new Map();
      const bs = piece.mesh.boundingSphere;
      const cellSpan = list.length < 50 ? 1260 : 396;
      for (const item of list) {
        const cid = Math.floor(item[0] / cellSpan) + Math.floor(item[2] / cellSpan) * 1024;
        let bucket = cellsMap.get(cid);
        if (!bucket) cellsMap.set(cid, (bucket = []));
        bucket.push(item);
      }

      let idx = 0;
      const cells = [];
      for (const bucket of cellsMap.values()) {
        const start = idx;
        box.makeEmpty();
        let maxR = 0;
        for (const [x, y, z, s, yaw, sx, sz, tone, tilt] of bucket) {
          dummy.position.set(x, y, z);
          dummy.scale.set(s * sx, s, s * sz);
          dummy.rotation.set(0, yaw, -tilt, 'YXZ');
          dummy.updateMatrix();
          dummy.matrix.toArray(transforms, idx * 16);
          center.copy(bs.center).applyMatrix4(dummy.matrix);
          center.toArray(bounds, idx * 4);
          const rad = bs.radius * s * Math.max(1, sx, sz) + 3;
          bounds[idx * 4 + 3] = rad;
          box.expandByPoint(center);
          if (rad > maxR) maxR = rad;
          const d = tone - 1;
          tones[idx * 3] = tone * (1 + 0.59 * d);
          tones[idx * 3 + 1] = tone;
          tones[idx * 3 + 2] = tone * (1 - 0.63 * d);
          idx++;
        }
        const cellSphere = box.getBoundingSphere(new THREE.Sphere());
        cellSphere.radius += maxR;
        cells.push({ a: start, b: idx, sphere: cellSphere });
      }
      this.beds.push({ key, near, far, transforms, bounds, tones, cells, group: grp });
    }
  }

  populateAll() {
    for (const bed of this.beds) {
      const { near, far, transforms, tones } = bed;
      const count = transforms.length / 16;
      far.instanceMatrix.array.set(transforms);
      far.instanceColor.array.set(tones);
      far.count = count;
      far.visible = count > 0;
      far.instanceMatrix.needsUpdate = true;
      far.instanceColor.needsUpdate = true;
      near.count = 0;
      near.visible = false;
    }
  }

  cull(camera) {
    if (!camera) {
      if (!this.hasUpdated) {
        this.populateAll();
        this.hasUpdated = true;
      }
      return;
    }
    this.clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (this.hasUpdated && this.lastClip.equals(this.clip)) return;
    this.lastClip.copy(this.clip);
    this.hasUpdated = true;
    this.frustum.setFromProjectionMatrix(this.clip);

    const camPos = camera.position;
    const projY = camera.projectionMatrix.elements[5] || 1.5;
    const sp = this.sphere;
    for (const bed of this.beds) {
      const { key, near, far, bounds, transforms, tones, cells, group } = bed;
      near.count = 0;
      far.count = 0;
      const isDrum = key === 'Drum';
      const isLawn = group === 'lawn';
      const minScreen = isLawn ? 0.006 : 0.0095;
      const lodSwitch = isLawn ? 0.025 : group === 'tree' ? 0.15 : group === 'sylvan' ? 0.064 : group === 'mineral' ? 0.123 : 0.224;
      for (const cell of cells) {
        if (!this.frustum.intersectsSphere(cell.sphere)) continue;
        for (let i = cell.a; i < cell.b; i++) {
          const b4 = i * 4;
          sp.center.fromArray(bounds, b4);
          sp.radius = bounds[b4 + 3];
          if (!this.frustum.intersectsSphere(sp)) continue;
          const screen = ((sp.radius - 3) * projY) / Math.max(1, camPos.distanceTo(sp.center));
          if (screen < minScreen) continue;
          const dst = isDrum || screen < lodSwitch ? far : near;
          const c = dst.count++;
          const mArr = dst.instanceMatrix.array;
          const cArr = dst.instanceColor.array;
          const mOff = i * 16;
          const dOff = c * 16;
          for (let k = 0; k < 16; k++) mArr[dOff + k] = transforms[mOff + k];
          const tOff = i * 3;
          const dtOff = c * 3;
          cArr[dtOff] = tones[tOff];
          cArr[dtOff + 1] = tones[tOff + 1];
          cArr[dtOff + 2] = tones[tOff + 2];
        }
      }
      for (const m of [near, far]) {
        m.visible = m.count > 0;
        if (m.visible) {
          m.instanceMatrix.clearUpdateRanges();
          m.instanceMatrix.addUpdateRange(0, m.count * 16);
          m.instanceMatrix.needsUpdate = true;
          m.instanceColor.clearUpdateRanges();
          m.instanceColor.addUpdateRange(0, m.count * 3);
          m.instanceColor.needsUpdate = true;
        }
      }
    }
  }
}

export async function buildArenaWorld(scene, renderer) {
  const worldGroup = new THREE.Group();
  worldGroup.name = 'Aster Reach • PoE2 World';

  if (renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }

  // Atmospheric dark-fantasy lighting tuned for Starglade's painted materials
  scene.background = new THREE.Color(0x0b121e);
  scene.fog = new THREE.FogExp2(0x0d1524, 0.00038);

  const sunOffset = new THREE.Vector3(-453, 602, 276);
  const sun = new THREE.DirectionalLight(0xffddb8, 2.05);
  sun.castShadow = true;
  sun.position.set(1920 + sunOffset.x, sunOffset.y, 1920 + sunOffset.z);
  sun.target.position.set(1920, 0, 1920);
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.camera.left = -520;
  sun.shadow.camera.right = 520;
  sun.shadow.camera.top = 520;
  sun.shadow.camera.bottom = -520;
  sun.shadow.camera.near = 12;
  sun.shadow.camera.far = 1780;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.45;
  sun.shadow.radius = 2.2;

  const rim = new THREE.DirectionalLight(0x7498d8, 1.05);
  rim.position.set(200, 300, -460);

  const hemi = new THREE.HemisphereLight(0x9ab8e8, 0x3b2d3b, 1.18);
  scene.add(sun, sun.target, rim, hemi);

  let arenaData = null;
  try {
    arenaData = await fetch(ASSET_ROOT + 'art/surface/arena.json').then((r) => r.json());
  } catch (err) {
    console.warn('[assetBridge] arena.json load failed:', err);
  }

  const timeUniform = { value: 0 };
  const focusP1 = new THREE.Vector3(1920, 0, 1920);
  const focusP2 = new THREE.Vector3(-1e4, 0, -1e4);
  let fieldSampler = null;
  let elevationFn = (_x, _z) => 0;
  let geoTex = null;
  let irrTex = null;
  let noiseTex = null;

  // 1) Sculpted Starglade terrain
  try {
    const [geo, paths, irradiance, penumbra, slate, sward, cinder, earth, beach, deck, face] = await Promise.all([
      loadSurfaceTexture('geo'),
      loadSurfaceTexture('paths'),
      loadSurfaceTexture('irradiance'),
      loadSurfaceTexture('penumbra'),
      ...['slate', 'sward', 'cinder', 'earth', 'beach', 'deck', 'face'].map((n) => loadSurfaceTexture(n, true)),
    ]);
    geoTex = geo;
    irrTex = irradiance;
    noiseTex = buildProceduralNoiseTexture();
    const sGeo = makeSamplerFromTexture(geo);
    const sPaths = makeSamplerFromTexture(paths);
    fieldSampler = (x, z, ch) => {
      const v = (ch < 3 ? sGeo : sPaths)(x, z, ch % 3) - 128;
      return ch === 2 ? v / 0.56 : ch === 5 ? v / 0.7 : v;
    };
    elevationFn = (x, z) => {
      const wall = fieldSampler(x, z, 0);
      const water = fieldSampler(x, z, 2);
      const rimD = fieldSampler(x, z, 5);
      const lift = smoothstep(-9, 28, wall) * (24 + smoothstep(20, 120, wall) * 16 + 4 * Math.cos(x * 0.069 + z * 0.03)) +
        smoothstep(25, -60, rimD) * 25;
      const edge = Math.max(-x, x - WORLD_SIZE, -z, z - WORLD_SIZE);
      return lift - 0.64 - 5.1 * smoothstep(-5, 25, water) - smoothstep(-43, 184, edge) * (220 + Math.max(0, edge) * 0.3);
    };
    _terrainElevation = elevationFn;
    _terrainField = fieldSampler;

    const terrainMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    terrainMat.name = 'Aster Reach • terrain strata';
    terrainMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        palma: { value: 0 },
        time: timeUniform,
        geoTex: { value: geo },
        irrTex: { value: irradiance },
        noiseTex: { value: noiseTex },
        penumbraTex: { value: penumbra },
        pathTex: { value: paths },
        slateTex: { value: slate },
        grassTex: { value: sward },
        redTex: { value: cinder },
        dryTex: { value: earth },
        sandTex: { value: beach },
        deckTex: { value: deck },
        rockTex: { value: face },
        p1: { value: focusP1 },
        p2: { value: focusP2 },
      });
      shader.vertexShader = 'varying vec3 vEarth;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEarth=position;');
      shader.fragmentShader = TERRAIN_UNIFORMS_GLSL +
        shader.fragmentShader
          .replace('#include <map_fragment>', TERRAIN_MAP_GLSL)
          .replace('#include <normal_fragment_maps>', TERRAIN_NORMAL_GLSL)
          .replace('#include <opaque_fragment>', `${TERRAIN_OPAQUE_GLSL}\n#include <opaque_fragment>`);
    };

    const floorGroup = new THREE.Group();
    floorGroup.name = 'Sculpted Floor';
    const grid = new Float32Array(643 * 643);
    for (let j = 0; j < 643; j++) {
      for (let i = 0; i < 643; i++) {
        grid[i + 643 * j] = elevationFn((i - 1 - 80) * 8, (j - 1 - 80) * 8);
      }
    }
    const template = new THREE.PlaneGeometry(320, 320, 40, 40);
    template.rotateX(-Math.PI * 0.5);
    for (let ty = -2; ty < 14; ty++) {
      for (let tx = -2; tx < 14; tx++) {
        const g = new THREE.BufferGeometry();
        const posAttr = template.attributes.position.clone();
        const normAttr = template.attributes.normal.clone();
        g.setAttribute('position', posAttr);
        g.setAttribute('normal', normAttr);
        g.setIndex(template.index);
        const baseIdx = (tx + 2) * 40 + 1 + 643 * ((ty + 2) * 40 + 1);
        for (let k = 0; k < posAttr.count; k++) {
          const ox = k % 41;
          const oz = (k / 41) | 0;
          const c = baseIdx + ox + oz * 643;
          posAttr.setXYZ(k, tx * 320 + ox * 8, grid[c], ty * 320 + oz * 8);
          const dx = grid[c - 1] - grid[c + 1];
          const dz = grid[c - 643] - grid[c + 643];
          const inv = 1 / Math.hypot(dx, 16, dz);
          normAttr.setXYZ(k, dx * inv, 16 * inv, dz * inv);
        }
        g.computeBoundingSphere();
        const tile = new THREE.Mesh(g, terrainMat);
        tile.receiveShadow = true;
        tile.matrixAutoUpdate = false;
        tile.name = `Floor ${tx},${ty}`;
        floorGroup.add(tile);
      }
    }
    worldGroup.add(floorGroup);
  } catch (err) {
    console.warn('[assetBridge] Terrain build failed, using fallback plane:', err);
    const fbGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE);
    fbGeo.rotateX(-Math.PI / 2);
    const fbMesh = new THREE.Mesh(fbGeo, new THREE.MeshStandardMaterial({ color: 0x1e2824, roughness: 0.9 }));
    fbMesh.position.set(WORLD_SIZE / 2, -0.64, WORLD_SIZE / 2);
    fbMesh.receiveShadow = true;
    worldGroup.add(fbMesh);
  }

  // 2) Shallow diagonal river water
  const wakes = Array.from({ length: 10 }, () => new THREE.Vector4(-3100, -3100, -1, 0));
  let wakeCursor = 0;
  const lastWake = new Map();
  if (geoTex && noiseTex && irrTex) {
    try {
      const waterGeo = new THREE.PlaneGeometry(3950, 1040);
      waterGeo.rotateX(-Math.PI / 2);
      waterGeo.rotateY(-Math.PI / 4);
      waterGeo.translate(1920, 0, 1920);
      const waterMat = new THREE.ShaderMaterial({
        name: 'Glimmer • shallow stream',
        uniforms: {
          palma: { value: 0 },
          time: timeUniform,
          geoTex: { value: geoTex },
          irrTex: { value: irrTex },
          noiseTex: { value: noiseTex },
          wake: { value: wakes },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: WATER_VERT_GLSL,
        fragmentShader: WATER_FRAG_GLSL,
      });
      const waterMesh = new THREE.Mesh(waterGeo, waterMat);
      waterMesh.renderOrder = -50;
      worldGroup.add(waterMesh);
    } catch (err) {
      console.warn('[assetBridge] Water layer skipped:', err);
    }
  }

  // 3) Arbor district (trees, ruins, cliffs, masonry, lamps, grass)
  let arbor = null;
  if (irrTex && noiseTex) {
    try {
      const district = await loadArborDistrict();
      const padList = (arenaData?.structures || [])
        .filter((s) => s.type !== 'fountain' && Array.isArray(s.pos))
        .map((s) => ({ x: s.pos[0], z: s.pos[1], r: s.type === 'core' ? 115 : 85 }));
      if (padList.length > 0 && district?.plots) {
        for (const [key, list] of Object.entries(district.plots)) {
          const piece = district.pieces.get(key);
          if (!piece || piece.group === 'lawn') continue;
          district.plots[key] = list.filter((item) => {
            const ix = item[0];
            const iz = item[2];
            for (let i = 0; i < padList.length; i++) {
              const p = padList[i];
              const dx = ix - p.x;
              const dz = iz - p.z;
              if (dx * dx + dz * dz <= p.r * p.r) return false;
            }
            return true;
          });
        }
      }
      arbor = new ArborLayer(district, {
        sunTime: timeUniform,
        irrTex: { value: irrTex },
        windMap: { value: noiseTex },
      });
      arbor.populateAll();
      worldGroup.add(arbor.group);
    } catch (err) {
      console.warn('[assetBridge] Arbor district skipped:', err);
    }
  }

  scene.add(worldGroup);

  const addWaterWake = (id, wx, wz, t, strength = 1) => {
    if (!fieldSampler || fieldSampler(wx, wz, 2) < -4) return;
    const prev = lastWake.get(id);
    if (!prev || t < prev.t || t - prev.t > 1.4 || (t - prev.t > 0.09 && Math.hypot(prev.x - wx, prev.z - wz) > 12)) {
      lastWake.set(id, { x: wx, z: wz, t });
      wakes[wakeCursor].set(wx, wz, t, strength);
      wakeCursor = (wakeCursor + 1) % wakes.length;
    }
  };

  const update = (dt, t, camera, focusPos) => {
    timeUniform.value = t !== undefined ? t : timeUniform.value + (dt || 0);
    if (focusPos) {
      const fx = focusPos.x ?? 1920;
      const fz = focusPos.z ?? focusPos.y ?? 1920;
      focusP1.set(fx, 0, fz);
      sun.target.position.set(fx, 0, fz);
      sun.position.set(fx + sunOffset.x, sunOffset.y, fz + sunOffset.z);
      sun.target.updateMatrixWorld();
    }
    if (arbor && camera) {
      arbor.cull(camera);
    }
  };

  const getHeight = (wx, wz) => {
    const h = elevationFn(wx, wz);
    return Number.isFinite(h) ? Math.max(-6, h) : 0;
  };

  const isWater = (wx, wz) => (fieldSampler ? fieldSampler(wx, wz, 2) > 0 : false);

  return {
    group: worldGroup,
    update,
    getHeight,
    isWater,
    addWaterWake,
    arenaData,
    lights: { sun, rim, hemi },
  };
}

// ---------------------------------------------------------------------------
// 6. Portrait / Pilot 3D Rig Loader (safe Blob-URL shim bypassing legacy launcher)
// ---------------------------------------------------------------------------

let _portraitModPromise = null;
let _portraitMod = null;
let _castLibrary = null;

async function loadPortraitModule() {
  if (_portraitMod) return _portraitMod;
  if (_portraitModPromise) return _portraitModPromise;
  _portraitModPromise = (async () => {
    const res = await fetch(ASSETS_DIR + 'portrait-BIrRc5Aw.js');
    if (!res.ok) throw new Error(`Failed to fetch portrait bundle: ${res.status}`);
    let src = await res.text();
    // Replace index-BUc-f9XV.js import with pure isMobile() so the legacy launcher never boots!
    src = src.replace(
      /import\{s as ue\}from"\.\/index-BUc-f9XV\.js";/,
      'const ue=()=>typeof window<"u"&&(matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<680);',
    );
    // Rewrite remaining relative imports in the header to exact URLs so Three.js singleton is shared
    src = src.replace(/from"\.\/([^"]+)"/g, (_, file) => `from"${ASSETS_DIR + file}"`);
    let mod;
    if (typeof window !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const blobUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      try {
        mod = await import(blobUrl);
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
    } else {
      const b64 = typeof Buffer !== 'undefined' ? Buffer.from(src, 'utf8').toString('base64') : btoa(unescape(encodeURIComponent(src)));
      mod = await import(`data:text/javascript;base64,${b64}`);
    }
    _portraitMod = mod;
    // Export r is async Kt(pilotIds, mode); export b is I (timing table)
    _castLibrary = await _portraitMod.r(PILOT_IDS, 'match');
    return _portraitMod;
  })().catch((err) => {
    _portraitModPromise = null;
    console.warn('[assetBridge] Portrait module load failed:', err);
    throw err;
  });
  return _portraitModPromise;
}

// ---------------------------------------------------------------------------
// 7. Legion (company.lgr.gz), Wildlife (spirits.wld.gz), Arcana (court.arc.gz)
// ---------------------------------------------------------------------------

const LEGION_ROWS = 448;
const LEGION_COLS = 512;
const LEGION_STRIDE = 8;

class BinaryReader {
  constructor(buf) {
    this.data = new DataView(buf);
    this.offset = 0;
  }
  u8() { return this.data.getUint8(this.offset++); }
  u16() { const o = this.offset; this.offset += 2; return this.data.getUint16(o, true); }
  u32() { const o = this.offset; this.offset += 4; return this.data.getUint32(o, true); }
  f32() { const o = this.offset; this.offset += 4; return this.data.getFloat32(o, true); }
  bytes(n) { const u = new Uint8Array(this.data.buffer, this.offset, n); this.offset += n; return u; }
  shorts(n) { const a = new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = this.u16(); return a; }
  words(n) {
    const raw = this.bytes(n * 2);
    const out = new Uint16Array(n);
    for (let i = 0; i < n; i++) out[i] = raw[i] | (raw[n + i] << 8);
    return out;
  }
  relative(n) {
    const out = this.words(n);
    for (let i = 1; i < n; i++) out[i] += out[i - 1];
    return out;
  }
  dictionary() {
    const lens = this.shorts(this.u16());
    return Array.from(lens, (l) => this.bytes(l));
  }
}

function paintedTonemapChunk(polish) {
  return `
  {
    vec3 paintedN=normalize(nonPerturbedNormal);
    vec3 paintedV=normalize(vViewPosition);
    #if NUM_DIR_LIGHTS > 0
      vec3 sunDirection=directionalLights[0].direction;
    #else
      vec3 sunDirection=normalize(vec3(-.53,.66,.48));
    #endif
    float facingLight=dot(paintedN,sunDirection);
    float shadeAA=clamp(.50*fwidth(facingLight),.025,.19);
    float day=smoothstep(.24-shadeAA,.24+shadeAA,facingLight);
    float high=smoothstep(.72-shadeAA,.72+shadeAA,facingLight);
    float shade=clamp((facingLight+.06)/1.06,0.,1.);
    float shelf=.034+.49*day+.385*high;
    float faceCos=clamp(abs(dot(paintedN,paintedV)),0.,1.);
    float edgeAA=clamp(fwidth(faceCos)*.37,.027,.17);
    float edge=1.-smoothstep(.24-edgeAA,.24+edgeAA,faceCos);
    float reflected=edge*smoothstep(-.34,.5,paintedN.y-.34*paintedN.x);
    float graphite=edge*(1.-reflected);
    float polish=${polish.toFixed(3)};
    vec3 shadow=mix(vec3(.821,.897,1.064),vec3(1.038,1.002,.956),day);
    vec3 glaze=shadow*(1.+.584*(shelf-shade)+.065*high-.193*graphite);
    vec3 crystal=reflected*(.025+.127*max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)))*vec3(.62,.89,1.21);
    vec3 energy=reflectedLight.directDiffuse+.71*reflectedLight.indirectDiffuse+.16*reflectedLight.directSpecular;
    vec3 stepLight=energy*(glaze-1.)+crystal;
    float shoulder=1.-.81*smoothstep(.58,1.46,dot(outgoingLight,vec3(.24,.67,.09)));
    outgoingLight+=polish*min(stepLight,stepLight*shoulder);
  }
  #include <opaque_fragment>
  `;
}

// --- Legion Pack Loader ---

function legionGaitWeight(kind, joint) {
  if (kind === 1) {
    return joint === 0 || joint === 4 || joint === 7 || joint === 40 ? 48
      : joint === 12 || joint === 13 || joint === 22 || joint === 23 ? 62
        : joint === 31 || joint === 32 || joint === 37 || joint === 38 ? 45 : 0;
  }
  if (kind === 2) {
    return (joint >= 14 && joint <= 31) || (joint >= 39 && joint <= 41) || (joint >= 49 && joint <= 51) ? 100
      : joint === 0 ? 33 : 0;
  }
  return (joint >= 10 && joint <= 12) || (joint >= 17 && joint <= 19) ? 100
    : joint === 0 || joint === 4 || joint === 5 ? 57 : 0;
}

async function loadLegionPack() {
  const rd = new BinaryReader(await gunzip(await fetchBuffer('art/legion/company.lgr.gz')));
  if (rd.u32() !== 827475788) throw new Error('Unrecognized Legion pack');

  const specs = Array.from({ length: 8 }, () => {
    const bones = rd.u8();
    const partsCount = rd.u16();
    const vertices = rd.u16();
    const near = rd.u16() * 3;
    const far = rd.u16() * 3;
    const rawParents = rd.bytes(bones);
    const parents = new Int8Array(rawParents.buffer, rawParents.byteOffset, bones);
    const binds = new Float32Array(bones * 3);
    for (let i = 0; i < binds.length; i++) binds[i] = rd.f32();
    const parts = Array.from({ length: partsCount }, () => ({ joint: rd.u8(), refs: rd.shorts(5) }));
    return { bones, vertices, near, far, parents, binds, parts };
  });

  const dicts = Array.from({ length: 5 }, () => rd.dictionary());

  const surfaces = specs.map((spec, surfIdx) => {
    const { vertices, binds, near, far } = spec;
    const pos = new Float32Array(vertices * 3);
    const norm = new Int8Array(vertices * 3);
    const pivot = new Int16Array(vertices * 4);
    const coat = new Uint8Array(vertices * 4);
    const indices = new Uint16Array(near + far);
    let vBase = 0;
    let nearPtr = 0;
    let farPtr = near;
    for (const { joint, refs } of spec.parts) {
      const pDict = dicts[0][refs[0]];
      const aoDict = dicts[1][refs[1]];
      const nDict = dicts[2][refs[2]];
      const count = nDict.length / 4;
      const gaitW = legionGaitWeight(surfIdx >> 1, joint);
      for (let i = 0; i < nDict.length; i += 4) {
        const vi = vBase + (i >> 2);
        const ref = nDict[i];
        for (let k = 0; k < 3; k++) {
          const bo = ref * 6 + k * 2;
          const v = (((pDict[bo] | (pDict[bo + 1] << 8)) << 16) >> 16) / 64;
          pos[vi * 3 + k] = v;
          pivot[vi * 4 + k] = Math.round((v - binds[joint * 3 + k]) * 64);
        }
        pivot[vi * 4 + 3] = 64 * surfIdx + joint;
        let nx = ((nDict[i + 1] << 24) >> 24) / 127;
        let ny = ((nDict[i + 2] << 24) >> 24) / 127;
        let nz = 1 - Math.abs(nx) - Math.abs(ny);
        if (nz < 0) {
          const ox = nx;
          nx = (1 - Math.abs(ny)) * (ox < 0 ? -1 : 1);
          ny = (1 - Math.abs(ox)) * (ny < 0 ? -1 : 1);
        }
        const inv = 127 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        norm[vi * 3] = Math.round(nx * inv);
        norm[vi * 3 + 1] = Math.round(ny * inv);
        norm[vi * 3 + 2] = Math.round(nz * inv);
        coat[vi * 4] = nDict[i + 3] & 15;
        coat[vi * 4 + 1] = aoDict[ref];
        coat[vi * 4 + 2] = nDict[i + 3] >> 4;
        coat[vi * 4 + 3] = gaitW;
      }
      for (let pass = 3; pass <= 4; pass++) {
        const tri = dicts[pass][refs[pass]];
        let ptr = pass === 3 ? nearPtr : farPtr;
        if (count <= 256) {
          for (let i = 0; i < tri.length; i++) indices[ptr++] = vBase + tri[i];
        } else {
          for (let i = 0; i < tri.length; i += 2) indices[ptr++] = vBase + (tri[i] | (tri[i + 1] << 8));
        }
        if (pass === 3) nearPtr = ptr; else farPtr = ptr;
      }
      vBase += count;
    }
    return {
      attributes: {
        position: new THREE.BufferAttribute(pos, 3),
        normal: new THREE.BufferAttribute(norm, 3, true),
        legionPivot: new THREE.BufferAttribute(pivot, 4),
        legionCoat: new THREE.BufferAttribute(coat, 4),
      },
      index: new THREE.BufferAttribute(indices, 1),
      near,
      far,
    };
  });

  // Decode motion atlas
  const tracks = rd.u16();
  const frames = rd.u16();
  const rotScale = 1 / rd.u16();
  const moveScale = 1 / rd.u16();
  const lightScale = 1 / rd.u16();
  const escCount = rd.u32();
  const trackRefs = rd.shorts(LEGION_COLS * LEGION_STRIDE);
  const rawDeltas = rd.bytes(tracks * frames);
  const escapes = rd.shorts(escCount);
  const values = new Int16Array(rawDeltas.length);
  let escPtr = 0;
  let deltaPtr = 0;
  for (let tr = 0; tr < tracks; tr++) {
    let vel = 0;
    let cur = 0;
    for (let f = 0; f < frames; f++, deltaPtr++) {
      const code = rawDeltas[deltaPtr] === 255 ? escapes[escPtr++] : rawDeltas[deltaPtr];
      vel += (code >>> 1) ^ -(code & 1);
      cur += vel;
      values[deltaPtr] = cur;
    }
  }

  const atlas = new Uint16Array(LEGION_COLS * LEGION_ROWS * LEGION_STRIDE);
  const scratch = new Float32Array(512);
  const toHalf = THREE.DataUtils.toHalfFloat;
  for (let sIdx = 0; sIdx < specs.length; sIdx++) {
    const { bones, binds, parents } = specs[sIdx];
    const baseCol = sIdx * 64 * LEGION_STRIDE;
    for (let row = 0; row < LEGION_ROWS; row++) {
      const inherit = row < 304 || (row >= 336 && row < 400);
      for (let b = 0; b < bones; b++) {
        const bOff = b * LEGION_STRIDE;
        const h = baseCol + bOff;
        const pOff = parents[b] * LEGION_STRIDE;
        let qx = values[trackRefs[h] * LEGION_ROWS + row] * rotScale;
        let qy = values[trackRefs[h + 1] * LEGION_ROWS + row] * rotScale;
        let qz = values[trackRefs[h + 2] * LEGION_ROWS + row] * rotScale;
        let qw = values[trackRefs[h + 3] * LEGION_ROWS + row] * rotScale;
        let px = values[trackRefs[h + 4] * LEGION_ROWS + row] * moveScale;
        let py = values[trackRefs[h + 5] * LEGION_ROWS + row] * moveScale;
        let pz = values[trackRefs[h + 6] * LEGION_ROWS + row] * moveScale;
        if (pOff >= 0 && inherit) {
          const pqx = scratch[pOff], pqy = scratch[pOff + 1], pqz = scratch[pOff + 2], pqw = scratch[pOff + 3];
          const rx = px + binds[b * 3] - binds[parents[b] * 3];
          const ry = py + binds[b * 3 + 1] - binds[parents[b] * 3 + 1];
          const rz = pz + binds[b * 3 + 2] - binds[parents[b] * 3 + 2];
          const cx = pqy * rz - pqz * ry + pqw * rx;
          const cy = pqz * rx - pqx * rz + pqw * ry;
          const cz = pqx * ry - pqy * rx + pqw * rz;
          px += scratch[pOff + 4] + 2 * (pqy * cz - pqz * cy);
          py += scratch[pOff + 5] + 2 * (pqz * cx - pqx * cz);
          pz += scratch[pOff + 6] + 2 * (pqx * cy - pqy * cx);
          const nqx = pqw * qx + qw * pqx + pqy * qz - pqz * qy;
          const nqy = pqw * qy + qw * pqy + pqz * qx - pqx * qz;
          const nqz = pqw * qz + qw * pqz + pqx * qy - pqy * qx;
          qw = pqw * qw - pqx * qx - pqy * qy - pqz * qz;
          qx = nqx; qy = nqy; qz = nqz;
        }
        const inv = 1 / Math.sqrt(qx * qx + qy * qy + qz * qz + qw * qw);
        scratch[bOff] = qx * inv;
        scratch[bOff + 1] = qy * inv;
        scratch[bOff + 2] = qz * inv;
        scratch[bOff + 3] = qw * inv;
        scratch[bOff + 4] = px;
        scratch[bOff + 5] = py;
        scratch[bOff + 6] = pz;
        scratch[bOff + 7] = values[trackRefs[h + 7] * LEGION_ROWS + row] * lightScale;
        const dst = row * LEGION_COLS * LEGION_STRIDE + h;
        for (let k = 0; k < LEGION_STRIDE; k++) atlas[dst + k] = toHalf(scratch[bOff + k]);
      }
    }
  }
  const poses = new THREE.DataTexture(atlas, LEGION_COLS * 2, LEGION_ROWS, THREE.RGBAFormat, THREE.HalfFloatType);
  poses.name = 'Legion • articulation';
  poses.minFilter = poses.magFilter = THREE.LinearFilter;
  poses.needsUpdate = true;

  // Brushed metal grain texture
  const gRaw = rd.bytes(32768);
  const gBytes = new Uint8Array(gRaw.length * 2);
  for (let i = 0; i < gRaw.length; i++) {
    gBytes[i * 2] = (gRaw[i] & 15) * 17;
    gBytes[i * 2 + 1] = (gRaw[i] >> 4) * 17;
  }
  const grain = new THREE.DataTexture(gBytes, 128, 128);
  grain.name = 'Legion • brushed metal';
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.magFilter = THREE.LinearFilter;
  grain.needsUpdate = true;

  return { surfaces, poses, grain };
}

const LEGION_VERT_HEADER = `
uniform highp sampler2D legionAtlas;
attribute vec4 legionPivot;
attribute vec4 legionCoat;
attribute vec4 legionPose;
attribute vec4 legionLayer;
attribute vec4 legionTint;
varying vec4 vEnamel,vLegion;
varying vec3 vEnergy;
varying vec2 vBrush;
void legionSample(float row,out vec4 q,out vec4 p){
  vec2 st=vec2(legionPivot.w*2.+.5,row+.5)/vec2(1024.,448.);
  q=textureLod(legionAtlas,st,0.);
  p=textureLod(legionAtlas,st+vec2(1./1024.,0.),0.);
}
void legionMotion(out vec4 q,out vec4 p){
  legionSample(legionPose.x,q,p);
  vec4 r,t;
  if(legionPose.z<.9999){
    legionSample(legionPose.y,r,t);
    q=mix(dot(q,r)<0.?-r:r,q,legionPose.z);
    p=mix(t,p,legionPose.z);
  }
  float gait=legionCoat.w*.01*legionLayer.z;
  if(gait>.0001){
    legionSample(legionPose.w,r,t);
    q=mix(q,dot(q,r)<0.?-r:r,gait);
    p=mix(p,t,gait);
  }
  if(legionLayer.y>.0001){
    legionSample(legionLayer.x,r,t);
    r=mix(vec4(0.,0.,0.,1.),r,legionLayer.y);
    q=vec4(r.w*q.xyz+q.w*r.xyz+cross(r.xyz,q.xyz),r.w*q.w-dot(r.xyz,q.xyz));
    p+=t*legionLayer.y;
  }
  q*=inversesqrt(max(.001,dot(q,q)));
}
vec3 legionOffset(vec4 q,vec3 v){return 2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
`;

const LEGION_FRAG_BODY = `
#include <normal_fragment_maps>
float side=vLegion.x;
float hurt=vLegion.y*.78;
float firing=clamp(vLegion.z,0.,1.);
float age=clamp(-vLegion.z-1.,0.,1.);
float heat=max(vEnergy.x,0.);
float pulse=.07*vEnergy.y+.4*firing+.32*heat;
float sight=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
float rim=pow(1.-sight,3.2);
float ao=clamp(vEnamel.y,.22,1.);
int coat=int(floor(vEnamel.x+.5));
vec3 glaze=mix(vec3(.014,.103,.524),vec3(.421,.009,.036),side);
vec3 crest=mix(vec3(.047,.257,.782),vec3(.763,.065,.052),side);
vec3 bronze=mix(vec3(.916,.589,.205),vec3(.892,.349,.138),side);
vec3 steel=mix(vec3(.078,.125,.194),vec3(.144,.072,.11),side);
vec3 moon=mix(vec3(.91,.851,.636),vec3(.965,.737,.53),side);
vec3 glow=mix(vec3(.022,.845,1.27),vec3(1.31,.255,.069),side);
vec3 strip=mix(vec3(.071,1.18,1.81),vec3(1.92,.61,.12),side);
vec3 hot=mix(vec3(.58,1.5,1.94),vec3(2.15,.97,.43),side);
vec3 base=mix(vec3(.009,.014,.038),vec3(.036,.011,.027),side);
vec3 lamp=vec3(0.);
float alloy=.31,rough=.438;
if(coat==1)base=mix(vec3(.0075,.021,.094),vec3(.091,.0048,.016),side);
if(coat==2)base=glaze;
if(coat==3)base=crest;
if(coat==4){base=bronze;alloy=.712;rough=.358;}
if(coat==5){base=mix(vec3(.30,.092,.018),vec3(.281,.051,.025),side);alloy=.728;rough=.433;}
if(coat==6){base=steel;alloy=.674;rough=.426;}
if(coat==7){base=moon;alloy=.218;rough=.378;}
if(coat==8){base=glow*.276;lamp=glow*.484;}
if(coat==9){base=strip*.36;lamp=strip*.896;}
if(coat==10){base=moon;lamp=bronze*1.25;}
if(coat==11){base=vec3(.002,.004,.011);alloy=.28;rough=.23;}
if(coat==12){base=glaze*.65;alloy=.06;rough=.56;}
if(coat==13){base=moon*.62;alloy=.11;rough=.53;}
if(coat==14){base=hot*.53;lamp=hot*1.11;}
if(coat==15){base=moon;lamp=hot*1.46;}
float lacquer=coat>0&&coat<4?1.:0.;
float gold=coat==4||coat==5?1.:0.;
float cloth=coat==12||coat==13?1.:0.;
float glass=clamp(max(lamp.x,max(lamp.y,lamp.z))*1.8,0.,1.);
float edge=vEnamel.z,zenith=vEnamel.w;
vec4 finish=texture2D(legionGrain,vBrush);
float fine=1.-smoothstep(.002,.061,max(length(dFdx(vBrush)),length(dFdy(vBrush))));
float oil=(finish.r-.5)*fine,grain=(finish.g-.5)*fine;
float marks=finish.b*fine,chasing=(finish.a-.27)*fine;
float erosion=smoothstep(.08,.91,marks+.18*edge)*(.26+.74*edge)*(1.-cloth)*(1.-glass);
float carving=chasing*(.61*gold+.26*lacquer+.33*cloth);
float tarnish=clamp(.32+.45*(1.-ao)+.36*(1.-zenith)-oil*.9,0.,1.);
float distant=smoothstep(.32,.98,max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition))));
float wear=gold*(.12+.214*distant)*(1.-.33*edge);
base*=.83+.21*clamp(.56+.54*vEnergy.z,0.,1.)+.095*zenith+.36*oil+grain*(.129+.271*gold)-.233*carving;
base=mix(base,base*vec3(.67,.79,.846),tarnish*.57*gold);
base=mix(base,mix(steel*.76,bronze,.71+.29*gold),erosion*.86)*ao;
base+=crest*rim*(lacquer*.085+cloth*.153);
base+=bronze*gold*(.047*rim+.079*edge)*ao;
base+=moon*(.026*edge+.294*erosion)*(gold+.33*lacquer);
base*=1.-wear;
alloy=mix(alloy,.731,erosion);
float prism=.69+.23*sight+.14*vEnergy.z+.46*chasing+.27*oil+.17*rim;
lamp*=(1.+pulse+.19*rim)*mix(1.,prism,glass)*(1.-smoothstep(.12,.55,age));
lamp+=base*(.047+.052*rim+.034*gold+.077*lacquer);
lamp+=strip*firing*(.011+rim*.073+.29*glass+.031*gold);
lamp+=glow*(.052+rim*.19)*heat;
lamp+=hot*(1.-smoothstep(.018,.14,age))*step(.001,age)*(.018+.09*rim+.176*glass);
float bruise=hurt*hurt*(.051+.31*rim+.056*edge+.058*gold+.284*glass);
lamp+=mix(vec3(.53,.85,1.),vec3(1.,.49,.24),side)*bruise;
lamp+=(base+strip*.021)*hurt*(.186+.289*rim);
lamp+=glow*(.033+.74*rim)*vLegion.w;
rough=clamp(mix(rough,.189,glass)+grain*.143-oil*.196+marks*.19+carving*.129-edge*.046+.181*wear,.149,.78);
float fail=smoothstep(.063,.411,age);
float quiet=smoothstep(.14,.716,age);
float spark=smoothstep(.318,.378,age)*(1.-smoothstep(.389,.478,age));
float grey=dot(base,vec3(.25,.62,.13));
base=mix(base,mix(base,grey*vec3(.72,.82,.96),.79)*.55,quiet);
base*=(1.-.73*fail*glass)*(1.-.19*smoothstep(.54,.907,age));
base+=quiet*vec3(.058,.093,.133)*smoothstep(.28,.81,rim)*(.49+.51*edge);
lamp*=1.-.923*fail;
lamp+=strip*glass*spark*(.079+.182*rim);
diffuseColor.rgb=base*uTintMul;
totalEmissiveRadiance+=lamp+uTintAdd*(.35+.85*rim);
metalnessFactor=mix(alloy,.339,quiet);
roughnessFactor=mix(rough,.68,quiet);
`;

function createLegionMaterial(pack, tintMul, tintAdd) {
  const mat = new THREE.MeshStandardMaterial();
  mat.name = 'Legion • enamel';
  mat.customProgramCacheKey = () => 'poe2-legion-enamel-1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.legionAtlas = { value: pack.poses };
    shader.uniforms.legionGrain = { value: pack.grain };
    shader.uniforms.uTintMul = { value: tintMul };
    shader.uniforms.uTintAdd = { value: tintAdd };
    shader.vertexShader = LEGION_VERT_HEADER + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `
        vec4 jointQ,jointP;
        legionMotion(jointQ,jointP);
        #include <beginnormal_vertex>
        objectNormal+=legionOffset(jointQ,normal);
        vec3 axis=abs(normal);
        vBrush=(axis.x>=max(axis.y,axis.z)?vec2(-position.z,position.y):
                axis.z>=axis.y?position.yx:vec2(position.x,-position.z))/32.;
        vEnamel=vec4(legionCoat.x,legionCoat.y/127.,legionCoat.z/15.,clamp((position.y+9.)/110.,.08,1.));
        vEnergy=vec3(jointP.w,legionLayer.w,objectNormal.y);
        vLegion=legionTint;
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed=position+jointP.xyz+legionOffset(jointQ,legionPivot.xyz/64.);');
    shader.fragmentShader = `
      uniform sampler2D legionGrain;
      uniform vec3 uTintMul;
      uniform vec3 uTintAdd;
      varying vec4 vEnamel,vLegion;
      varying vec3 vEnergy;
      varying vec2 vBrush;
    ` + shader.fragmentShader
      .replace('#include <normal_fragment_maps>', LEGION_FRAG_BODY)
      .replace('#include <opaque_fragment>', paintedTonemapChunk(0.48));
  };
  return mat;
}

// --- Wildlife Pack Loader ---

const WILD_NAMES = ['Fox', 'Shell', 'Crown'];
const WILD_ELEMENTS = [[0.041, 0.86, 1], [1, 0.145, 0.286], [1, 0.531, 0.091]];
const WILD_FPS = 50;

async function loadWildlifePack() {
  const rd = new BinaryReader(await gunzip(await fetchBuffer('art/wildlife/spirits.wld.gz')));
  const magic = String.fromCharCode(...rd.bytes(4));
  if (magic !== 'WLD1') throw new Error('Unrecognized Wildlife pack');

  const models = WILD_NAMES.map(() => {
    // Rig
    const joints = rd.u8();
    const stride = joints * 10;
    const clipLens = [rd.u16(), rd.u16(), rd.u16(), rd.u16()];
    const uniq = rd.u16();
    const totalF = clipLens[0] + clipLens[1] + clipLens[2] + clipLens[3];
    const pRaw = rd.bytes(joints);
    const parents = new Int8Array(pRaw.buffer, pRaw.byteOffset, joints);
    const binds = new Float32Array(joints * 3);
    for (let i = 0; i < binds.length; i++) binds[i] = rd.f32();
    const trackMap = new Uint32Array(stride);
    for (let i = 0; i < stride; i++) trackMap[i] = rd.u16() * totalF;
    const words = rd.words(uniq * totalF);
    let fOff = 0;
    const clips = clipLens.map((len) => {
      const data = new Float32Array(len * stride);
      for (let c = 0; c < stride; c++) {
        const scale = c % 10 < 3 ? 1 / 256 : 1 / 16384;
        let acc = 0;
        let vel = 0;
        for (let f = 0; f < len; f++) {
          const code = words[trackMap[c] + fOff + f];
          vel += (code >>> 1) ^ -(code & 1);
          acc += vel;
          data[f * stride + c] = acc * scale;
        }
      }
      fOff += len;
      return { data, duration: (len - 1) / WILD_FPS };
    });

    // Geometry
    const vCount = rd.u16();
    const cCount = rd.u16();
    const tCount = rd.u16();
    const rawPos = rd.words(vCount * 3);
    const rawTone = rd.bytes(vCount * 4);
    const rawFin = rd.bytes(vCount * 4);
    const rawSkinI = rd.bytes(vCount * 3);
    const rawSkinW = rd.bytes(vCount * 2);
    const cornerMap = rd.relative(cCount);
    const cornerAttr = rd.bytes(cCount * 4);

    const pos = new Float32Array(cCount * 3);
    const norm = new Int8Array(cCount * 3);
    const tone = new Uint8Array(cCount * 4);
    const fin = new Uint8Array(cCount * 4);
    const uv = new Uint16Array(cCount * 2);
    const skinI = new Uint8Array(cCount * 4);
    const skinW = new Uint8Array(cCount * 4);
    for (let i = 0; i < cCount; i++) {
      const r = cornerMap[i];
      for (let k = 0; k < 3; k++) {
        pos[i * 3 + k] = ((rawPos[r + k * vCount] << 16) >> 16) / 64;
        skinI[i * 4 + k] = rawSkinI[r + k * vCount];
      }
      skinW[i * 4] = 255 - rawSkinW[r] - rawSkinW[r + vCount];
      skinW[i * 4 + 1] = rawSkinW[r];
      skinW[i * 4 + 2] = rawSkinW[r + vCount];
      for (let k = 0; k < 4; k++) {
        tone[i * 4 + k] = rawTone[r + k * vCount];
        fin[i * 4 + k] = rawFin[r + k * vCount];
      }
      let nx = ((cornerAttr[i] << 24) >> 24) / 127;
      let ny = ((cornerAttr[i + cCount] << 24) >> 24) / 127;
      let nz = 1 - Math.abs(nx) - Math.abs(ny);
      if (nz < 0) {
        const ox = nx;
        nx = (1 - Math.abs(ny)) * (ox < 0 ? -1 : 1);
        ny = (1 - Math.abs(ox)) * (ny < 0 ? -1 : 1);
      }
      const inv = 127 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      norm[3 * i] = Math.round(nx * inv);
      norm[3 * i + 1] = Math.round(ny * inv);
      norm[3 * i + 2] = Math.round(nz * inv);
      const tile = fin[4 * i + 3];
      uv[i * 2] = Math.round((((tile & 3) + cornerAttr[i + cCount * 2] / 255) * 65535) / 4);
      uv[i * 2 + 1] = Math.round((((tile >> 2) + cornerAttr[i + cCount * 3] / 255) * 65535) / 4);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3, true));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(skinI, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(skinW, 4, true));
    geo.setAttribute('wildTone', new THREE.BufferAttribute(tone, 4, true));
    geo.setAttribute('wildFinish', new THREE.BufferAttribute(fin, 4));
    geo.setIndex(new THREE.BufferAttribute(rd.relative(tCount * 3), 1));
    return { rig: { joints, parents, binds, clips, stride }, geometry: geo };
  });

  // Pigment & chisel maps (256x256)
  const px = 65536;
  const b1 = rd.bytes(px);
  const b2 = rd.bytes(px / 2);
  const b3 = rd.bytes(px);
  const pig = new Uint8ClampedArray(px * 4);
  const chi = new Uint8Array(px * 4);
  for (let i = 0; i < px; i++) {
    pig[4 * i] = 127.5 + ((b1[i] & 15) - 8) * 12.75;
    pig[4 * i + 1] = 127.5 + ((b1[i] >> 4) - 8) * 12.75;
    pig[4 * i + 2] = ((b2[i >> 1] >> ((i & 1) * 4)) & 15) * 17;
    pig[4 * i + 3] = 255;
    chi[4 * i] = 128 + ((b3[i] & 15) - 8) * 2;
    chi[4 * i + 1] = 128 + ((b3[i] >> 4) - 8) * 2;
    chi[4 * i + 2] = chi[4 * i + 3] = 255;
  }
  const makeTex = (data, name) => {
    const tex = new THREE.DataTexture(data, 256, 256);
    tex.name = name;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  };
  return {
    models,
    pigment: makeTex(new Uint8Array(pig.buffer), 'Guardian • pigment'),
    chisel: makeTex(chi, 'Guardian • chisel'),
  };
}

const WILD_FRAG_BODY = `
#include <normal_fragment_maps>
vec3 pigment=texture2D(wildPigment,vWildUV).rgb;
vec2 brush=pigment.rg-.5;
float foil=pigment.b;
float frost=.021+.979*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.19);
vec3 swatch=vWildTone.rgb;
float ao=clamp(vWildTone.a,.2,1.);
vec3 tint=vec3(.23,.026,-.31)*brush.y;
vec3 paint=swatch*max(vec3(.37),vec3(1.+brush.x*.65)+tint);
float tile=floor(vWildFinish.w+.5);
float alloy=vWildFinish.x;
float luster=vWildFinish.z;
float clock=wildActivity.z;
float power=wildActivity.x;
float pulse=.5+.5*sin(clock*3.72+10.*vWildUV.x);
float gemstone=step(.26,luster)*(tile==12.?.17:1.);
float fur=step(tile,3.5);
float outline=.052+.18*frost;
vec2 brushUV=fract(vWildUV*4.);
float trace=pow(.5+.5*pow(abs(sin(12.*brushUV.y-clock*2.17+5.*brushUV.x)),.67),5.);
float sheen=(.016+.091*alloy)*trace;
vec3 accent=mix(vec3(1.,.62,.13),wildElement,.16+.8*fur);
vec3 rim=(.177*paint+vec3(.036,.049,.066))*frost;
vec3 stirred=luster*paint*(1.+.099*pulse+1.12*power);
vec3 fleck=accent*foil*(.008+.072*alloy+.19*luster);
vec3 backlight=(outline+.065)*paint+rim+fleck+sheen*alloy*accent;
vec3 powered=wildElement*(.53*gemstone+.046*fur+.025*alloy)*power;
vec3 reaction=mix(vec3(1.,.54,.23),vec3(.97,.98,1.),frost)*wildActivity.y*(.93+.68*frost);
vec3 release=mix(wildElement,vec3(1.,.94,.76),.35+frost*.4)*wildActivity.w*(.34+frost*.89);
if(tile==3.){
  float fold=.5+.5*sin(10.*brushUV.y+5.*brushUV.x-clock*3.4+2.*foil);
  backlight+=wildElement*(.062+.26*power)*pow(fold,5.)*(.23+frost);
}
if(tile==9.)backlight+=wildElement*(.046+.18*power)*frost*pow(brushUV.y,3.);
if(tile==12.)stirred*=1.14+.23*trace;
totalEmissiveRadiance+=ao*(stirred+backlight+powered)+reaction+release+uTintAdd*(.35+.85*frost);
metalnessFactor=alloy;
roughnessFactor=clamp(vWildFinish.y-.11*foil-.099*brush.x,.19,.85);
diffuseColor.rgb=clamp(paint*ao*(1.+.094*alloy)*uTintMul,0.,1.);
`;

function createWildlifeMaterial(pack, speciesIdx, activity, tintMul, tintAdd) {
  const mat = new THREE.MeshStandardMaterial({ normalMap: pack.chisel });
  mat.normalScale.set(0.63, 0.63);
  mat.name = `${WILD_NAMES[speciesIdx]} • Lifeblood`;
  mat.customProgramCacheKey = () => 'poe2-wild-lifeblood-1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.wildActivity = { value: activity };
    shader.uniforms.wildElement = { value: new THREE.Vector3().fromArray(WILD_ELEMENTS[speciesIdx]) };
    shader.uniforms.wildPigment = { value: pack.pigment };
    shader.uniforms.uTintMul = { value: tintMul };
    shader.uniforms.uTintAdd = { value: tintAdd };
    shader.vertexShader = `
      varying vec4 vWildTone,vWildFinish;
      varying vec2 vWildUV;
      attribute vec4 wildTone,wildFinish;
    ` + shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vWildUV=uv;
      vWildTone=vec4(wildTone.rgb*wildTone.rgb,wildTone.a);
      vWildFinish=wildFinish/vec4(255.,255.,192.,1.);
    `);
    shader.fragmentShader = `
      varying vec4 vWildTone,vWildFinish;
      varying vec2 vWildUV;
      uniform vec4 wildActivity;
      uniform vec3 wildElement;
      uniform sampler2D wildPigment;
      uniform vec3 uTintMul;
      uniform vec3 uTintAdd;
    ` + shader.fragmentShader
      .replace('#include <normal_fragment_maps>', WILD_FRAG_BODY)
      .replace('#include <opaque_fragment>', paintedTonemapChunk(0.59));
  };
  return mat;
}

// --- Arcana Pack Loader (court.arc.gz) ---

async function decodeWebpSlice(u8, isSrgb) {
  const blob = new Blob([u8.slice()], { type: 'image/webp' });
  let bmp;
  if (typeof createImageBitmap !== 'undefined') {
    bmp = await createImageBitmap(blob, { imageOrientation: 'none', colorSpaceConversion: 'none' });
  } else {
    const url = URL.createObjectURL(blob);
    try {
      bmp = new Image();
      bmp.src = url;
      await bmp.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const tex = new THREE.Texture(bmp);
  tex.flipY = false;
  tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : '';
  tex.anisotropy = 2;
  tex.needsUpdate = true;
  return tex;
}

async function loadArcanaPack() {
  const bytes = new Uint8Array(await gunzip(await fetchBuffer('art/arcana/court.arc.gz')));
  const hdrEnd = 4 + new DataView(bytes.buffer).getUint32(0, true);
  const hdr = JSON.parse(new TextDecoder().decode(bytes.subarray(4, hdrEnd)));
  const viewOf = ([off, len]) => bytes.subarray(hdrEnd + off, hdrEnd + off + len);

  const paintsPromise = Promise.all(
    hdr.maps.map(async (triplet) => {
      const [enamel, alloy, relief] = await Promise.all(triplet.map((seg, idx) => decodeWebpSlice(viewOf(seg), idx === 0)));
      return { enamel, alloy, relief };
    }),
  );

  await MeshoptDecoder.ready;
  const decode = (buf, seg, stride, isTri = false, isOct = false) => {
    MeshoptDecoder.decodeGltfBuffer(
      new Uint8Array(buf),
      buf.byteLength / stride,
      stride,
      viewOf(seg),
      isTri ? 'TRIANGLES' : 'ATTRIBUTES',
      isOct ? 'OCTAHEDRAL' : 'NONE',
    );
    return buf;
  };

  const v2 = hdr.version === 2;
  const forms = new Map();
  for (const f of hdr.forms) {
    const count = f.count;
    const geo = new THREE.BufferGeometry();
    const posPanel = new Int16Array(decode(new ArrayBuffer(count * 8), f.blocks[0], 8));
    const normScribe = new Int8Array(decode(new ArrayBuffer(count * 4), f.blocks[1], 4, false, v2));
    const uvs = new Uint16Array(decode(new ArrayBuffer(count * 4), f.blocks[2], 4));
    const fin = new Uint8Array(decode(new ArrayBuffer(count * 4), f.blocks[3], 4));
    const tri = new Uint16Array(decode(new ArrayBuffer(f.indices * 2), f.tri, 2, true));
    const uvScale = 65535 / (v2 ? 4095 : 16383);
    for (let i = 0; i < uvs.length; i++) uvs[i] = Math.round(uvs[i] * uvScale);
    if (v2) {
      for (let i = 0; i < posPanel.length; i++) {
        if ((i & 3) !== 3) posPanel[i] = Math.round(posPanel[i] * (32767 / 4095));
        fin[i] = Math.round(fin[i] * (255 / 31));
      }
    }
    const ibPos = new THREE.InterleavedBuffer(posPanel, 4);
    const ibNorm = new THREE.InterleavedBuffer(normScribe, 4);
    geo.setAttribute('position', new THREE.InterleavedBufferAttribute(ibPos, 3, 0, true));
    geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(ibNorm, 3, 0, true));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2, true));
    geo.setAttribute('finish', new THREE.BufferAttribute(fin, 4, true));
    geo.setIndex(new THREE.BufferAttribute(tri, 1));
    geo.computeBoundingSphere();
    forms.set(f.name, { name: f.name, geometry: geo });
  }

  return { forms, paints: await paintsPromise };
}

// --- Unified Model Catalog Loader ---

let _catalog = null;
let _catalogPromise = null;

export function loadModelCatalog() {
  if (_catalog) return Promise.resolve(_catalog);
  if (_catalogPromise) return _catalogPromise;
  _catalogPromise = (async () => {
    const [legion, wildlife, arcana, portrait] = await Promise.all([
      loadLegionPack().catch((e) => { console.warn('[assetBridge] Legion load failed:', e); return null; }),
      loadWildlifePack().catch((e) => { console.warn('[assetBridge] Wildlife load failed:', e); return null; }),
      loadArcanaPack().catch((e) => { console.warn('[assetBridge] Arcana load failed:', e); return null; }),
      loadPortraitModule().catch((e) => { console.warn('[assetBridge] Portrait load failed:', e); return null; }),
    ]);
    _catalog = { legion, wildlife, arcana, portrait, ready: true };
    return _catalog;
  })();
  return _catalogPromise;
}

// ---------------------------------------------------------------------------
// 8. Hero Rig Factory (Real 3D Starglade Pilots, all 20 supported)
// ---------------------------------------------------------------------------

function makeFallbackSilhouette(colorHex = 0x5aa6ff, height = 64) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.16, height * 0.22, height * 0.65, 10),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5, metalness: 0.3 }),
  );
  body.position.y = height * 0.35;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(height * 0.16, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf0d5b8, roughness: 0.6 }),
  );
  head.position.y = height * 0.8;
  body.castShadow = head.castShadow = true;
  g.add(body, head);
  return g;
}

export function createHeroRig(pilotId = 'vesk', options = {}) {
  const id = PILOT_IDS.includes(pilotId) ? pilotId : 'vesk';
  const scale = options.scale ?? 1;
  const detail = options.detail ?? 'mid';
  const hotel = !!options.hotel;

  const root = new THREE.Group();
  root.name = `Hero • ${id}`;
  root.scale.setScalar(scale);

  let actor = null;
  let fallback = null;
  let totalTime = 0;
  let runClock = 0;
  let deathClock = 0;
  let wasAttacking = false;
  let yaw = 0;
  let yawInitialized = false;
  let disposed = false;
  const pendingTint = { active: false, hex: 0xffffff, emissive: 0x000000, intensity: 0 };

  const applyTintToActor = () => {
    if (!actor || !pendingTint.active) return;
    const mul = new THREE.Color(pendingTint.hex);
    const em = new THREE.Color(pendingTint.emissive);
    actor.root.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.color && pendingTint.hex !== undefined) m.color.copy(mul);
        if (m.emissive && pendingTint.emissive !== undefined) {
          m.emissive.copy(em);
          m.emissiveIntensity = pendingTint.intensity;
        }
      }
    });
  };

  const attachActor = () => {
    if (disposed || actor || !_castLibrary) return;
    actor = _castLibrary.create(id, hotel);
    actor.detail(detail);
    actor.root.visible = true;
    actor.show('idle', 0);
    if (fallback) {
      root.remove(fallback);
      fallback = null;
    }
    root.add(actor.root);
    applyTintToActor();
  };

  if (_castLibrary) {
    attachActor();
  } else {
    fallback = makeFallbackSilhouette(0x52a8ff, 66);
    root.add(fallback);
    loadPortraitModule().then(() => attachActor()).catch(() => {});
  }

  const update = (dt = 0.016, state = {}) => {
    if (disposed) return;
    const step = clamp(dt, 0, 0.12);
    totalTime += step;

    if (typeof state.facing === 'number' && Number.isFinite(state.facing)) {
      const targetYaw = Math.PI / 2 - state.facing;
      if (!yawInitialized) {
        yaw = targetYaw;
        yawInitialized = true;
      } else {
        const diff = wrapAngle(targetYaw - yaw);
        yaw = wrapAngle(yaw + diff * (1 - Math.exp(-step * 18)));
      }
      root.rotation.y = yaw;
    }

    if (!actor) return;

    const timing = _portraitMod?.b?.[id] || { attack: 0.55, Q: 0.4, W: 0.45, E: 0.4, R: 1.0, blinkD: 0.25 };
    const isDead = !!state.dead;
    const isRolling = !!state.rolling && !isDead;
    const isCasting = !!state.casting && !isDead;
    const isAttacking = !!state.attacking && !isDead;
    const isMoving = !!state.moving && !isDead && !isRolling;
    const speedNorm = state.speed !== undefined ? state.speed : isMoving ? 1 : 0;

    if (isAttacking && !wasAttacking) {
      actor.combo = !actor.combo;
    }
    wasAttacking = isAttacking;

    let action = 'idle';
    let actionTime = totalTime;
    if (isDead) {
      deathClock = state.deathTime !== undefined ? state.deathTime : deathClock + step;
      action = 'death';
      actionTime = deathClock;
    } else {
      deathClock = 0;
      if (state.stunned) {
        action = 'stunned';
        actionTime = totalTime;
      } else if (isRolling) {
        action = 'E';
        const rp = clamp(state.rollPhase ?? 0.5, 0, 1);
        actionTime = rp * (timing.E || 0.4);
      } else if (isCasting) {
        const key = String(state.castKey || 'Q').toUpperCase();
        action = key === 'Q' || key === 'W' || key === 'E' || key === 'R' ? key : 'Q';
        const cp = clamp(state.castPhase ?? 0.3, 0, 1);
        actionTime = cp * (timing[action] || 0.45);
      } else if (isAttacking) {
        action = 'attack';
        const ap = clamp(state.attackPhase ?? 0.3, 0, 1);
        actionTime = ap * (timing.attack || 0.55);
      } else if (isMoving) {
        runClock += step * clamp(speedNorm, 0.4, 2.2);
        action = speedNorm < 0.6 ? 'walk' : 'run';
        actionTime = runClock;
      }
    }

    // Visual dodge-roll forward tuck on inner actor root
    if (isRolling) {
      const rp = clamp(state.rollPhase ?? 0, 0, 1);
      actor.root.rotation.x = Math.sin(rp * Math.PI) * 0.65;
      actor.root.position.y = Math.sin(rp * Math.PI) * 8;
    } else {
      actor.root.rotation.x *= Math.exp(-step * 22);
      actor.root.position.y *= Math.exp(-step * 22);
    }

    if (state.hurt) {
      actor.recoil = Math.max(actor.recoil, clamp(typeof state.hurt === 'number' ? state.hurt : 0.85, 0, 1));
    } else {
      actor.recoil *= Math.exp(-step * 12);
    }

    const expr = isDead ? 'loss' : state.hurt ? 'hurt' : undefined;
    actor.pose(action, actionTime, totalTime, step, false, Math.max(0.5, speedNorm), expr, !!state.lowHp, isMoving && !isAttacking && !isCasting);
  };

  const setTint = (hex = 0xffffff, emissive = 0x000000, intensity = 0.6) => {
    pendingTint.active = true;
    pendingTint.hex = hex;
    pendingTint.emissive = emissive;
    pendingTint.intensity = intensity;
    applyTintToActor();
  };

  const socket = (name) => (actor ? actor.socket(name) : root.getWorldPosition(new THREE.Vector3()));

  const dispose = () => {
    disposed = true;
    if (actor) {
      actor.dispose();
      actor = null;
    }
  };

  return { root, update, setTint, socket, get actor() { return actor; }, dispose };
}

// ---------------------------------------------------------------------------
// 9. Monster Rig Factory (Legion, Wildlife, and Rogue Exile)
// ---------------------------------------------------------------------------

const LEGION_CFG = {
  legion_melee: { kind: 0, height: 29, idle: 2.33, run: 1.5, walk: 0.84 },
  legion_caster: { kind: 1, height: 32, idle: 2.81, run: 1.94, walk: 1.25 },
  legion_siege: { kind: 2, height: 36, idle: 3.07, run: 0.86, walk: 0.61 },
  legion_guardian: { kind: 3, height: 47, idle: 2.67, run: 1.13, walk: 0.79 },
};

const WILD_CFG = {
  wild_fox: { species: 0, height: 45 },
  wild_shell: { species: 1, height: 45 },
  wild_crown: { species: 2, height: 94 },
};

function createLegionMonsterRig(archetype, options = {}) {
  const cfg = LEGION_CFG[archetype];
  const side = options.team === 'tide' ? 0 : 1; // Ember crimson by default
  const scaleMul = options.scale ?? 1;
  const root = new THREE.Group();
  root.name = `Monster • ${archetype}`;

  const tintMul = new THREE.Vector3(1, 1, 1);
  const tintAdd = new THREE.Vector3(0, 0, 0);
  const pack = _catalog?.legion;

  if (!pack) {
    const fb = makeFallbackSilhouette(0xd93829, cfg.height * scaleMul);
    root.add(fb);
    return {
      root,
      update(_dt, state = {}) {
        if (typeof state.facing === 'number') root.rotation.y = -state.facing;
      },
      setTint(hex, emissive) {
        fb.traverse((o) => {
          if (o.isMesh) {
            if (hex !== undefined) o.material.color.setHex(hex);
            if (emissive !== undefined) o.material.emissive.setHex(emissive);
          }
        });
      },
      dispose() {},
    };
  }

  const surf = pack.surfaces[2 * cfg.kind + side];
  const geo = new THREE.BufferGeometry();
  for (const [k, attr] of Object.entries(surf.attributes)) geo.setAttribute(k, attr);
  geo.setIndex(surf.index);
  geo.setDrawRange(0, surf.near);

  const instBuf = new THREE.InstancedInterleavedBuffer(new Float32Array(12), 12).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('legionPose', new THREE.InterleavedBufferAttribute(instBuf, 4, 0));
  geo.setAttribute('legionLayer', new THREE.InterleavedBufferAttribute(instBuf, 4, 4));
  geo.setAttribute('legionTint', new THREE.InterleavedBufferAttribute(instBuf, 4, 8));

  const mat = createLegionMaterial(pack, tintMul, tintAdd);
  const mesh = new THREE.InstancedMesh(geo, mat, 1);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.count = 1;
  const baseScale = cfg.height * 0.01 * scaleMul;
  const mat4 = new THREE.Matrix4().makeScale(baseScale, baseScale, baseScale);
  mesh.setMatrixAt(0, mat4);
  mesh.instanceMatrix.needsUpdate = true;
  root.add(mesh);

  const phaseSeed = Math.random();
  let clock = 0;
  let stride = phaseSeed;
  let deathClock = 0;
  let hurtAge = 1;
  let curAction = 'watch';
  let curMotion = 0;
  let fromMotion = 0;
  let trans = 1;
  let yaw = 0;
  let yawInit = false;

  const update = (dt = 0.016, state = {}) => {
    const step = clamp(dt, 0, 0.12);
    clock += step;

    if (typeof state.facing === 'number' && Number.isFinite(state.facing)) {
      const targetYaw = -state.facing;
      if (!yawInit) {
        yaw = targetYaw;
        yawInit = true;
      } else {
        yaw = wrapAngle(yaw + wrapAngle(targetYaw - yaw) * (1 - Math.exp(-step * 14)));
      }
      root.rotation.y = yaw;
    }

    const isDead = !!state.dead;
    const isAttacking = (!!state.attacking || !!state.casting) && !isDead;
    const isMoving = !!state.moving && !isDead;
    const speedNorm = state.speed !== undefined ? state.speed : 1;
    const action = isDead ? 'fall' : isAttacking ? 'strike' : isMoving ? (speedNorm < 0.7 ? 'walk' : 'run') : 'watch';

    if (action !== curAction) {
      fromMotion = curMotion;
      curAction = action;
      trans = 0;
    }
    trans = Math.min(1, trans + step / 0.11);
    const amount = smoothstep(0, 1, trans);

    let motionRow = 0;
    if (action === 'fall') {
      deathClock = state.deathTime !== undefined ? state.deathTime : deathClock + step;
      motionRow = 160 + 63 * clamp(deathClock / 0.89, 0, 1);
    } else {
      deathClock = 0;
      if (action === 'strike') {
        const p = clamp(state.attackPhase ?? state.castPhase ?? 0.5, 0, 1);
        motionRow = p <= 0.4 ? 96 + 20 * (p / 0.4) : 116 + 43 * ((p - 0.4) / 0.6);
      } else if (action === 'run') {
        stride += step * 1.45 * clamp(speedNorm, 0.4, 2.5);
        motionRow = 64 + 31 * fract(stride);
      } else if (action === 'walk') {
        stride += step * 1.05 * clamp(speedNorm, 0.3, 2.0);
        motionRow = 224 + 31 * fract(stride);
      } else {
        const cyc = clock / cfg.idle + phaseSeed;
        motionRow = (Math.floor(cyc) % 3 === 2 ? 336 : 0) + 63 * fract(cyc);
      }
    }
    curMotion = motionRow;

    const hurtVal = typeof state.hurt === 'number' ? clamp(state.hurt, 0, 1) : state.hurt ? 1 : 0;
    if (hurtVal > 0.2) hurtAge = 0;
    else hurtAge = Math.min(1, hurtAge + step * 3.5);

    const flinchRow = 304 + 31 * Math.min(1, hurtAge / 0.25);
    const flinchW = !isDead && hurtAge < 0.25 ? 0.9 : 0;
    const footRow = (action === 'walk' ? 224 : 64) + 31 * fract(stride);
    const gaitBlend = isMoving && action === 'strike' ? 0.75 : 0;
    const firingOrAge = isDead ? -1 - clamp(deathClock, 0, 1) : isAttacking ? Math.sin(clamp(state.attackPhase ?? 0.5, 0, 1) * Math.PI) : 0;
    const pulse = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (clock * 1.19 + phaseSeed));

    const arr = instBuf.array;
    arr[0] = curMotion;
    arr[1] = fromMotion;
    arr[2] = amount;
    arr[3] = footRow;
    arr[4] = flinchRow;
    arr[5] = flinchW;
    arr[6] = gaitBlend;
    arr[7] = pulse;
    arr[8] = side;
    arr[9] = hurtVal;
    arr[10] = firingOrAge;
    arr[11] = state.highlight ? 1 : 0;
    instBuf.needsUpdate = true;
  };

  const setTint = (hex = 0xffffff, emissiveHex = 0x000000, intensity = 0.65) => {
    const c = new THREE.Color(hex);
    tintMul.set(c.r, c.g, c.b);
    if (emissiveHex !== undefined && emissiveHex !== null) {
      const e = new THREE.Color(emissiveHex);
      tintAdd.set(e.r * intensity, e.g * intensity, e.b * intensity);
    }
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
  };

  return { root, update, setTint, dispose };
}

function createWildlifeMonsterRig(archetype, options = {}) {
  const cfg = WILD_CFG[archetype];
  const scaleMul = options.scale ?? 1;
  const root = new THREE.Group();
  root.name = `Monster • ${archetype}`;

  const tintMul = new THREE.Vector3(1, 1, 1);
  const tintAdd = new THREE.Vector3(0, 0, 0);
  const pack = _catalog?.wildlife;

  if (!pack) {
    const fb = makeFallbackSilhouette(0xff8c32, cfg.height * scaleMul);
    root.add(fb);
    return {
      root,
      update(_dt, state = {}) {
        if (typeof state.facing === 'number') root.rotation.y = -state.facing;
      },
      setTint(hex, emissive) {
        fb.traverse((o) => {
          if (o.isMesh) {
            if (hex !== undefined) o.material.color.setHex(hex);
            if (emissive !== undefined) o.material.emissive.setHex(emissive);
          }
        });
      },
      dispose() {},
    };
  }

  const model = pack.models[cfg.species];
  const { joints, stride, binds, parents, clips } = model.rig;
  const pose = new Float32Array(stride);
  const prevPose = new Float32Array(stride);
  const activity = new THREE.Vector4(0, 0, 0, 0);

  const mat = createWildlifeMaterial(pack, cfg.species, activity, tintMul, tintAdd);
  const skinned = new THREE.SkinnedMesh(model.geometry, mat);
  skinned.castShadow = skinned.receiveShadow = true;
  skinned.frustumCulled = false;

  const bones = Array.from({ length: joints }, () => new THREE.Bone());
  const tmp = new THREE.Vector3();
  for (let i = 0; i < joints; i++) {
    const p = parents[i];
    bones[i].position.fromArray(binds, i * 3);
    if (p >= 0) {
      bones[i].position.sub(tmp.fromArray(binds, p * 3));
      bones[p].add(bones[i]);
    } else {
      skinned.add(bones[i]);
    }
  }
  skinned.updateMatrixWorld(true);
  skinned.bind(new THREE.Skeleton(bones));

  const baseScale = cfg.height * 0.01 * scaleMul;
  skinned.scale.setScalar(baseScale);
  root.add(skinned);

  const phaseOffset = Math.random() * 4.8;
  let clock = 0;
  let deathClock = 0;
  let curClip = -1;
  let mixAge = 0;
  let mixDur = 0;
  let yaw = 0;
  let yawInit = false;

  const sampleClip = (clipIdx, clipTime, dt, snap) => {
    if (clipIdx !== curClip || snap) {
      if (!snap) prevPose.set(pose);
      mixAge = 0;
      mixDur = snap ? 0 : clipIdx === 2 ? 0.065 : clipIdx === 3 ? 0.08 : 0.14;
      curClip = clipIdx;
    }
    mixAge += dt;
    const alpha = mixAge < mixDur ? smoothstep(0, mixDur, mixAge) : 1;
    const clip = clips[clipIdx];
    const t = clipIdx <= 1 ? Math.max(0, clipTime) % clip.duration : clamp(clipTime, 0, clip.duration);
    const f = t * WILD_FPS;
    const f0 = Math.floor(f);
    const frac = f - f0;
    const o0 = Math.min(f0 * stride, clip.data.length - stride);
    const o1 = Math.min(o0 + stride, clip.data.length - stride);
    for (let i = 0; i < stride; i++) {
      pose[i] = lerp(clip.data[o0 + i], clip.data[o1 + i], frac);
    }
    for (let b = 0; b < bones.length; b++) {
      const o = b * 10;
      if (alpha < 1) {
        const dot = prevPose[o + 3] * pose[o + 3] + prevPose[o + 4] * pose[o + 4] +
          prevPose[o + 5] * pose[o + 5] + prevPose[o + 6] * pose[o + 6];
        for (let k = 0; k < 10; k++) {
          const target = dot < 0 && k >= 3 && k <= 6 ? -pose[o + k] : pose[o + k];
          pose[o + k] = lerp(prevPose[o + k], target, alpha);
        }
      }
      bones[b].position.fromArray(pose, o);
      bones[b].quaternion.fromArray(pose, o + 3).normalize();
      bones[b].scale.fromArray(pose, o + 7);
    }
  };

  sampleClip(0, phaseOffset, 0, true);

  const update = (dt = 0.016, state = {}) => {
    const step = clamp(dt, 0, 0.12);
    clock += step;

    if (typeof state.facing === 'number' && Number.isFinite(state.facing)) {
      const targetYaw = -state.facing;
      if (!yawInit) {
        yaw = targetYaw;
        yawInit = true;
      } else {
        yaw = wrapAngle(yaw + wrapAngle(targetYaw - yaw) * (1 - Math.exp(-step * 14)));
      }
      root.rotation.y = yaw;
    }

    const isDead = !!state.dead;
    const isAttacking = (!!state.attacking || !!state.casting) && !isDead;
    const isMoving = !!state.moving && !isDead;
    const clipIdx = isDead ? 3 : isAttacking ? 2 : isMoving ? 1 : 0;

    let clipTime = clock + phaseOffset;
    if (isDead) {
      deathClock = state.deathTime !== undefined ? state.deathTime : deathClock + step;
      clipTime = deathClock;
    } else {
      deathClock = 0;
      if (isAttacking) {
        const p = clamp(state.attackPhase ?? state.castPhase ?? 0.4, 0, 1);
        clipTime = p * clips[2].duration;
      }
    }
    sampleClip(clipIdx, clipTime, step, false);

    const vanish = isDead ? smoothstep(0.25, 1.05, deathClock) : 0;
    skinned.position.y = cfg.height * scaleMul * vanish * 0.35;
    skinned.scale.setScalar(baseScale * (1 - 0.99 * vanish));

    const hurtVal = typeof state.hurt === 'number' ? clamp(state.hurt, 0, 1) : state.hurt ? 1 : 0;
    const powerVal = isAttacking ? Math.sin(clamp(state.attackPhase ?? 0.5, 0, 1) * Math.PI) : 0;
    activity.set(powerVal, hurtVal, clock, vanish);
  };

  const setTint = (hex = 0xffffff, emissiveHex = 0x000000, intensity = 0.65) => {
    const c = new THREE.Color(hex);
    tintMul.set(c.r, c.g, c.b);
    if (emissiveHex !== undefined && emissiveHex !== null) {
      const e = new THREE.Color(emissiveHex);
      tintAdd.set(e.r * intensity, e.g * intensity, e.b * intensity);
    }
  };

  const dispose = () => {
    mat.dispose();
  };

  return { root, update, setTint, dispose };
}

export function createMonsterRig(archetype = 'legion_melee', options = {}) {
  if (archetype === 'rogue_exile') {
    const pilotId = options.pilotId || PILOT_IDS[Math.floor(Math.random() * PILOT_IDS.length)];
    return createHeroRig(pilotId, { scale: options.scale ?? 1.08, detail: 'mid', hotel: !!options.hotel });
  }
  if (LEGION_CFG[archetype]) {
    return createLegionMonsterRig(archetype, options);
  }
  if (WILD_CFG[archetype]) {
    return createWildlifeMonsterRig(archetype, options);
  }
  return createLegionMonsterRig('legion_melee', options);
}

// ---------------------------------------------------------------------------
// 10. Arcana Shrine Rig Factory (Corrupted Obelisks / Waystone Shrines)
// ---------------------------------------------------------------------------

const SHRINE_HEIGHTS = {
  emberPylon: 132,
  tidePylon: 132,
  emberRelay: 69,
  tideRelay: 69,
  emberCore: 169,
  tideCore: 169,
};

export function createShrineRig(kind = 'emberPylon', options = {}) {
  const safeKind = SHRINE_HEIGHTS[kind] ? kind : 'emberPylon';
  const scaleMul = options.scale ?? 1;
  const isEmber = safeKind.startsWith('ember');
  const root = new THREE.Group();
  root.name = `Shrine • ${safeKind}`;

  const arcTime = { value: 0 };
  const tintVec = new THREE.Vector3(isEmber ? 1.75 : 0.083, isEmber ? 0.42 : 0.83, isEmber ? 0.081 : 1.67);
  const pulseBoost = { value: 1.0 };

  const pack = _catalog?.arcana;
  let mat = null;
  if (pack && pack.forms.has(safeKind)) {
    const form = pack.forms.get(safeKind);
    const paint = pack.paints[isEmber ? 1 : 0];
    mat = new THREE.MeshStandardMaterial({
      map: paint.enamel,
      normalMap: paint.relief,
      roughness: 0.45,
      metalness: 0.45,
    });
    mat.customProgramCacheKey = () => 'poe2-arcana-shrine-1';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.arcTime = arcTime;
      shader.uniforms.tint = { value: tintVec };
      shader.uniforms.alloyMap = { value: paint.alloy };
      shader.uniforms.pulseBoost = pulseBoost;
      shader.vertexShader = `
        attribute vec4 finish;
        uniform float arcTime;
        varying vec4 vFinish;
        varying vec3 vCourt;
      ` + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        float buoy = arcTime * (1.31 + .23 * finish.b) + finish.g * .71;
        transformed.y += .0162 * (.91 + .76 * sin(buoy)) * finish.g;
        vFinish = finish;
        vCourt = transformed;
      `);
      shader.fragmentShader = `
        uniform sampler2D alloyMap;
        uniform vec3 tint;
        uniform float arcTime;
        uniform float pulseBoost;
        varying vec4 vFinish;
        varying vec3 vCourt;
      ` + shader.fragmentShader
        .replace('#include <roughnessmap_fragment>', `
          vec3 alloyTex = texture2D(alloyMap, vMapUv).rgb;
          float roughnessFactor = clamp(alloyTex.g * .91 + .05, .18, .92);
        `)
        .replace('#include <metalnessmap_fragment>', `
          float metalnessFactor = clamp(alloyTex.b * .86, 0., 1.);
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          vec3 eye = normalize(vViewPosition);
          float rim = pow(1. - clamp(dot(normal, eye), 0., 1.), 3.);
          float crystal = clamp((vFinish.b - .26) * 1.56, 0., 1.);
          float pulse = 1. + .16 * sin(arcTime * 2.4 + vCourt.y * 6.0);
          totalEmissiveRadiance += (vFinish.r * tint * 0.9 + crystal * tint * (0.45 + 0.55 * rim)) * pulse * pulseBoost;
        `);
    };

    const mesh = new THREE.Mesh(form.geometry, mat);
    mesh.scale.setScalar(SHRINE_HEIGHTS[safeKind] * scaleMul);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  } else {
    // Clean geometric obelisk fallback if catalog wasn't preloaded
    mat = new THREE.MeshStandardMaterial({
      color: isEmber ? 0x6b2818 : 0x1b4c6b,
      emissive: isEmber ? 0xff4c1a : 0x22c8ff,
      emissiveIntensity: 0.6,
      roughness: 0.4,
      metalness: 0.6,
    });
    const h = SHRINE_HEIGHTS[safeKind] * 0.65 * scaleMul;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.14, h * 0.24, h, 6), mat);
    mesh.position.y = h * 0.5;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }

  const update = (dt = 0.016, t) => {
    arcTime.value = t !== undefined ? t : arcTime.value + clamp(dt, 0, 0.12);
  };

  const setActivated = (active) => {
    pulseBoost.value = active ? 2.1 : 1.0;
    if (mat && !pack) mat.emissiveIntensity = active ? 1.5 : 0.6;
  };

  const setTint = (hex) => {
    const c = new THREE.Color(hex);
    tintVec.set(c.r * 1.6, c.g * 1.6, c.b * 1.6);
    if (mat && !pack) mat.emissive.copy(c);
  };

  const dispose = () => {
    if (mat) mat.dispose();
  };

  return { root, update, setActivated, setTint, dispose };
}

// ---------------------------------------------------------------------------
// 11. Web Audio Sprite & BGM Engine (art/reach/bank.json + art/score/*.mp3)
// ---------------------------------------------------------------------------

const AUDIO_EVENT_ALIASES = {
  levelup: 'champion.levelup',
  level_up: 'champion.levelup',
  click: 'ui.click',
  hover: 'ui.hover',
  deny: 'ui.deny',
  buy: 'shop.buy',
  sell: 'shop.sell',
  gold: 'gold.gain',
  death: 'champion.death',
  hurt: 'champion.hurt',
  dodge: 'blink',
  roll: 'blink',
  dash: 'blink',
  kill: 'pilot.takedown',
  boss_kill: 'wild.defeat',
  shrine: 'beacon.placed',
  loot: 'gold.gain',
};

const BGM_PLAYLISTS = {
  menu: { base: 'art/score/', prefix: '', count: 10, segDur: 9.0, gain: 0.34 },
  town: { base: 'art/reach/', prefix: 'garden', count: 24, segDur: 9.6, gain: 0.30 },
  explore: { base: 'art/reach/', prefix: 'travel', count: 24, segDur: 9.6, gain: 0.32 },
  combat: { base: 'art/reach/', prefix: 'skirmish', count: 24, segDur: 9.6, gain: 0.34 },
  boss: { base: 'art/reach/', prefix: 'siege', count: 24, segDur: 9.6, gain: 0.38 },
};

export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let sfxGain = null;
  let bgmGain = null;
  let bank = null;
  let bankPromise = null;
  let muted = false;
  let masterVol = 0.85;
  let sfxVol = 0.9;
  let bgmVol = 0.55;

  const bufferCache = new Map();
  const loadingSheets = new Map();
  const lastPlayed = new Map();
  const activeVoices = new Map();

  // BGM streaming state
  let bgmMode = null;
  let bgmIndex = 0;
  let bgmTimer = null;
  let bgmGeneration = 0;
  const bgmNodes = new Set();

  const ensureContext = () => {
    if (ctx) return ctx;
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : masterVol;
    masterGain.connect(ctx.destination);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = sfxVol;
    sfxGain.connect(masterGain);
    bgmGain = ctx.createGain();
    bgmGain.gain.value = bgmVol;
    bgmGain.connect(masterGain);
    return ctx;
  };

  const loadBank = () => {
    if (bank) return Promise.resolve(bank);
    if (bankPromise) return bankPromise;
    bankPromise = fetch(ASSET_ROOT + 'art/reach/bank.json')
      .then((r) => {
        if (!r.ok) throw new Error(`bank.json HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => {
        bank = json;
        return bank;
      })
      .catch((err) => {
        bankPromise = null;
        console.warn('[assetBridge] Audio bank load failed:', err);
        return null;
      });
    return bankPromise;
  };

  const loadSheet = (sheetName) => {
    if (bufferCache.has(sheetName)) return Promise.resolve(bufferCache.get(sheetName));
    if (loadingSheets.has(sheetName)) return loadingSheets.get(sheetName);
    const ac = ensureContext();
    if (!ac) return Promise.resolve(null);
    const p = fetch(ASSET_ROOT + `art/reach/${sheetName}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((ab) => (ab ? ac.decodeAudioData(ab) : null))
      .then((decoded) => {
        if (!decoded) return null;
        const expected = bank?.lengths?.[sheetName] ?? decoded.duration;
        const lead = decoded.duration - expected > 0.018 ? 1105 / 44100 : 0;
        const entry = { buffer: decoded, lead };
        bufferCache.set(sheetName, entry);
        return entry;
      })
      .catch(() => null)
      .finally(() => loadingSheets.delete(sheetName));
    loadingSheets.set(sheetName, p);
    return p;
  };

  const unlock = async () => {
    const ac = ensureContext();
    if (!ac) return false;
    if (ac.state === 'suspended') {
      await ac.resume().catch(() => {});
    }
    loadBank();
    if (bgmMode && !bgmTimer) {
      startBgmLoop();
    }
    return ac.state === 'running';
  };

  const play = (eventName, opts = 1) => {
    if (muted) return;
    const ac = ensureContext();
    if (!ac || ac.state === 'suspended') return;
    const canonical = AUDIO_EVENT_ALIASES[eventName] || eventName;

    const trigger = async () => {
      const b = bank || (await loadBank());
      if (!b) return;
      const ev = b.events[canonical];
      if (!ev || !ev.clips?.length) return;

      const now = ac.currentTime;
      const last = lastPlayed.get(canonical) ?? -1e9;
      if (now - last < (ev.gap || 0.04)) return;
      const curCount = activeVoices.get(canonical) || 0;
      if (curCount >= (ev.limit || 4)) return;
      lastPlayed.set(canonical, now);

      const clipId = ev.clips[Math.floor(Math.random() * ev.clips.length)];
      const clipDef = b.clips[String(clipId)];
      if (!clipDef) return;
      const [sheet, offset, dur] = clipDef;
      const entry = await loadSheet(sheet);
      if (!entry || !entry.buffer || muted) return;

      const volScale = typeof opts === 'number' ? opts : (opts?.volume ?? 1);
      const rateScale = typeof opts === 'object' && opts?.rate ? opts.rate : 1;
      const jitter = ev.rate ? 1 + (Math.random() * 2 - 1) * ev.rate : 1;

      const src = ac.createBufferSource();
      src.buffer = entry.buffer;
      src.playbackRate.value = clamp(rateScale * jitter, 0.5, 2.0);
      const g = ac.createGain();
      g.gain.value = clamp((ev.gain ?? 0.6) * volScale, 0, 2);
      src.connect(g).connect(sfxGain);

      activeVoices.set(canonical, (activeVoices.get(canonical) || 0) + 1);
      src.onended = () => {
        activeVoices.set(canonical, Math.max(0, (activeVoices.get(canonical) || 1) - 1));
        src.disconnect();
        g.disconnect();
      };
      const startAt = Math.max(0, offset + entry.lead);
      const safeDur = Math.min(dur, Math.max(0.02, entry.buffer.duration - startAt));
      src.start(ac.currentTime, startAt, safeDur);
    };

    trigger().catch(() => {});
  };

  const stopBgmNodes = (fadeSec = 0.45) => {
    if (bgmTimer) {
      clearTimeout(bgmTimer);
      bgmTimer = null;
    }
    const ac = ctx;
    if (!ac) return;
    const now = ac.currentTime;
    for (const item of bgmNodes) {
      try {
        item.gain.gain.cancelScheduledValues(now);
        item.gain.gain.setValueAtTime(item.gain.gain.value, now);
        item.gain.gain.linearRampToValueAtTime(0, now + fadeSec);
        item.src.stop(now + fadeSec + 0.05);
      } catch {}
    }
    bgmNodes.clear();
  };

  const startBgmLoop = () => {
    const mode = bgmMode;
    const pl = BGM_PLAYLISTS[mode];
    const ac = ensureContext();
    if (!pl || !ac || ac.state === 'suspended') return;
    const gen = ++bgmGeneration;

    const scheduleNext = async (first) => {
      if (gen !== bgmGeneration || bgmMode !== mode) return;
      const idx = bgmIndex % pl.count;
      bgmIndex++;
      const url = ASSET_ROOT + pl.base + pl.prefix + idx + '.mp3';
      try {
        let decoded = bufferCache.get(url)?.buffer;
        if (!decoded) {
          const res = await fetch(url);
          if (!res.ok || gen !== bgmGeneration) return;
          decoded = await ac.decodeAudioData(await res.arrayBuffer());
          bufferCache.set(url, { buffer: decoded, lead: 0 });
        }
        if (gen !== bgmGeneration || bgmMode !== mode) return;
        const src = ac.createBufferSource();
        src.buffer = decoded;
        const g = ac.createGain();
        const now = ac.currentTime;
        const playDur = Math.min(pl.segDur, Math.max(1, decoded.duration - 0.1));
        const fadeIn = first ? 0.8 : 0.12;
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(pl.gain, now + fadeIn);
        g.gain.setValueAtTime(pl.gain, now + playDur);
        g.gain.linearRampToValueAtTime(0, now + playDur + 0.15);
        src.connect(g).connect(bgmGain);
        const rec = { src, gain: g };
        bgmNodes.add(rec);
        src.onended = () => {
          bgmNodes.delete(rec);
          src.disconnect();
          g.disconnect();
        };
        src.start(now, 0, playDur + 0.2);
        bgmTimer = setTimeout(() => scheduleNext(false), Math.max(500, (playDur - 0.05) * 1000));
      } catch {
        bgmTimer = setTimeout(() => scheduleNext(false), 2000);
      }
    };

    scheduleNext(true);
  };

  const setBgm = (mode) => {
    if (!mode || mode === 'off' || mode === 'none') {
      bgmMode = null;
      bgmGeneration++;
      stopBgmNodes(0.4);
      return;
    }
    const target = BGM_PLAYLISTS[mode] ? mode : 'combat';
    if (bgmMode === target && bgmTimer) return;
    bgmMode = target;
    bgmIndex = 0;
    stopBgmNodes(0.35);
    if (ctx && ctx.state === 'running') {
      startBgmLoop();
    }
  };

  const setMuted = (flag) => {
    muted = !!flag;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : masterVol, ctx.currentTime, 0.03);
    }
  };

  const isMuted = () => muted;

  const setVolumes = ({ master, sfx, bgm } = {}) => {
    if (typeof master === 'number') masterVol = clamp(master, 0, 1);
    if (typeof sfx === 'number') sfxVol = clamp(sfx, 0, 1);
    if (typeof bgm === 'number') bgmVol = clamp(bgm, 0, 1);
    if (ctx) {
      if (masterGain && !muted) masterGain.gain.setTargetAtTime(masterVol, ctx.currentTime, 0.03);
      if (sfxGain) sfxGain.gain.setTargetAtTime(sfxVol, ctx.currentTime, 0.03);
      if (bgmGain) bgmGain.gain.setTargetAtTime(bgmVol, ctx.currentTime, 0.03);
    }
  };

  const getEventNames = () => (bank ? Object.keys(bank.events) : []);

  return {
    unlock,
    play,
    playEvent: play,
    setBgm,
    playBgm: setBgm,
    setMuted,
    isMuted,
    setVolumes,
    getEventNames,
  };
}

// ---------------------------------------------------------------------------
// 12. Icon & Portrait Atlas Metadata (items.webp, spells.webp, moves.webp, flight.webp)
// ---------------------------------------------------------------------------

export const ICON_ATLAS = {
  equip: {
    url: './art/deck/equip_icons.png',
    cols: 9,
    rows: 14,
    count: 126,
    tileW: 64,
    tileH: 64,
    imgW: 576,
    imgH: 896,
  },
  items: {
    url: './art/deck/items.webp',
    cols: 3,
    rows: 3,
    count: 9,
    tileW: 192,
    tileH: 192,
    imgW: 576,
    imgH: 576,
  },
  spells: {
    url: './art/deck/spells.webp',
    cols: 3,
    rows: 3,
    count: 9,
    tileW: 168,
    tileH: 168,
    imgW: 504,
    imgH: 504,
    keys: { D: 0, F: 1, B: 2, shield: 3, empowered: 4, fountain: 5, slow: 6, stun: 7, gold: 8 },
  },
  skills: {
    url: './art/start/moves.webp',
    cols: 4,
    rows: 10,
    count: 40,
    tileW: 106,
    tileH: 106,
    imgW: 424,
    imgH: 1060,
  },
  flight: {
    url: './art/start/flight.webp',
    cols: 4,
    rows: 10,
    count: 40,
    tileW: 128,
    tileH: 128,
    imgW: 512,
    imgH: 1280,
  },
  map: {
    url: './art/deck/map.webp',
    imgW: 640,
    imgH: 640,
  },
  portraits: {
    imgW: 152,
    imgH: 152,
    getUrl(pilotId) {
      const id = PILOT_IDS.includes(pilotId) ? pilotId : 'vesk';
      return `./art/start/${id}.webp`;
    },
  },
  /**
   * Returns CSS style object for rendering an icon tile from any atlas at any box size.
   * Matches Starglade's percentage background-position & background-size slicing.
   */
  getIconStyle(atlasName, index = 0) {
    const atlas = this[atlasName] || this.items;
    const cols = atlas.cols || 3;
    const rows = atlas.rows || 3;
    const total = cols * rows;
    const idx = ((Math.floor(index) % total) + total) % total;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const posX = cols > 1 ? (col * 100) / (cols - 1) : 0;
    const posY = rows > 1 ? (row * 100) / (rows - 1) : 0;
    return {
      backgroundImage: `url("${atlas.url}")`,
      backgroundPosition: `${posX}% ${posY}%`,
      backgroundSize: `${cols * 100}% ${rows * 100}%`,
      backgroundRepeat: 'no-repeat',
    };
  },
  getIconCssText(atlasName, index = 0) {
    const s = this.getIconStyle(atlasName, index);
    return `background-image:${s.backgroundImage};background-position:${s.backgroundPosition};background-size:${s.backgroundSize};background-repeat:no-repeat;`;
  },
};
