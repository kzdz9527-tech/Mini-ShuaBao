// ============================================================================
// poe2/ui/heroPreview3d.js — Transparent 3D Live Idle Character Preview
// ============================================================================

import { THREE, createHeroRig } from '../assetBridge.js';
import { createFrostArcher } from '../engine/frostArcher.js';

const PILOT_BY_CLASS = {
  vesk: 'vesk',
  sola: 'sola',
  kiri: 'frostplume',
  nix: 'nix',
};

export function createHeroPreview3d() {
  const canvas = document.createElement('canvas');
  canvas.className = 'poe-char-3d-canvas';
  canvas.width = 320;
  canvas.height = 400;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 320 / 400, 1, 1000);
  camera.position.set(0, 44, 152);
  camera.lookAt(0, 32, 0);

  const hemi = new THREE.HemisphereLight(0xeef6ff, 0x263244, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.6);
  keyLight.position.set(60, 130, 110);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.95);
  rimLight.position.set(-90, 80, -80);
  scene.add(rimLight);

  let renderer = null;
  let currentClassId = null;
  let rig = null;
  let running = false;
  let rafId = 0;
  let lastTime = 0;
  let userYaw = 0; // 0 = facing straight toward the camera (+Z)
  let dragging = false;
  let dragStartX = 0;
  let dragStartYaw = 0;

  function ensureRenderer() {
    if (renderer) return renderer;
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    return renderer;
  }

  function setClass(classId = 'kiri') {
    if (currentClassId === classId && rig) return;
    currentClassId = classId;
    if (rig) {
      scene.remove(rig.root);
      rig.dispose?.();
      rig = null;
    }
    const pilotId = PILOT_BY_CLASS[classId] || 'vesk';
    rig = pilotId === 'frostplume'
      ? createFrostArcher(THREE)
      : createHeroRig(pilotId, { scale: 1.0, detail: 'high' });
    rig.root.position.set(0, 0, 0);
    scene.add(rig.root);
  }

  function resizeToHost() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    const r = ensureRenderer();
    if (canvas.width !== w || canvas.height !== h) {
      r.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  function tick(now) {
    if (!running) return;
    rafId = requestAnimationFrame(tick);
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    resizeToHost();
    if (rig) {
      // Gentle idle sway when not dragging; facing = PI/2 points +Z straight at camera
      const idleSway = dragging ? 0 : Math.sin(now * 0.0012) * 0.08;
      rig.update(dt, {
        moving: false,
        attacking: false,
        dead: false,
        facing: Math.PI / 2 - (userYaw + idleSway),
      });
    }
    ensureRenderer().render(scene, camera);
  }

  function start(classId) {
    setClass(classId);
    if (running) return;
    running = true;
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Drag horizontally on the 3D character to spin 360°
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragStartX = e.clientX;
    dragStartYaw = userYaw;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    userYaw = dragStartYaw + (e.clientX - dragStartX) * 0.012;
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function dispose() {
    stop();
    if (rig) {
      scene.remove(rig.root);
      rig.dispose?.();
      rig = null;
    }
    renderer?.dispose?.();
    renderer = null;
  }

  return { canvas, start, stop, setClass, dispose };
}
