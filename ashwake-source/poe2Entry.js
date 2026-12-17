import * as T from 'three';
import { mapWidth, mapDepth, halfWidth, halfDepth } from './world.js';
import { scene, finish, rawColliders } from './geometry.js';
import { terrain, nodes, height, clear, shore, paved } from './terrain.js';
import { sea, clock, day, animateFire } from './effects.js';
import { woods } from './wild.js';
import { landmarks } from './fort.js';
import { wrecks } from './wrecks.js';
import { castle } from './castle.js';
import { citadel } from './citadel.js';
import { skyline } from './sky.js';

export const ASHWAKE_SCALE = 18;
export const ASHWAKE_OFFSET_X = halfWidth * ASHWAKE_SCALE;
export const ASHWAKE_OFFSET_Z = halfDepth * ASHWAKE_SCALE;
export const ASHWAKE_WIDTH = mapWidth * ASHWAKE_SCALE;
export const ASHWAKE_DEPTH = mapDepth * ASHWAKE_SCALE;

let cached = null;

export function buildAshwakeWorld() {
  if (cached) return cached;

  terrain();
  sea();
  woods();
  landmarks();
  wrecks();
  castle();
  citadel();
  const updateSky = skyline();
  finish();
  const updateFire = animateFire();

  const group = new T.Group();
  group.name = 'Ashwake • Index2 World';
  while (scene.children.length > 0) {
    group.add(scene.children[0]);
  }
  group.position.set(ASHWAKE_OFFSET_X, 0, ASHWAKE_OFFSET_Z);
  group.scale.setScalar(ASHWAKE_SCALE);

  day.value = 1;

  function toEast(wx) {
    return (wx - ASHWAKE_OFFSET_X) / ASHWAKE_SCALE;
  }
  function toSouth(wz) {
    return (wz - ASHWAKE_OFFSET_Z) / ASHWAKE_SCALE;
  }
  function toWorld(east, south) {
    return [ASHWAKE_OFFSET_X + east * ASHWAKE_SCALE, ASHWAKE_OFFSET_Z + south * ASHWAKE_SCALE];
  }

  function getHeight(wx, wz) {
    const east = toEast(wx);
    const south = toSouth(wz);
    return height(east, south) * ASHWAKE_SCALE;
  }

  // Build fast 2D spatial hash grid of trees, boulders & ground-level building/wall colliders
  const CELL = 8;
  const obstacleGrid = new Map();
  let obstacleCount = 0;
  function insertObstacle(c) {
    const r = c.kind === 'circle' ? c.r : Math.max(c.hx, c.hz);
    const minCx = Math.floor((c.x - r) / CELL);
    const maxCx = Math.floor((c.x + r) / CELL);
    const minCz = Math.floor((c.z - r) / CELL);
    const maxCz = Math.floor((c.z + r) / CELL);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = `${cx}:${cz}`;
        let list = obstacleGrid.get(key);
        if (!list) {
          list = [];
          obstacleGrid.set(key, list);
        }
        list.push(c);
      }
    }
    obstacleCount++;
  }

  for (const c of rawColliders) {
    if (c.kind === 'circle') {
      insertObstacle(c);
    } else if (c.kind === 'box') {
      const gH = height(c.x, c.z);
      // Only keep solid walls/pillars/houses that intersect player body height above ground
      if (c.yMin <= gH + 2.8 && c.yMax >= gH + 0.65) {
        insertObstacle(c);
      }
    }
  }

  function hitsObstacle(east, south, margin) {
    const minCx = Math.floor((east - margin) / CELL);
    const maxCx = Math.floor((east + margin) / CELL);
    const minCz = Math.floor((south - margin) / CELL);
    const maxCz = Math.floor((south + margin) / CELL);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = obstacleGrid.get(`${cx}:${cz}`);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (c.kind === 'circle') {
            const dx = east - c.x;
            const dz = south - c.z;
            const rr = c.r + margin;
            if (dx * dx + dz * dz < rr * rr) return true;
          } else {
            if (Math.abs(east - c.x) < c.hx + margin && Math.abs(south - c.z) < c.hz + margin) {
              return true;
            }
          }
        }
      }
    }
    return false;
  }

  function isWalkable(wx, wz, radius = 10) {
    const east = toEast(wx);
    const south = toSouth(wz);
    if (east < -halfWidth + 3 || east > halfWidth - 3 || south < -halfDepth + 3 || south > halfDepth - 3) return false;
    const margin = Math.max(0.35, (radius || 10) / ASHWAKE_SCALE);
    // Keep southern deep sea blocked while allowing full open land + bridges/piers
    const onLandOrPier = south < shore(east) - Math.max(0.8, margin * 0.5) || clear(east, south, margin);
    if (!onLandOrPier) return false;
    // Block trees, boulders, walls, and buildings
    if (hitsObstacle(east, south, margin)) return false;
    return true;
  }

  function clampWalkable(wx, wz, prevX, prevZ, radius = 10) {
    if (isWalkable(wx, wz, radius)) return { x: wx, z: wz, blocked: false };
    if (isWalkable(wx, prevZ, radius)) return { x: wx, z: prevZ, blocked: true };
    if (isWalkable(prevX, wz, radius)) return { x: prevX, z: wz, blocked: true };
    // Smoothly push northward onto the shore if sliding against the southern coastline
    const east = toEast(wx);
    const shoreZ = ASHWAKE_OFFSET_Z + (shore(east) - 1.5) * ASHWAKE_SCALE;
    if (wz > shoreZ && isWalkable(wx, shoreZ, radius)) {
      return { x: wx, z: shoreZ, blocked: true };
    }
    return { x: prevX, z: prevZ, blocked: true };
  }

  function isWater(wx, wz) {
    return getHeight(wx, wz) < -2;
  }

  function findNearestWalkable(wx, wz, maxStep = 24) {
    if (isWalkable(wx, wz)) return { x: wx, z: wz };
    const step = 28;
    for (let r = 1; r <= maxStep; r++) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const nx = wx + Math.cos(ang) * r * step;
        const nz = wz + Math.sin(ang) * r * step;
        if (isWalkable(nx, nz)) return { x: nx, z: nz };
      }
    }
    const [fx, fz] = toWorld(nodes.landing[0], nodes.landing[1]);
    return { x: fx, z: fz };
  }

  // Generate procedural minimap canvas matching Index2's coastline, roads & landmarks
  const minimapCanvas = document.createElement('canvas');
  minimapCanvas.width = 512;
  minimapCanvas.height = 328;
  const mctx = minimapCanvas.getContext('2d');
  mctx.fillStyle = '#071b29';
  mctx.fillRect(0, 0, 512, 328);

  const toMX = (east) => ((east + halfWidth) / mapWidth) * 512;
  const toMY = (south) => ((south + halfDepth) / mapDepth) * 328;

  // Draw island landmass above shoreline
  mctx.fillStyle = '#1b3640';
  mctx.beginPath();
  mctx.moveTo(0, 0);
  mctx.lineTo(512, 0);
  for (let east = halfWidth; east >= -halfWidth; east -= 4) {
    mctx.lineTo(toMX(east), toMY(shore(east)));
  }
  mctx.closePath();
  mctx.fill();

  // Draw walkable clear mask & highland contours
  const imgData = mctx.getImageData(0, 0, 512, 328);
  const px = imgData.data;
  for (let py = 0; py < 328; py++) {
    const south = (py / 328) * mapDepth - halfDepth;
    for (let pxx = 0; pxx < 512; pxx++) {
      const east = (pxx / 512) * mapWidth - halfWidth;
      if (clear(east, south)) {
        const idx = (py * 512 + pxx) * 4;
        const h = height(east, south);
        const boost = Math.max(0, Math.min(28, Math.round(h * 5)));
        px[idx] = 48 + boost;
        px[idx + 1] = 74 + boost;
        px[idx + 2] = 84 + boost;
        px[idx + 3] = 255;
      }
    }
  }
  mctx.putImageData(imgData, 0, 0);

  // Draw main paved roads
  mctx.strokeStyle = 'rgba(202, 186, 150, 0.48)';
  mctx.lineWidth = 3;
  mctx.lineCap = 'round';
  mctx.lineJoin = 'round';
  for (const path of paved) {
    mctx.beginPath();
    path.forEach(([e, s], idx) => {
      if (idx === 0) mctx.moveTo(toMX(e), toMY(s));
      else mctx.lineTo(toMX(e), toMY(s));
    });
    mctx.stroke();
  }

  // Draw major landmark nodes
  for (const [key, [e, s, r]] of Object.entries(nodes)) {
    mctx.fillStyle = key === 'keep' ? 'rgba(255, 118, 92, 0.7)' : key === 'plaza' ? 'rgba(255, 198, 108, 0.7)' : 'rgba(130, 210, 235, 0.35)';
    mctx.beginPath();
    mctx.arc(toMX(e), toMY(s), Math.max(2, r * 0.32), 0, Math.PI * 2);
    mctx.fill();
  }
  // Convert all 39+ Ashwake nodes into poe2 world coordinates
  const worldNodes = {};
  for (const [k, [e, s, r]] of Object.entries(nodes)) {
    const [wx, wz] = toWorld(e, s);
    worldNodes[k] = { x: wx, z: wz, radius: r * ASHWAKE_SCALE };
  }

  function update(t) {
    clock.value = t;
    updateFire(t);
    updateSky(0.85);
  }

  cached = {
    group,
    update,
    getHeight,
    isWalkable,
    clampWalkable,
    isWater,
    findNearestWalkable,
    worldNodes,
    minimapCanvas,
    mapWidth: ASHWAKE_WIDTH,
    mapDepth: ASHWAKE_DEPTH,
    bounds: { minX: 80, maxX: ASHWAKE_WIDTH - 80, minZ: 80, maxZ: ASHWAKE_DEPTH - 80 },
    spawnPos: { x: worldNodes.landing.x, z: worldNodes.landing.z },
  };
  return cached;
}
