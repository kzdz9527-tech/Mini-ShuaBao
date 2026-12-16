// The projectile origin is the bright tip. Flight, chaining and hits are driven by combat.js.
function texture(T,w,h,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

function paintArrow(ctx,heavy) {
  ctx.translate(0,64);
  function fill(path,color) {ctx.fillStyle=color;ctx.fill(new Path2D(path))}
  const wake=ctx.createLinearGradient(0,0,222,0);
  wake.addColorStop(0,'#2860ff00');
  wake.addColorStop(.6,heavy?'#658cff85':'#40dcfc85');
  wake.addColorStop(1,'#dcffffc9');
  ctx.shadowColor=heavy?'#3b67ff':'#15dfff';ctx.shadowBlur=13;
  fill('M0 0 Q125 -4 205 -19 L232 0 L205 19 Q125 4 0 0',wake);
  for(const s of [-1,1]) {
    ctx.save();ctx.scale(1,s);
    if(heavy) {
      fill('M63 25 L147 6 L203 14 L164 31 Z',wake);
      fill('M128 4 L158 27 L248 0 Z','#4576f0');
      fill('M119 0 L177 17 L248 0 Z','#a4e9ff');
      fill('M156 27 L170 12 L248 0 Z','#f0fcff');
      fill('M97 12 L119 15 L130 10 L115 8 Z','#9ae9ff');
    } else {
      fill('M9 29 Q96 9 184 12 Q102 5 9 29',wake);
      fill('M107 0 L82 23 L117 17 L141 0 Z','#50cfff');
      fill('M96 20 L144 0 L114 15 Z','#e0ffff');
      fill('M172 0 L153 23 L246 0 Z','#38bbec');
      fill('M165 18 L188 3 L246 0 Z','#d5ffff');
    }
    ctx.restore();
  }
  ctx.shadowBlur=5;
  fill(heavy?'M96 0 L168 -10 L249 0 L168 6 Z':'M55 0 L191 -6 L249 0 L191 6 Z','#fcffff');
}


function paintArc(T,spread,heavy) {
  return texture(T,384,512,c=>{
    c.translate(55,256);
    const g=c.createRadialGradient(0,0,90,0,0,253);
    g.addColorStop(0,'rgba(39,144,255,0)');g.addColorStop(.92,heavy?'#608cff84':'#4befff82');
    g.addColorStop(1,'#deffff');
    const angle=spread*Math.PI/360;
    c.fillStyle=g;
    c.beginPath();c.arc(0,0,252,-angle,angle);
    c.quadraticCurveTo(285-(heavy?97:44),0,252*Math.cos(angle),-252*Math.sin(angle));c.fill();
    c.shadowColor='#3ee9ff';c.shadowBlur=14;c.strokeStyle='#adffff';c.lineWidth=4;
    c.beginPath();c.arc(0,0,242,-angle*.82,angle*.82);c.stroke();
  });
}

// Helical wind-stream texture for spinning LMB (rime) arrows
function paintSpiralRibbon(ctx) {
  ctx.translate(0, 64);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(64, 210, 255, 0)');
  grad.addColorStop(0.28, 'rgba(82, 224, 255, 0.55)');
  grad.addColorStop(0.72, 'rgba(186, 248, 255, 0.92)');
  grad.addColorStop(1, 'rgba(240, 255, 255, 0)');
  ctx.lineCap = 'round';
  ctx.shadowColor = '#2ee8ff';
  ctx.shadowBlur = 10;
  for (const sign of [-1, 1]) {
    ctx.beginPath();
    for (let x = 8; x <= 248; x += 6) {
      const t = x / 256;
      const amp = (10 + 26 * (1 - t * 0.65)) * Math.sin(t * Math.PI);
      const y = sign * Math.sin(t * Math.PI * 3.5) * amp;
      if (x === 8) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = grad;
    ctx.lineWidth = sign > 0 ? 5.5 : 3.5;
    ctx.stroke();
  }
}

// Soft billowing frost-mist puff texture for RMB (prism) cold-air trail
function paintFrostMistPuff(ctx) {
  const lobes = [
    [64, 64, 54, 'rgba(175, 232, 255, 0.55)', 'rgba(95, 165, 255, 0.22)'],
    [46, 56, 36, 'rgba(225, 248, 255, 0.48)', 'rgba(120, 196, 255, 0.16)'],
    [82, 70, 38, 'rgba(155, 215, 255, 0.45)', 'rgba(85, 145, 255, 0.14)'],
    [62, 46, 30, 'rgba(240, 252, 255, 0.42)', 'rgba(130, 210, 255, 0.12)'],
  ];
  for (const [cx, cy, r, inner, mid] of lobes) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, inner);
    g.addColorStop(0.5, mid);
    g.addColorStop(1, 'rgba(70, 130, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Continuous icy cold-air wake sheet hugging and trailing behind RMB (prism) arrow
function paintFrostWake(ctx) {
  ctx.translate(0, 64);
  const body = ctx.createLinearGradient(0, 0, 256, 0);
  body.addColorStop(0, 'rgba(110, 175, 255, 0)');
  body.addColorStop(0.38, 'rgba(125, 200, 255, 0.14)');
  body.addColorStop(0.78, 'rgba(185, 235, 255, 0.28)');
  body.addColorStop(0.95, 'rgba(225, 248, 255, 0.18)');
  body.addColorStop(1, 'rgba(225, 248, 255, 0)');

  ctx.shadowColor = '#66b8ff';
  ctx.shadowBlur = 12;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(95, -34, 238, -14);
  ctx.quadraticCurveTo(254, 0, 238, 14);
  ctx.quadraticCurveTo(95, 34, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Wispy cold vapor streaks drifting tightly behind the shaft
  ctx.shadowBlur = 8;
  for (const s of [-1, 1]) {
    const wisp = ctx.createLinearGradient(20, 0, 240, 0);
    wisp.addColorStop(0, 'rgba(140, 205, 255, 0)');
    wisp.addColorStop(0.5, 'rgba(195, 238, 255, 0.28)');
    wisp.addColorStop(1, 'rgba(240, 252, 255, 0)');
    ctx.strokeStyle = wisp;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(22, s * 22);
    ctx.bezierCurveTo(85, s * 28, 155, s * 10, 234, s * 9);
    ctx.stroke();
  }
}

// Share textures and meshes' underlying geometry across volleys, including forked shots.
export function createFrostEffects(T, scene, plane, addEffect) {
  const textures = new Map();
  const arrows = new Map();
  let spiralMat = null;
  let frostWakeMat = null;
  let frostMistMap = null;
  const chip = new T.OctahedronGeometry(1);
  const shine = new T.MeshBasicMaterial({ color: 0xb1f3ff, toneMapped: false });
  const frostDust = new T.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });

  // Shared 3D faceted crystal-arrow geometries & materials for RMB (prism / crystal_arrow)
  const tipGeo = new T.ConeGeometry(4.0, 16.5, 4);
  const barbGeo = new T.ConeGeometry(1.95, 9.5, 4);
  const shaftGeo = new T.CylinderGeometry(1.05, 1.35, 26, 6);
  const coreGeo = new T.CylinderGeometry(0.45, 0.55, 29, 6);
  const crystalTipMat = new T.MeshStandardMaterial({
    color: 0x8be2ff,
    emissive: 0x1b6ef3,
    emissiveIntensity: 0.8,
    roughness: 0.16,
    metalness: 0.25,
    flatShading: true,
  });
  const crystalShaftMat = new T.MeshStandardMaterial({
    color: 0x4ea8ff,
    emissive: 0x1242a8,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.2,
    flatShading: true,
  });
  const crystalCoreMat = new T.MeshBasicMaterial({ color: 0xeaffff, toneMapped: false });
  const crystalFinMat = new T.MeshStandardMaterial({
    color: 0x62c8ff,
    emissive: 0x1a56d8,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.2,
    flatShading: true,
    transparent: true,
    opacity: 0.92,
  });

  const material = (map, additive = false) => new T.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false,
    blending: additive ? T.AdditiveBlending : T.NormalBlending, side: T.DoubleSide,
  });

  function release(x, y, z, angle, style, spread) {
    if (!textures.has(style)) textures.set(style, paintArc(T, spread, style === 'prism'));
    const arc = new T.Mesh(plane, material(textures.get(style), true));
    arc.rotation.order = 'YXZ';
    arc.rotation.set(-Math.PI / 2, -angle, 0);
    addEffect(arc, 0.18, t => {
      const size = 24 + t * 74;
      arc.scale.set(0.75 * size, size, 1);
      arc.position.set(x + Math.cos(angle) * size * 0.27, y, z + Math.sin(angle) * size * 0.27);
      arc.material.opacity = (1 - t) ** 1.25;
    });
  }

  function arrow(style) {
    const heavy = style !== 'rime';
    const ARROW_SCALE = 1.8;
    if (!arrows.has(heavy)) arrows.set(heavy, material(texture(T, 256, 128, c => paintArrow(c, heavy))));
    const group = new T.Group();
    group.scale.setScalar(ARROW_SCALE);
    const length = heavy ? 20 / .51 : 23 / .63;
    const width = (heavy ? 10 : 7.5) * 2.4;
    const phase = Math.random();
    const ownedMaterials = [];

    if (!heavy) {
      // LMB (rime): 3D crossed spinning arrow + helical spiral wind-stream + corkscrew orbit
      if (!spiralMat) spiralMat = material(texture(T, 256, 128, paintSpiralRibbon), true);
      const spinBody = new T.Group();
      const mFlat = new T.Mesh(plane, arrows.get(heavy));
      mFlat.scale.set(length, width, 1);
      mFlat.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
      mFlat.position.z = -length * .46;
      spinBody.add(mFlat);

      const mCross = new T.Mesh(plane, arrows.get(heavy));
      mCross.scale.set(length, width, 1);
      mCross.rotation.set(0, -Math.PI / 2, 0, 'YXZ');
      mCross.position.z = -length * .46;
      spinBody.add(mCross);

      const ribbonLen = length * 1.15;
      const ribbonW = width * 1.05;
      const rFlat = new T.Mesh(plane, spiralMat);
      rFlat.scale.set(ribbonLen, ribbonW, 1);
      rFlat.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
      rFlat.position.z = -ribbonLen * .48;
      spinBody.add(rFlat);

      const rCross = new T.Mesh(plane, spiralMat);
      rCross.scale.set(ribbonLen, ribbonW, 1);
      rCross.rotation.set(0, -Math.PI / 2, 0, 'YXZ');
      rCross.position.z = -ribbonLen * .48;
      spinBody.add(rCross);

      group.add(spinBody);

      const sparks = Array.from({ length: 5 }, () => new T.Mesh(chip, shine));
      group.add(...sparks);
      scene.add(group);

      const spinDir = Math.random() < 0.5 ? 1 : -1;
      function update(distance) {
        const localDist = distance / ARROW_SCALE;
        const spin = (localDist * 0.24 + phase * Math.PI * 2) * spinDir;
        const ramp = Math.min(1, localDist / 36);
        const tailGrow = Math.min(1, localDist / 52);
        const curRibLen = ribbonLen * (0.12 + 0.88 * tailGrow);
        rFlat.scale.set(curRibLen, ribbonW * (0.4 + 0.6 * tailGrow), 1);
        rFlat.position.z = -curRibLen * .48;
        rCross.scale.set(curRibLen, ribbonW * (0.4 + 0.6 * tailGrow), 1);
        rCross.position.z = -curRibLen * .48;

        spinBody.rotation.z = spin;
        // Tight corkscrew spiral offset around the forward flight axis
        spinBody.position.set(
          Math.cos(spin) * 3.0 * ramp,
          Math.sin(spin) * 2.0 * ramp,
          0,
        );
        sparks.forEach((spark, i) => {
          const f = (localDist / 92 + phase + i / sparks.length) % 1;
          const zBack = 8 + f * 42;
          const helixAngle = spin - f * Math.PI * 4.5 * spinDir + (i % 2) * Math.PI;
          const rad = (2.4 + f * 5.6);
          const s = 1.15 * (1 - f);
          spark.position.set(Math.cos(helixAngle) * rad, Math.sin(helixAngle) * rad * 0.65, -zBack);
          spark.scale.set(.6 * s, 1.85 * s, .6 * s);
          spark.rotation.set(helixAngle, f * 3 + helixAngle, helixAngle);
          spark.visible = localDist > zBack;
        });
      }
      update(0);
      return { group, update, destroy: () => scene.remove(group) };
    }

    // RMB (prism / crystal_arrow): true 3D faceted crystal ice arrow + slim cold-air frost mist trail
    if (!frostWakeMat) frostWakeMat = material(texture(T, 256, 128, paintFrostWake), false);
    if (!frostMistMap) frostMistMap = texture(T, 128, 128, paintFrostMistPuff);

    const arrowBody = new T.Group();

    // 4-sided diamond crystal arrowhead pointing +Z (tip at z = 0)
    const tip = new T.Mesh(tipGeo, crystalTipMat);
    tip.rotation.set(Math.PI / 2, Math.PI / 4, 0);
    tip.scale.set(1.15, 1.0, 0.72);
    tip.position.set(0, 0, -8.25);
    arrowBody.add(tip);

    // Swept-back 3D crystal side barbs
    for (const s of [-1, 1]) {
      const barb = new T.Mesh(barbGeo, crystalFinMat);
      barb.rotation.set(Math.PI / 2, Math.PI / 4, s * 0.42);
      barb.scale.set(0.95, 1.0, 0.65);
      barb.position.set(s * 3.1, 0, -13.5);
      arrowBody.add(barb);
    }

    // Hexagonal faceted ice shaft + bright glowing inner core
    const shaft = new T.Mesh(shaftGeo, crystalShaftMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0, 0, -24);
    arrowBody.add(shaft);

    const core = new T.Mesh(coreGeo, crystalCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0, -22.5);
    arrowBody.add(core);

    // 3-way radial crystal tail fins for 360-degree 3D volume
    for (let k = 0; k < 3; k++) {
      const fin = new T.Mesh(chip, crystalFinMat);
      const a = (k * Math.PI * 2) / 3 + Math.PI / 6;
      fin.position.set(Math.cos(a) * 2.2, Math.sin(a) * 2.2, -33.5);
      fin.rotation.set(0, 0, a);
      fin.scale.set(2.8, 0.55, 6.2);
      arrowBody.add(fin);
    }

    arrowBody.rotation.z = (phase - 0.5) * 0.5;
    group.add(arrowBody);

    // Narrow frost-vapor wake hugging the shaft and trailing behind
    const wakeLen = length * 1.35;
    const wakeW = width * 0.72;
    const wakeMesh = new T.Mesh(plane, frostWakeMat);
    wakeMesh.scale.set(wakeLen, wakeW, 1);
    wakeMesh.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
    wakeMesh.position.set(0, -0.6, -wakeLen * .48);
    group.add(wakeMesh);

    // Compact cold mist puffs drifting tightly behind the arrow
    const puffs = Array.from({ length: 3 }, (_, i) => {
      const mat = new T.MeshBasicMaterial({
        map: frostMistMap,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
        blending: T.NormalBlending,
        side: T.DoubleSide,
      });
      ownedMaterials.push(mat);
      const puff = new T.Mesh(plane, mat);
      puff.rotation.order = 'YXZ';
      group.add(puff);
      return { mesh: puff, mat, side: i % 2 === 0 ? 1 : -1, jitter: (i * 0.618) % 1 };
    });

    // Subtle glittering ice-dust crystals inside the mist
    const sparks = Array.from({ length: 3 }, () => new T.Mesh(chip, frostDust));
    group.add(...sparks);
    scene.add(group);

    function update(distance) {
      const localDist = distance / ARROW_SCALE;
      // Gentle crystalline roll so facets catch directional light in flight
      arrowBody.rotation.z = (phase - 0.5) * 0.5 + localDist * 0.018;

      const wakeGrow = Math.min(1, localDist / 58);
      const curWakeLen = wakeLen * (0.1 + 0.9 * wakeGrow);
      wakeMesh.scale.set(curWakeLen, wakeW * (0.45 + 0.55 * wakeGrow), 1);
      wakeMesh.position.z = -curWakeLen * .48;

      puffs.forEach((p, i) => {
        const f = (localDist / 88 + phase + i / puffs.length) % 1;
        const zBack = 12 + f * 44;
        const spreadX = p.side * (1.2 + f * 4.2) + Math.sin(f * Math.PI * 2.5 + p.jitter * 6.28) * 1.6;
        const liftY = -1.0 + Math.sin(f * Math.PI) * 3.0 + (p.jitter - 0.5) * 1.5;
        const size = 5.5 + f * 9.5;
        p.mesh.position.set(spreadX, liftY, -zBack);
        p.mesh.scale.set(size * 1.15, size, 1);
        p.mesh.rotation.set(-Math.PI / 2.25, 0, p.jitter * Math.PI * 2 + f * 1.2 * p.side);
        const fade = Math.sin(f * Math.PI);
        p.mat.opacity = fade * 0.28;
        p.mesh.visible = localDist > zBack * 0.85;
      });

      sparks.forEach((spark, i) => {
        const f = (localDist / 96 + phase + i / sparks.length) % 1;
        const a = (phase + i / sparks.length) * Math.PI * 2;
        const zBack = 14 + f * 48;
        const s = 0.85 * (1 - f);
        spark.position.set(Math.cos(a + f * 2) * (2 + f * 4.5), Math.sin(a) * 2.5, -zBack);
        spark.scale.set(.48 * s, 1.3 * s, .48 * s);
        spark.rotation.set(a, f * 2.5 + a, a);
        spark.visible = localDist > zBack;
      });
    }
    update(0);
    return {
      group,
      update,
      destroy: () => {
        scene.remove(group);
        for (const mat of ownedMaterials) mat.dispose();
      },
    };
  }

  function impact(x, y, z, color) {
    const group = new T.Group();
    group.position.set(x, y, z);
    group.rotation.y = Math.random() * Math.PI;
    for (let i = 0; i < 4; i++) {
      const shard = new T.Mesh(chip, new T.MeshBasicMaterial({
        color: i % 2 ? color : 0xeaffff, transparent: true, depthWrite: false, toneMapped: false,
      }));
      group.add(shard);
    }
    addEffect(group, .2, t => {
      group.children.forEach((shard, i) => {
        const a = i * Math.PI / 2;
        const radius = 6 + 25 * t;
        shard.position.set(Math.sin(a) * radius, 10 * Math.sin(t * Math.PI), Math.cos(a) * radius);
        shard.rotation.set(1 + t * 2, a, 0, 'YXZ');
        shard.scale.set(1.6, 7 * (1 - t), 1.6);
        shard.material.opacity = 1 - t;
      });
    });
  }

  function dispose() {
    for (const mat of arrows.values()) {
      mat.map.dispose();
      mat.dispose();
    }
    if (spiralMat) { spiralMat.map.dispose(); spiralMat.dispose(); }
    if (frostWakeMat) { frostWakeMat.map.dispose(); frostWakeMat.dispose(); }
    if (frostMistMap) frostMistMap.dispose();
    for (const map of textures.values()) map.dispose();
    chip.dispose();
    tipGeo.dispose();
    barbGeo.dispose();
    shaftGeo.dispose();
    coreGeo.dispose();
    shine.dispose();
    frostDust.dispose();
    crystalTipMat.dispose();
    crystalShaftMat.dispose();
    crystalCoreMat.dispose();
    crystalFinMat.dispose();
  }
  return { arrow, release, impact, dispose };
}
