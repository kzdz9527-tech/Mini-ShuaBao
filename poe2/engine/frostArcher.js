// Frostplume. Local +Z is aim; world-space movement is projected onto the aim frame.
export const releasePhase = style => style === 'prism' ? 0.51 : 0.38;

export function createFrostArcher(T) {
  const root = new T.Group();
  root.name = 'Frostplume';
  const sphere = new T.SphereGeometry(1, 16, 12);
  const gem = new T.OctahedronGeometry(1);
  const rod = new T.CylinderGeometry(1, 1, 1, 8);
  const taper = new T.CylinderGeometry(0.72, 1, 1, 10);
  const materials = new Map();
  const navy = 0x182345, coat = 0x284788, ice = 0x79e6ff, white = 0xe8f6ff;
  const hair = 0xc3c8fa, silver = 0xabb2ea, gold = 0xffc37b, skin = 0xffbf98;
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    return g;
  }
  function part(parent, geo, color, x, y, z, w, h, d) {
    if (!materials.has(color)) {
      const lit = [ice, white, gold].includes(color);
      materials.set(color, new T.MeshStandardMaterial({
        color, roughness: 0.64, emissive: color, emissiveIntensity: lit ? 0.44 : 0.15,
      }));
    }
    const m = new T.Mesh(geo, materials.get(color));
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    m.castShadow = w > 1;
    parent.add(m);
    return m;
  }
  const oval = (parent, ...args) => part(parent, sphere, ...args);
  const shard = (parent, ...args) => part(parent, gem, ...args);
  const up = new T.Vector3(0,1,0), axis = new T.Vector3();
  function span(m, a, b) {
    axis.subVectors(b,a);
    m.position.copy(a).addScaledVector(axis,0.5);
    m.scale.y = axis.length();
    m.quaternion.setFromUnitVectors(up,axis.normalize());
  }
  function bar(parent, color, width, a, b) {
    const m = part(parent, rod, color, 0,0,0, width,1,width);
    if (a) span(m, new T.Vector3(...a), new T.Vector3(...b));
    return m;
  }

  const body = group(root,0,21,0);
  const chest = group(body);
  part(chest,taper,coat,0,8,0,8.2,18,6);
  part(chest,taper,navy,0,-0.4,0,10.4,10,7.2);
  part(chest,rod,gold,0,4,0,8,1.6,6.4);
  shard(chest,ice,0,4,6.5,2,3,1);
  const mantle = group(chest,0,16,-4);
  for (const side of [-1,1]) {
    const panel = shard(mantle,coat,side*4,-11,0,7,17,2.1);
    panel.rotation.z = side*0.23;
    shard(mantle,ice,side*6,-14,-1.65,1.5,9,0.9).rotation.z = side*0.23;
    oval(chest,navy,side*7.5,14,0,4.9,4.5,5.3);
    shard(chest,silver,side*8,16,0,6,3.8,6);
  }
  const scarf = group(chest,0,18,-6);
  for (const side of [-1,1]) {
    const tail = group(scarf,side*2,0,0);
    tail.rotation.y = side*0.33;
    const len = side > 0 ? 22 : 17;
    shard(tail,side>0 ? 0x308ee2 : 0x56bedb,0,0,-len/2,3.7,1.6,len*0.71);
    shard(tail,white,0,0,-len*0.9,1.4,1.7,2.8);
  }
  oval(chest,0x396bc1,0,17,0,10.5,5,8.6);
  oval(chest,ice,0,19,0,10.7,3.2,8.9);
  shard(chest,gold,0,17,8.5,3.2,4,1.3);
  shard(chest,navy,0,17,9.4,1.8,2.5,0.9);

  // Silver fringe, an indigo snow hood and swept-back crystal pinions.
  const head = group(chest,0,29,0);
  oval(head,navy,0,2,-2,13.6,14.2,12.6);
  oval(head,coat,0,3.4,-2.6,13.25,13.8,12.4);
  oval(head,silver,0,1,2,12.5,12.8,10.8);
  oval(head,skin,0,-1,4.7,11.4,10.8,9.3);
  const eyes = [];
  for (const s of [-1,1]) {
    const eye = group(head,4.65*s,-1.6,13.05);
    eye.rotation.y = s*0.3;
    eyes.push(eye);
    oval(eye,0x191832,0,0,0,2.02,3.04,0.66);
    oval(eye,0x228cbc,0,-0.6,0.39,1.54,2.05,0.4);
    oval(eye,ice,0,-1.55,0.55,1.04,0.77,0.4);
    oval(eye,white,-0.52,1.1,0.68,0.69,0.86,0.28);
    oval(eye,navy,0.24*s,2.5,-0.03,2.65,0.55,0.58).rotation.z=s*0.17;
    oval(head,0xef897f,s*7.2,-4.4,11.1,1.6,0.54,0.44).rotation.y=s*0.52;
    oval(head,hair,s*10,-1,8,2.6,8.8,3.3).rotation.z=s*0.15;
    shard(head,gold,s*11.4,-5,6.6,1.8,2.2,1.7);
    shard(head,ice,s*11.4,-8,6.6,1.1,2.5,1.1);
    for (let i=0;i<3;i++) {
      const feather=shard(head,[ice,0x489cdd,silver][i],s*(12+i),8-i*2,-2-i*3,2.8,9-i,3.1);
      feather.rotation.set(-0.6-i*0.18,0,-s*(0.52+i*0.16));
    }
    shard(head,gold,s*12,4,1,2,3.4,3);
  }
  oval(head,0x984e54,0,-6,12.6,1.14,0.3,0.36);
  for(const [x,y,z,w,h,a] of [[-6,7,9,4.8,7,-0.63],[5,7.5,9,5.7,7.7,0.63],[-1,8.3,10.1,4.1,8,0.65]]) {
    oval(head,hair,x,y,z,w,h,4.1).rotation.z=a;
  }
  shard(head,gold,0,13.2,7,3.1,4.4,2.7);
  shard(head,ice,0,13.6,8,2.2,3.2,2.5);
  shard(head,ice,0,15,-3,2.6,3,10);
  shard(head,silver,0,8,-12,3.3,8,3.8).rotation.x=0.55;

  const limbs = [-1,1].map(s => {
    const boot = group(body);
    oval(boot,navy,0,0,1.4,3.55,3.15,5.1);
    oval(boot,silver,0,2.2,0,3.7,1.5,3.5);
    return {
      s, boot, hip:new T.Vector3(s*4.3,-1,0), knee:new T.Vector3(),
      thigh:bar(body,navy,3.27), shin:bar(body,coat,2.86),
      shoulder:new T.Vector3(s*8,14,0), elbow:new T.Vector3(),
      sleeve:bar(chest,coat,3.2), cuff:bar(chest,navy,2.55),
      hand:oval(chest,navy,0,0,0,2.9,3,2.9),
    };
  });

  // The two limbs of the bow tilt together. Both string segments track the nock.
  const bow = group(chest);
  const nock = new T.Vector3();
  const grip = new T.Vector3();
  const strings = [-1,1].map(s => {
    const points = [[0,0,0],[0,s*7,1],[0,s*15,-1],[0,s*20,-6],[0,s*23,-5]];
    for (let i=1;i<points.length;i++) {
      bar(bow,i===1 ? gold : 0x4688d9, i===1 ? 1.3 : 1.64,points[i-1],points[i]);
    }
    shard(bow,ice,0,s*12,1,2.1,8,2.9).rotation.x=-s*0.22;
    shard(bow,white,0,s*20,-4,1.4,5.9,1.9).rotation.x=-s*0.38;
    shard(bow,gold,0,s*7,1,2,2.7,2.6);
    return { line:bar(bow,ice,0.32), tip:new T.Vector3(...points[4]) };
  });
  const arrow = group(bow);
  const shaft = bar(arrow,white,0.68);
  const point = shard(arrow,ice,0,0,5,1.85,1.85,4.8);
  const origin = new T.Vector3(0,0,4);
  let clock=0, gait=0, yaw=0, stride=0;
  const smooth = t => (t = Math.min(1,Math.max(0,t)), t*t*(3-2*t));
  function update(dt, state = {}) {
    clock += dt;
    const { moving, rolling, dead, attackPhase:p=0, shotStyle, facing=0 } = state;
    const firing = state.attacking && !rolling && !dead;
    const heavy = shotStyle === 'prism';
    const release = releasePhase(shotStyle);
    const draw = firing ? smooth(p/release)*(1-smooth((p-release)/0.18)) : 0;
    const lift = firing ? smooth(p/release)*(1-smooth((p-0.63)/0.37)) : 0;
    const kick = firing ? Math.sin(Math.PI*Math.min(1,Math.max(0,(p-release)/0.32))) : 0;
    const turn = Math.PI/2-facing-yaw;
    yaw += Math.atan2(Math.sin(turn),Math.cos(turn)) * (firing || rolling ? 1 : 1-Math.exp(-dt*20));
    root.rotation.y = yaw;
    const forward = Math.sin(yaw)*(state.moveX||0)+Math.cos(yaw)*(state.moveZ||0);
    const side = Math.cos(yaw)*(state.moveX||0)-Math.sin(yaw)*(state.moveZ||0);
    stride += ((moving && !rolling && !dead ? 1 : 0)-stride)*(1-Math.exp(-dt*20));
    gait += dt*14*(state.speed||1)*stride;
    const breath = Math.sin(clock*2.8);
    const tuck = rolling ? state.rollPhase : 0;
    const fall = dead ? smooth(state.deathTime/0.5) : 0;
    body.position.y = 21+breath*0.5+stride*Math.abs(Math.sin(gait))*1.8
      +Math.sin(tuck*Math.PI)*12-16*fall;
    body.rotation.x = tuck*Math.PI*2-fall*1.55;
    chest.rotation.set(0.13*stride*forward-0.12*kick+(state.hurt ? -0.11 : 0),0,-side*stride*0.15);
    chest.position.z = -kick*(heavy ? 3 : 1.6);
    head.rotation.set(-0.1+breath*0.035-0.07*lift,0.06*Math.sin(clock*1.3)*(1-lift),-0.05*lift);
    for (const eye of eyes) eye.scale.y=1-0.94*Math.max(0,1-Math.abs(clock%3.9-3.7)/0.095);
    mantle.rotation.x = 0.21+stride*0.58+0.045*Math.sin(clock*4);
    scarf.rotation.set(-0.75+stride*0.55+0.11*Math.sin(clock*4),side*stride*0.6+0.13*Math.sin(clock*3),0);
    for (const l of limbs) {
      const swing = l.s*Math.sin(gait)*stride;
      const step = Math.max(0,l.s*Math.cos(gait))*stride;
      const reach = Math.max(0, side*swing*l.s);
      l.boot.position.set(l.s*(4.7+reach*6),3.2-body.position.y+step*5,forward*swing*8-l.s*lift*2);
      l.boot.rotation.y = l.s*0.16+side*stride*0.32;
      l.knee.lerpVectors(l.hip,l.boot.position,0.5);
      l.knee.z += 2+step*4;
      span(l.thigh,l.hip,l.knee);
      span(l.shin,l.knee,l.boot.position);
    }
    bow.position.set(11-12*lift,7+8*lift+breath*0.45,8+15*lift-kick*2);
    bow.rotation.set(0.18*(1-lift),0.42*(1-lift),-1.03+lift*(heavy ? 0.49 : 0.87)-kick*0.18);
    nock.set(-3.4*draw,0,-5-draw*(heavy ? 9 : 6));
    for (const {line,tip} of strings) span(line,tip,nock);
    arrow.visible = firing && p<release;
    point.scale.x=point.scale.y=heavy ? 2.8 : 1.85;
    span(shaft,nock,origin);
    const [right,left] = limbs;
    left.hand.position.copy(bow.position);
    left.elbow.set(12,7+6*lift,6+5*lift);
    right.hand.position.set(-10,4+stride*Math.sin(gait)*2,6);
    bow.updateMatrix();
    right.hand.position.lerp(grip.copy(nock).applyMatrix4(bow.matrix),lift);
    right.hand.position.x-=kick*7;
    right.elbow.set(-12-5*lift,9+6*lift,1-2*draw);
    for(const l of limbs) {
      span(l.sleeve,l.shoulder,l.elbow);
      span(l.cuff,l.elbow,l.hand.position);
    }
  }
  function dispose() {
    for(const geo of [sphere,gem,rod,taper]) geo.dispose();
    for(const mat of materials.values()) mat.dispose();
  }
  return { root, update, dispose, strafe: true };
}
