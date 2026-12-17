// PoE 2 ARPG 3D VFX Engine — calibrated for Starglade 3840x3840 world space (~68-unit tall heroes, UNIT_SCALE = 26)

import { createGearModels } from './gearModels.js';
import { createFrostEffects } from './frostVolley.js';

export function createVfxManager(scene, THREE, { unitScale = 26 } = {}) {
  const S = unitScale; // world units per ARPG meter
  const activeEffects = [];
  const particles = [];

  // Shared lightweight unit geometries (never disposed per-effect)
  const geoSphere = new THREE.SphereGeometry(1, 10, 8);
  const geoBox = new THREE.BoxGeometry(1, 1, 1);
  const geoCyl = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
  const geoCone = new THREE.ConeGeometry(0.5, 1, 7);
  const geoRing = new THREE.RingGeometry(0.72, 1.0, 28);
  const geoRingThin = new THREE.RingGeometry(0.86, 1.0, 32);
  const geoDisc = new THREE.RingGeometry(0.01, 1.0, 28);
  const geoPlane = new THREE.PlaneGeometry(1, 1);
  const frost = createFrostEffects(THREE, scene, geoPlane, addEffect);
  const geoArc = new THREE.RingGeometry(0.42, 1.0, 18, 1, -Math.PI * 0.42, Math.PI * 0.84);
  const geoTorus = THREE.TorusGeometry ? new THREE.TorusGeometry(1, 0.09, 8, 28) : geoRingThin;

  const UP = new THREE.Vector3(0, 1, 0);
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const tmpMid = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();

  function makeBasicMat(color, opacity = 0.85, additive = true, doubleSide = true) {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });
  }

  function addEffect(obj, duration, onUpdate, onDone = null) {
    scene.add(obj);
    const fx = { obj, age: 0, duration: Math.max(0.05, duration), onUpdate, onDone };
    activeEffects.push(fx);
    return fx;
  }

  function disposeObjMaterials(root) {
    root.traverse((child) => {
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose?.());
        else child.material.dispose?.();
      }
    });
  }

  function spawnParticle(x, y, z, vx, vy, vz, color, size = 7, duration = 0.45, gravity = 360) {
    if (particles.length > 260) return;
    const mat = makeBasicMat(color, 0.95, true, false);
    const mesh = new THREE.Mesh(geoBox, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(size);
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    scene.add(mesh);
    particles.push({
      mesh,
      mat,
      vx,
      vy,
      vz,
      age: 0,
      duration,
      size,
      gravity,
      spinX: (Math.random() - 0.5) * 10,
      spinY: (Math.random() - 0.5) * 10,
    });
  }

  function spawnHitBurst(x, y, z, color = 0xffb347, count = 8, scale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = (80 + Math.random() * 170) * scale;
      const vy = (70 + Math.random() * 165) * scale;
      spawnParticle(
        x,
        y + 24,
        z,
        Math.cos(ang) * spd,
        vy,
        Math.sin(ang) * spd,
        color,
        (4.5 + Math.random() * 6.5) * scale,
        0.24 + Math.random() * 0.26,
        420
      );
    }
  }

  function spawnShockwave(x, y, z, maxRadius = 140, color = 0xff8c3a, duration = 0.42, fillAlpha = 0.34) {
    // Replace ground rings with radial energy spark burst (no flat ground ring/disc)
    const count = Math.max(6, Math.min(14, Math.round(maxRadius / 18)));
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = maxRadius * (1.2 + Math.random() * 0.7);
      spawnParticle(
        x,
        y + 18,
        z,
        Math.cos(ang) * spd,
        40 + Math.random() * 80,
        Math.sin(ang) * spd,
        color,
        5.5 + Math.random() * 4,
        Math.min(0.36, duration),
        240
      );
    }
  }

  function spawnFissure(x, y, z, dirX, dirZ, length = 220, width = 76, color = 0xff6b2b, duration = 0.65) {
    const group = new THREE.Group();
    group.position.set(x, y + 4, z);
    const yaw = Math.atan2(dirX, dirZ);
    group.rotation.y = yaw;

    const stripMat = makeBasicMat(color, 0.85, true, true);
    const strip = new THREE.Mesh(geoBox, stripMat);
    strip.scale.set(width * 0.42, 4, length);
    strip.position.set(0, 2, length * 0.5);
    group.add(strip);

    const spikes = [];
    const spikeMat = makeBasicMat(0xffd27d, 0.92, true, false);
    const count = 6;
    for (let i = 0; i < count; i++) {
      const f = (i + 0.55) / count;
      const cone = new THREE.Mesh(geoCone, spikeMat);
      const sideOff = (i % 2 === 0 ? 1 : -1) * width * 0.2;
      cone.position.set(sideOff, 0, f * length);
      cone.scale.set(width * 0.34, 4, width * 0.34);
      group.add(cone);
      spikes.push({ mesh: cone, delay: f * 0.3, maxH: (34 + Math.random() * 26) * (0.7 + f * 0.5) });
    }

    addEffect(group, duration, (t) => {
      const fade = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);
      stripMat.opacity = 0.85 * fade;
      spikeMat.opacity = 0.92 * fade;
      for (const s of spikes) {
        const localT = Math.max(0, Math.min(1, (t - s.delay) / 0.25));
        const h = Math.sin(Math.min(1, localT) * Math.PI * 0.5) * s.maxH * fade;
        s.mesh.scale.y = Math.max(1, h);
        s.mesh.position.y = h * 0.5;
      }
    });
  }

  function spawnSlashArc(x, y, z, yaw, radius = 120, color = 0xffcf70, duration = 0.26) {
    const group = new THREE.Group();
    group.position.set(x, y + 32, z);
    // Align yaw where yaw = atan2(dz, dx)
    group.rotation.y = -yaw + Math.PI / 2;

    const mat = makeBasicMat(color, 0.92, true, true);
    const arc = new THREE.Mesh(geoArc, mat);
    arc.rotation.x = -Math.PI / 2;
    arc.rotation.z = -Math.PI / 2;
    arc.scale.set(radius, radius, 1);
    group.add(arc);

    addEffect(group, duration, (t) => {
      arc.rotation.z = -Math.PI / 2 + (t - 0.5) * 1.15;
      const sc = radius * (0.85 + t * 0.28);
      arc.scale.set(sc, sc, 1);
      mat.opacity = (1 - t) * 0.92;
    });
  }

  function spawnWhirlwind(followFn, radius = 125, color = 0xe8b86d, duration = 0.44) {
    const group = new THREE.Group();
    const mat1 = makeBasicMat(color, 0.82, true, true);
    const mat2 = makeBasicMat(0xffffff, 0.58, true, true);

    const blade1 = new THREE.Mesh(geoArc, mat1);
    blade1.rotation.x = -Math.PI / 2;
    blade1.scale.set(radius, radius, 1);
    group.add(blade1);

    const blade2 = new THREE.Mesh(geoArc, mat2);
    blade2.rotation.x = -Math.PI / 2;
    blade2.rotation.z = Math.PI;
    blade2.scale.set(radius * 0.84, radius * 0.84, 1);
    group.add(blade2);

    const ring = new THREE.Mesh(geoRingThin, mat1);
    ring.rotation.x = -Math.PI / 2;
    ring.scale.set(radius * 1.04, radius * 1.04, 1);
    group.add(ring);

    const p0 = followFn();
    if (p0) group.position.set(p0.x, p0.y + 30, p0.z);

    addEffect(group, duration, (t, dt) => {
      const p = followFn();
      if (p) group.position.set(p.x, p.y + 30, p.z);
      group.rotation.y += dt * 16;
      const fade = 1 - Math.pow(t, 2);
      mat1.opacity = 0.82 * fade;
      mat2.opacity = 0.58 * fade;
    });
  }

  function spawnLightningChain(points, color = 0x6ce5ff, duration = 0.3) {
    if (!points || points.length < 2) return;
    const group = new THREE.Group();
    const coreMat = makeBasicMat(0xffffff, 0.98, true, false);
    const glowMat = makeBasicMat(color, 0.72, true, false);

    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const subSegments = 5;
      let prevX = p0.x;
      let prevY = p0.y + 34;
      let prevZ = p0.z;

      for (let s = 1; s <= subSegments; s++) {
        const f = s / subSegments;
        const jitter = s === subSegments ? 0 : 22;
        const nx = p0.x + (p1.x - p0.x) * f + (Math.random() - 0.5) * jitter;
        const ny = (p0.y + (p1.y - p0.y) * f) + 34 + (Math.random() - 0.5) * jitter * 0.6;
        const nz = p0.z + (p1.z - p0.z) * f + (Math.random() - 0.5) * jitter;

        tmpA.set(prevX, prevY, prevZ);
        tmpB.set(nx, ny, nz);
        tmpDir.subVectors(tmpB, tmpA);
        const len = tmpDir.length();
        if (len > 0.5) {
          tmpMid.addVectors(tmpA, tmpB).multiplyScalar(0.5);
          tmpDir.normalize();
          tmpQuat.setFromUnitVectors(UP, tmpDir);

          const beam = new THREE.Mesh(geoBox, coreMat);
          beam.position.copy(tmpMid);
          beam.quaternion.copy(tmpQuat);
          beam.scale.set(2.8, len, 2.8);
          group.add(beam);

          const halo = new THREE.Mesh(geoBox, glowMat);
          halo.position.copy(tmpMid);
          halo.quaternion.copy(tmpQuat);
          halo.scale.set(8.0, len, 8.0);
          group.add(halo);
        }

        prevX = nx;
        prevY = ny;
        prevZ = nz;
      }

      const orb = new THREE.Mesh(geoSphere, glowMat);
      orb.position.set(p1.x, p1.y + 34, p1.z);
      orb.scale.setScalar(16);
      group.add(orb);
    }

    addEffect(group, duration, (t) => {
      const flicker = 0.72 + 0.28 * Math.sin(t * 48);
      coreMat.opacity = (1 - t) * flicker;
      glowMat.opacity = (1 - t) * 0.72 * flicker;
    });
  }

  function spawnMeteor(x, y, z, radius = 165, color = 0xff5a1f, fallDuration = 0.58, onImpact = null) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const outerMat = makeBasicMat(color, 0.9, true, true);
    const outer = new THREE.Mesh(geoRingThin, outerMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 4.5;
    outer.scale.set(radius, radius, 1);
    group.add(outer);

    const fillMat = makeBasicMat(color, 0.28, true, true);
    const fill = new THREE.Mesh(geoDisc, fillMat);
    fill.rotation.x = -Math.PI / 2;
    fill.position.y = 4.0;
    fill.scale.set(4, 4, 1);
    group.add(fill);

    const meteorMat = makeBasicMat(0xffe09a, 0.98, true, false);
    const meteor = new THREE.Mesh(geoSphere, meteorMat);
    meteor.scale.setScalar(26);
    group.add(meteor);

    const auraMat = makeBasicMat(color, 0.62, true, false);
    const aura = new THREE.Mesh(geoSphere, auraMat);
    aura.scale.setScalar(1.75);
    meteor.add(aura);

    const startH = 540;
    const startOffX = -170;
    const startOffZ = -110;

    addEffect(
      group,
      fallDuration,
      (t) => {
        const ease = t * t;
        meteor.position.set(startOffX * (1 - ease), startH * (1 - ease) + 18, startOffZ * (1 - ease));
        fill.scale.set(Math.max(4, radius * t), Math.max(4, radius * t), 1);
        fillMat.opacity = 0.16 + t * 0.36;
        if (Math.random() < 0.72) {
          spawnParticle(
            x + meteor.position.x,
            y + meteor.position.y,
            z + meteor.position.z,
            (Math.random() - 0.5) * 70,
            40 + Math.random() * 60,
            (Math.random() - 0.5) * 70,
            color,
            10,
            0.32,
            100
          );
        }
      },
      () => {
        spawnShockwave(x, y, z, radius * 1.15, color, 0.52, 0.48);
        spawnShockwave(x, y, z, radius * 0.72, 0xffe49e, 0.34, 0.55);
        spawnHitBurst(x, y + 10, z, color, 18, 1.55);
        if (onImpact) onImpact();
      }
    );
  }

  function spawnArrowRain(x, y, z, radius = 170, color = 0x7dd3fc, duration = 0.78) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const shaftMat = makeBasicMat(color, 0.94, true, false);
    const tipMat = makeBasicMat(0xffffff, 0.98, true, false);
    const arrows = [];
    for (let i = 0; i < 28; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * radius * 0.92;
      const arrowWrap = new THREE.Group();

      const shaft = new THREE.Mesh(geoBox, shaftMat);
      shaft.scale.set(2.4, 46, 2.4);
      arrowWrap.add(shaft);

      const tip = new THREE.Mesh(geoCone, tipMat);
      tip.rotation.x = Math.PI;
      tip.position.y = -26;
      tip.scale.set(6.5, 14, 6.5);
      arrowWrap.add(tip);

      const fin = new THREE.Mesh(geoBox, tipMat);
      fin.position.y = 20;
      fin.scale.set(10, 6, 1.8);
      arrowWrap.add(fin);

      arrowWrap.rotation.z = 0.18;
      const tx = Math.cos(a) * dist;
      const tz = Math.sin(a) * dist;
      arrowWrap.position.set(tx, 460, tz);
      group.add(arrowWrap);
      arrows.push({ mesh: arrowWrap, tx, tz, delay: Math.random() * 0.55, hitDone: false });
    }

    addEffect(group, duration, (t) => {
      for (const ar of arrows) {
        const lt = (t - ar.delay) / 0.28;
        if (lt < 0) {
          ar.mesh.visible = false;
        } else if (lt <= 1) {
          ar.mesh.visible = true;
          ar.mesh.position.set(ar.tx - (1 - lt) * 60, (1 - lt) * 420 + 14, ar.tz);
        } else {
          ar.mesh.visible = false;
          if (!ar.hitDone) {
            ar.hitDone = true;
            spawnParticle(
              x + ar.tx,
              y + 8,
              z + ar.tz,
              (Math.random() - 0.5) * 80,
              70,
              (Math.random() - 0.5) * 80,
              color,
              5.5,
              0.24,
              320
            );
          }
        }
      }
    });
  }

  function spawnTelegraph(x, y, z, radius = 150, color = 0xff2b3d, duration = 1.0, kind = 'circle', onComplete = null) {
    const group = new THREE.Group();
    group.position.set(x, y + 5, z);

    const borderMat = makeBasicMat(color, 0.95, true, true);
    const border = new THREE.Mesh(geoRingThin, borderMat);
    border.rotation.x = -Math.PI / 2;
    border.scale.set(radius, radius, 1);
    group.add(border);

    const fillMat = makeBasicMat(color, 0.22, true, true);
    const fill = new THREE.Mesh(kind === 'donut' ? geoRing : geoDisc, fillMat);
    fill.rotation.x = -Math.PI / 2;
    fill.scale.set(4, 4, 1);
    group.add(fill);

    addEffect(
      group,
      duration,
      (t) => {
        const s = Math.max(4, radius * t);
        fill.scale.set(s, s, 1);
        fillMat.opacity = 0.16 + t * 0.36;
        borderMat.opacity = 0.72 + 0.28 * Math.sin(t * 24);
      },
      () => {
        if (onComplete) onComplete();
      }
    );
  }

  function spawnDodgeTrail(x, y, z, color = 0x99e6ff) {
    spawnShockwave(x, y, z, 52, color, 0.24, 0.26);
    spawnHitBurst(x, y + 8, z, color, 5, 0.65);
  }

  function createAuraRing(radius = 52, color = 0xffc84a, innerGlow = false) {
    const group = new THREE.Group();
    const ringMat = makeBasicMat(color, 0.8, true, true);
    const ring = new THREE.Mesh(geoRingThin, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 4.5;
    ring.scale.set(radius, radius, 1);
    group.add(ring);

    if (innerGlow) {
      const discMat = makeBasicMat(color, 0.16, true, true);
      const disc = new THREE.Mesh(geoDisc, discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 3.8;
      disc.scale.set(radius * 0.92, radius * 0.92, 1);
      group.add(disc);
    }
    return group;
  }

  function createLootBeamTexture() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Horizontal profile: thicker bright core with rich outer glow
    const hGrad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    hGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    hGrad.addColorStop(0.15, 'rgba(255,255,255,0.14)');
    hGrad.addColorStop(0.32, 'rgba(255,255,255,0.48)');
    hGrad.addColorStop(0.42, 'rgba(255,255,255,0.92)');
    hGrad.addColorStop(0.5, 'rgba(255,255,255,1.0)');
    hGrad.addColorStop(0.58, 'rgba(255,255,255,0.92)');
    hGrad.addColorStop(0.68, 'rgba(255,255,255,0.48)');
    hGrad.addColorStop(0.85, 'rgba(255,255,255,0.14)');
    hGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Vertical fade: strong from base up through mid-beam, smoothly tapering to transparent at top
    ctx.globalCompositeOperation = 'destination-in';
    const vGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    vGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    vGrad.addColorStop(0.14, 'rgba(255,255,255,0.25)');
    vGrad.addColorStop(0.40, 'rgba(255,255,255,0.72)');
    vGrad.addColorStop(0.78, 'rgba(255,255,255,0.98)');
    vGrad.addColorStop(0.95, 'rgba(255,255,255,1.0)');
    vGrad.addColorStop(1.0, 'rgba(255,255,255,0.45)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  const fallbackBeamTex = createLootBeamTexture();
  const beamTexCache = new Map();
  const pendingBeamMats = [];
  let beamBaseImg = null;
  let beamBaseReady = false;

  const gearModels = createGearModels(THREE);

  function groundFalloff() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(0.35, '#ffffffbb');
    gradient.addColorStop(1, '#ffffff00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }
  const groundMap = groundFalloff();

  function buildColoredBeamTexture(colorHex) {
    if (typeof document === 'undefined' || !beamBaseReady || !beamBaseImg) return null;
    const w = beamBaseImg.naturalWidth || beamBaseImg.width || 240;
    const h = beamBaseImg.naturalHeight || beamBaseImg.height || 600;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(beamBaseImg, 0, 0, w, h);

    const target = new THREE.Color(colorHex);
    const hsl = {};
    target.getHSL(hsl);
    const isOrange = hsl.s > 0.25 && hsl.h >= 0.04 && hsl.h <= 0.115;

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const tr = target.r * 255;
    const tg = target.g * 255;
    const tb = target.b * 255;
    const halfW = w * 0.5;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w * 4;
      for (let x = 0; x < w; x++) {
        const i = rowOff + x * 4;
        const a = data[i + 3];
        if (a === 0) continue;

        // Strip outer misty wisps/smoke, keeping only the bright central beam + tight core glow
        const dx = Math.abs(x - halfW) / halfW;
        if (dx >= 0.22) {
          data[i + 3] = 0;
          continue;
        }
        const centerEnv = Math.pow(Math.max(0, 1 - dx / 0.22), 1.8);

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
        const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
        const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Suppress faint outer mist pixels while keeping strong core light
        const mistCut = lum < 0.55 ? Math.max(0, (lum - 0.2) / 0.35) : 1;
        data[i + 3] = Math.round(a * centerEnv * mistCut);
        if (data[i + 3] === 0) continue;

        if (!isOrange) {
          const colorMix = Math.min(1, sat * 1.45);
          const lumGain = 0.45 + 0.78 * lum;
          const white = 255 * Math.min(1, lum * 1.05);
          data[i] = Math.min(255, Math.round(white + (tr * lumGain - white) * colorMix));
          data[i + 1] = Math.min(255, Math.round(white + (tg * lumGain - white) * colorMix));
          data[i + 2] = Math.min(255, Math.round(white + (tb * lumGain - white) * colorMix));
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function getLootBeamTextureForColor(color) {
    const key = `#${new THREE.Color(color).getHexString()}`;
    if (beamTexCache.has(key)) return beamTexCache.get(key);
    if (!beamBaseReady) return null;
    const tex = buildColoredBeamTexture(key);
    if (tex) beamTexCache.set(key, tex);
    return tex;
  }

  if (typeof Image !== 'undefined') {
    beamBaseImg = new Image();
    beamBaseImg.crossOrigin = 'anonymous';
    beamBaseImg.onload = () => {
      beamBaseReady = true;
      for (const entry of pendingBeamMats) {
        const tex = getLootBeamTextureForColor(entry.colorKey);
        if (tex) {
          entry.mat.map = tex;
          entry.mat.color.setHex(0xffffff);
          entry.mat.needsUpdate = true;
        }
      }
      pendingBeamMats.length = 0;
    };
    beamBaseImg.src = './art/vfx/loot_beam_orange.png';
  }

  function createLootVisual(color = 0xffd25a, beamHeight = 0, gear = null) {
    const group = new THREE.Group();

    const coreMat = makeBasicMat(color, 0.92, false, false);
    const core = new THREE.Mesh(geoSphere, coreMat);
    core.scale.setScalar(6);
    core.position.y = 10;
    core.visible = !gear;
    group.add(core);

    let model = null;
    let baseGlow = null;
    if (gear) {
      const index = gear.iconIndex;
      const baseSize = index <= 6 ? (index === 6 ? 44 : 55) :
        index >= 17 && index <= 21 ? 32 : index === 23 ? 36 : 46;
      const size = baseSize * 0.5;
      const underlay = (color, opacity, width, blending) => {
        const mat = new THREE.MeshBasicMaterial({
          map: groundMap, color, transparent: true, depthWrite: false, opacity, blending,
        });
        const plane = new THREE.Mesh(geoPlane, mat);
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = 2;
        plane.scale.set(width, width, 1);
        group.add(plane);
        return plane;
      };
      const shadow = underlay(0x080311, 0.94, size * 1.18, THREE.NormalBlending);
      shadow.renderOrder = 1;
      shadow.position.y = 1.5;
      baseGlow = underlay(color, 0.52, size * 1.72, THREE.AdditiveBlending);
      baseGlow.renderOrder = 0;
      const mesh = gearModels.make(index);
      mesh.scale.setScalar(size);
      group.add(mesh);
      const phase = Math.random() * Math.PI * 2;
      const lean = index <= 6 || index === 22 ? -0.46 : 0;
      const height = size * mesh.geometry.boundingSphere.radius + 1;
      model = { mesh, shadow, phase, lean, height };
    }

    let beam = null;
    let beamMeta = null;
    if (beamHeight > 10) {
      const colorKey = `#${new THREE.Color(color).getHexString()}`;
      const spriteTex = getLootBeamTextureForColor(colorKey);
      const beamMat = new THREE.MeshBasicMaterial({
        color: spriteTex ? 0xffffff : new THREE.Color(color).offsetHSL(0, 0.16, -0.08),
        map: spriteTex || fallbackBeamTex || null,
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
      });
      if (!spriteTex) {
        pendingBeamMats.push({ mat: beamMat, colorKey });
      }
      beam = new THREE.Mesh(geoPlane, beamMat);
      const beamWidth = Math.round(beamHeight * 0.4);
      beam.scale.set(beamWidth, beamHeight, 1);
      beam.position.y = beamHeight * 0.46;
      group.add(beam);

      // Animated inner shimmer streak
      const pulseMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        map: fallbackBeamTex || null,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const beamPulse = new THREE.Mesh(geoPlane, pulseMat);
      beamPulse.scale.set(beamWidth * 0.42, beamHeight * 0.95, 1);
      beamPulse.position.y = beamHeight * 0.46;
      group.add(beamPulse);

      // Rising light motes inside the beam
      const motes = [];
      for (let m = 0; m < 5; m++) {
        const moteMat = makeBasicMat(0xffffff, 0.85, true, false);
        const mote = new THREE.Mesh(geoBox, moteMat);
        mote.scale.setScalar(2.6);
        mote.position.set(0, 14 + m * (beamHeight * 0.16), 0);
        group.add(mote);
        motes.push({ mesh: mote, mat: moteMat, phaseOffset: m * 0.2, swayPhase: m * 1.7 });
      }

      beamMeta = { baseWidth: beamWidth, beamHeight, beamPulse, pulseMat, baseGlow, baseGlowMat: baseGlow?.material, glowSize: baseGlow?.scale.x, motes };
    }

    return {
      group, core, model, beam, beamMeta,
      dispose() {
        scene.remove(group);
        for (const child of group.children) {
          if (child !== model?.mesh) child.material.dispose();
        }
      },
    };
  }

  function createPortalVisual(x, y, z, color = 0x5be8ff) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const torusMat = makeBasicMat(color, 0.92, true, true);
    const torus = new THREE.Mesh(geoTorus, torusMat);
    torus.position.y = 66;
    torus.scale.set(46, 62, 14);
    group.add(torus);

    const coreMat = makeBasicMat(0x2865ff, 0.45, true, true);
    const core = new THREE.Mesh(geoDisc, coreMat);
    core.position.y = 66;
    core.scale.set(42, 58, 1);
    group.add(core);

    const baseMat = makeBasicMat(color, 0.72, true, true);
    const base = new THREE.Mesh(geoRingThin, baseMat);
    base.rotation.x = -Math.PI / 2;
    base.position.y = 4.5;
    base.scale.set(78, 78, 1);
    group.add(base);

    scene.add(group);
    return {
      group,
      update(t) {
        torus.rotation.z = t * 1.8;
        base.rotation.z = -t * 1.2;
        const pulse = 1 + Math.sin(t * 4) * 0.08;
        core.scale.set(42 * pulse, 58 * pulse, 1);
      },
      destroy() {
        scene.remove(group);
        disposeObjMaterials(group);
      },
    };
  }

  function createProjectileVisual(color = 0xff7733, style = 'orb', scale = 1) {
    if (style === 'rime' || style === 'prism' || style === 'crystal_arrow') {
      return frost.arrow(style);
    }
    const group = new THREE.Group();
    const sc = scale * (S * 0.55);
    const core = new THREE.Mesh(geoSphere, makeBasicMat(0xffffff, 0.98, true, false));
    core.scale.setScalar(0.55 * sc);
    const glow = new THREE.Mesh(geoSphere, makeBasicMat(color, 0.84, true, false));
    glow.scale.setScalar(1.1 * sc);
    group.add(core, glow);
    scene.add(group);
    return {
      group,
      destroy() {
        scene.remove(group);
        disposeObjMaterials(group);
      },
    };
  }

  function update(dt) {
    for (let i = activeEffects.length - 1; i >= 0; i--) {
      const fx = activeEffects[i];
      fx.age += dt;
      const t = Math.min(1, fx.age / fx.duration);
      fx.onUpdate(t, dt);
      if (fx.age >= fx.duration) {
        scene.remove(fx.obj);
        disposeObjMaterials(fx.obj);
        if (fx.onDone) fx.onDone();
        activeEffects.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.duration) {
        scene.remove(p.mesh);
        p.mat.dispose?.();
        particles.splice(i, 1);
        continue;
      }
      const t = p.age / p.duration;
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.spinX * dt;
      p.mesh.rotation.y += p.spinY * dt;
      const s = p.size * (1 - t * 0.75);
      p.mesh.scale.setScalar(Math.max(0.5, s));
      p.mat.opacity = (1 - t) * 0.95;
    }
  }

  function spawnLootHomingVfx(startX, startY, startZ, getTarget, color = 0xfbbf24) {
    const group = new THREE.Group();
    const coreMat = makeBasicMat(0xffffff, 0.96, true, false);
    const core = new THREE.Mesh(geoSphere, coreMat);
    core.scale.setScalar(6.5);

    const haloMat = makeBasicMat(color, 0.62, true, false);
    const halo = new THREE.Mesh(geoSphere, haloMat);
    halo.scale.setScalar(14);
    group.add(core, halo);

    // 7-node flowing ribbon trail that follows the head's path
    const TRAIL_LEN = 7;
    const trailNodes = [];
    const trailPos = [];
    for (let i = 0; i < TRAIL_LEN; i++) {
      const ratio = 1 - (i + 1) / (TRAIL_LEN + 1);
      const tMat = makeBasicMat(i % 2 === 0 ? color : 0xffffff, 0.72 * ratio, true, false);
      const tMesh = new THREE.Mesh(geoSphere, tMat);
      tMesh.scale.setScalar(9.5 * ratio);
      group.add(tMesh);
      trailNodes.push({ mesh: tMesh, mat: tMat, ratio });
      trailPos.push({ x: startX, y: startY + 18, z: startZ });
    }

    let px = startX;
    let py = startY + 18;
    let pz = startZ;
    let vy = 120;
    let elapsed = 0;
    let trailAcc = 0;

    let fxRef = null;
    fxRef = addEffect(group, 2.4, (t, dt) => {
      elapsed += dt;
      const target = getTarget();
      const tx = target.x;
      const ty = target.y;
      const tz = target.z;
      const dx = tx - px;
      const dy = ty - py;
      const dz = tz - pz;
      const dist = Math.hypot(dx, dy, dz);

      if (dist <= 22) {
        // Arrival burst on hero
        spawnHitBurst(tx, ty, tz, color, 5, 0.48);
        if (fxRef) fxRef.age = fxRef.duration;
        return;
      }

      // Always faster than hero movement speed, accelerating smoothly as it homes in
      const speed = 780 + elapsed * 720;
      const step = Math.min(dist, speed * dt);
      px += (dx / dist) * step;
      pz += (dz / dist) * step;
      vy = Math.max(-260, vy - 540 * dt);
      py += ((dy / dist) * step) + vy * dt * Math.max(0, 1 - elapsed * 3.5);

      core.position.set(px, py, pz);
      halo.position.set(px, py, pz);
      halo.scale.setScalar(13 + Math.sin(elapsed * 24) * 2.5);

      // Shift trail history so the ribbon curves smoothly behind the head
      trailAcc += dt;
      if (trailAcc >= 0.014) {
        trailAcc = 0;
        for (let i = TRAIL_LEN - 1; i > 0; i--) {
          trailPos[i].x = trailPos[i - 1].x;
          trailPos[i].y = trailPos[i - 1].y;
          trailPos[i].z = trailPos[i - 1].z;
        }
        trailPos[0].x = px;
        trailPos[0].y = py;
        trailPos[0].z = pz;
      }
      for (let i = 0; i < TRAIL_LEN; i++) {
        trailNodes[i].mesh.position.set(trailPos[i].x, trailPos[i].y, trailPos[i].z);
      }

      if (Math.random() < 0.55) {
        spawnParticle(px, py, pz, (Math.random() - 0.5) * 45, 25 + Math.random() * 45, (Math.random() - 0.5) * 45, color, 3.8, 0.24, 60);
      }
    });
  }

  function clear() {
    for (const fx of activeEffects) {
      scene.remove(fx.obj);
      disposeObjMaterials(fx.obj);
    }
    activeEffects.length = 0;

    for (const p of particles) {
      scene.remove(p.mesh);
      p.mat.dispose?.();
    }
    particles.length = 0;
  }

  return {
    spawnParticle,
    spawnHitBurst,
    spawnShockwave,
    spawnFissure,
    spawnSlashArc,
    spawnWhirlwind,
    spawnLightningChain,
    spawnMeteor,
    spawnArrowRain,
    spawnTelegraph,
    spawnDodgeTrail,
    spawnLootHomingVfx,
    createAuraRing,
    createLootVisual,
    createPortalVisual,
    createProjectileVisual,
    spawnFrostArc: frost.release,
    spawnFrostImpact: frost.impact,
    update,
    clear,
    dispose() {
      clear();
      frost.dispose();
      groundMap.dispose();
      fallbackBeamTex?.dispose();
      gearModels.dispose();
      for (const tex of beamTexCache.values()) tex.dispose();
    },
  };
}
