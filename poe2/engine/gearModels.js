// The same +Y up, +Z front convention as the character rigs. All ornaments
// are solid geometry. Bake them into a single vertex-coloured mesh per drop.
const PI = Math.PI, TAU = 2 * PI;
const gold = 0xffb534, sun = 0xffe395, brass = 0xac5414, dark = 0x251a2b;
const steel = 0x617597, silver = 0xd5eeff, iron = 0x303454, ivory = 0xfff3d9;
const ruby = 0xe71434, wine = 0x7d112a, red = 0xfe4834, blue = 0x1445ca;
const cyan = 0x35dfff, violet = 0xb537ff, green = 0x11855e, lime = 0x82ff88;
const pine = 0x0b443d, hide = 0x67321f, leather = 0xb75926, night = 0x171126;
const both = [-1, 1];

export function createGearModels(T) {
  const cache = new Map();
  const material = new T.MeshPhongMaterial({
    vertexColors: true, shininess: 23, specular: 0x736d82, side: T.DoubleSide,
  });
  return {
    make(index) {
      if (!cache.has(index)) cache.set(index, sculpt(T, index));
      const mesh = new T.Mesh(cache.get(index), material);
      mesh.name = 'gear-' + index;
      mesh.castShadow = true;
      return mesh;
    },
    dispose() {
      for (const geometry of cache.values()) geometry.dispose();
      cache.clear();
      material.dispose();
    },
  };
}

function sculpt(T, id) {
  const positions = [], colors = [], palette = new Map();
  const vec = p => new T.Vector3(...p);
  const Y = vec([0, 1, 0]), Z = vec([0, 0, 1]);
  function face(a, b, c, color, value = 1) {
    if (!palette.has(color)) palette.set(color, new T.Color(color));
    const tint = palette.get(color);
    const intensity = value * 1.24;
    for (const p of [a, b, c]) {
      positions.push(p.x, p.y, p.z);
      colors.push(tint.r * intensity, tint.g * intensity, tint.b * intensity);
    }
  }
  function join(rings, color, caps = true) {
    const n = rings[0].length;
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1], b = rings[j];
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n, tint = i % 2 ? 0.94 : 1;
        face(a[i], b[i], a[k], color, tint);
        face(a[k], b[i], b[k], color, tint);
      }
    }
    if (caps) {
      const a = rings[0], b = rings[rings.length - 1];
      for (let i = 1; i < n - 1; i++) {
        face(a[0], a[i], a[i + 1], color, 0.68);
        face(b[0], b[i + 1], b[i], color);
      }
    }
  }
  // Profile stations are [height, half width, half depth, x offset, z offset].
  function loft(color, rows, n = 12, x = 0, z = 0, caps = true) {
    join(rows.map(([y, w, d = w, dx = 0, dz = 0]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i + 0.5) * TAU / n;
        return vec([x + dx + w * Math.cos(a), y, z + dz + d * Math.sin(a)]);
      })), color, caps);
  }
  function orb(color, x, y, z, w, h = w, d = w, n = 10) {
    loft(color, [-1.56, -0.85, -0.38, 0.14, 0.69, 1.16, 1.56].map(a =>
      [y + h * Math.sin(a), w * Math.cos(a), d * Math.cos(a)]), n, x, z);
  }
  // Prismatic sweep. A shared transported frame keeps curved handles untwisted.
  function path(color, points, radius, sides = 6, closed = false) {
    const p = points.map(vec), len = p.length;
    let u;
    const rings = p.map((c, i) => {
      const a = p[i - 1] || (closed ? p[len - 1] : c);
      const b = p[i + 1] || (closed ? p[0] : c);
      const dir = b.clone().sub(a).normalize();
      if (!u) u = Math.abs(dir.z) < 0.94 ? Z.clone() : Y.clone();
      u.addScaledVector(dir, -u.dot(dir)).normalize();
      const v = u.clone().cross(dir);
      const r = Array.isArray(radius) ? radius[i] : radius;
      return Array.from({ length: sides }, (_, j) => {
        const t = TAU * j / sides;
        return c.clone().addScaledVector(u, r * Math.cos(t)).addScaledVector(v, r * Math.sin(t));
      });
    });
    if (closed) rings.push(rings[0]);
    join(rings, color, !closed);
  }
  function hoop(color, x, y, z, w, h, radius, tilt = 0, n = 18) {
    path(color, Array.from({ length: n }, (_, i) => {
      const a = i * TAU / n, v = h * Math.sin(a);
      return [x + w * Math.cos(a), y + v * Math.cos(tilt), z + v * Math.sin(tilt)];
    }), radius, 6, true);
  }
  function band(y, r, h = 2, color = gold, x = 0, z = 0, d = r) {
    loft(color, [[y-h/2, r*.89, d*.89], [y-h*.22,r,d], [y+h*.25,r,d],
      [y+h/2,r*.89,d*.89]], 12, x, z);
  }
  // Faceted jewel, contrasting bezel, split crown and a hard specular fleck.
  function gem(x, y, z, size, color, rim = gold, elongation = 1.25) {
    const h = size * elongation;
    orb(rim,x,y,z,size*1.32,h*1.28,size*.56,8);
    orb(dark,x,y,z+size*.23,size*1.13,h*1.11,size*.53,8);
    orb(color,x,y,z+size*.52,size,h,size*.85,8);
    orb(ivory,x-size*.31,y+h*.32,z+size*1.27,size*.2,size*.23,size*.1,5);
  }
  function grip(length, ornament, gemColor) {
    path(hide, [[0,-48,0],[0,length,0]], 2.5, 8);
    for (let i = -44; i < length - 3; i += 5) band(i, 2.88, 1.7, i % 2 ? leather : wine);
    for (const y of [-46, -42, length - 3, length]) band(y, 3.8, 2.4, ornament);
    loft(ornament,[[-54,.2],[-49,5],[-45,3]],6);
    gem(0,-49,3,2.1,gemColor,ornament);
  }
  function sword() {
    grip(-20, gold, ruby);
    // A hollow ground blade with a dark fuller and polished cutting edges.
    loft(silver,[[-19,8,2],[-11,10,3],[-5,7,3],[37,5.8,2],[54,.15,.1]],4);
    for (const s of both) {
      path(steel,[[0,-15,s*2],[0,-4,s*2.15],[0,35,s*1.32],[0,48,s*.5]],[3.4,2.6,1.8,.1],4);
      path(gold,[[0,-14,s*4.6],[0,-2,s*4.8],[0,27,s*3.35]],[1.35,.8,.05]);
      path(gold,[[0,-18,0],[s*9,-16,0],[s*16,-12,0],[s*20,-15,0],[s*20,-19,0]],[4.4,3.8,2.9,1.7,.1]);
      path(brass,[[0,-17,0],[s*7,-22,0],[s*11,-20,0]],[4,2,.1]);
    }
    gem(0,-16,3,5,ruby);
  }
  function axe() {
    grip(18, gold, ruby);
    for (const s of both) {
      // Swept blade halves with a recessed garnet panel and wide silver bevel.
      const sweep = [[0,7,43],[4,9,42.6],[7,15,42],[10,21,41],[15,26,38],
        [19,28,34],[23,27,30],[26,25,25.15]];
      for (const t of both) {
        const profile = ([dy, inner, outer]) => {
          const y = 24 + dy * t, thick = Math.min(1, (outer-inner)/8);
          const edge = outer - 4.8*thick;
          const ridge = inner + (edge-inner)*.42;
          const section = [[inner,1.3],[inner+1.6*thick,3.8],[ridge,5.4],[edge,3.2],[outer,0],
            [edge,-3.2],[ridge,-5.4],[inner+1.6*thick,-3.8],[inner,-1.3]];
          return section.map(([x,z])=>vec([s*x,y,thick*z]));
        };
        for(let i=1;i<sweep.length;i++) {
          const a=profile(sweep[i-1]), b=profile(sweep[i]);
          const finish=[gold,ruby,wine,silver,silver,wine,ruby,gold,brass];
          for(let j=0;j<a.length;j++){
            const k=(j+1)%a.length;
            face(a[j],b[j],b[k],finish[j]);
            face(a[j],b[k],a[k],finish[j]);
          }
          if (i===sweep.length-1) for (let j=1;j<8;j++) face(b[0],b[j],b[j+1],gold);
        }
        path(gold,[[s*3,24,5],[s*16,24,5],[s*23,24+t*4,5.5],[s*29,24+t*7,5.5],
          [s*33,24+t*6,5],[s*32,24+t*3,5]],[3,2,1.4,1.1,.9,.15]);
        path(sun,[[s*23,24+t*4,5.6],[s*30,24+t*11,5.6],[s*31,24+t*17,4]],[1.2,1,.05]);
        path(brass,[[0,24,0],[s*9,24+t*9,0],[s*12,24+t*16,0]],[5,3,.1]);
      }
    }
    loft(gold,[[9,1],[23,9],[36,6],[51,.25]],8);
    gem(0,24,7,6,ruby);
    gem(0,39,5,2.4,ruby);
    for(const s of both) gem(22*s,24,5.5,2.9,ruby,sun,1);
  }

  function staff() {
    const solar = id === 3, voidRod = id === 6;
    const metal = voidRod ? steel : gold;
    const stone = voidRod ? violet : solar ? 0xff8809 : red;
    grip(1,metal,stone);
    path(voidRod ? dark : brass,[[0,-1,0],[0,9,0],[0,20,0]],[3.6,4.3,6]);
    for (const s of both) {
      path(metal,[[0,-5,0],[s*4,5,0],[s*9,13,0],[s*12,24,0],[s*10,32,0]],[1.6,3,3.8,2.1,.12]);
    }
    band(5,6,3,metal);
    if (solar) {
      for (let i=0;i<14;i++) {
        const a=i*TAU/14, ray=r=>[r*Math.sin(a),31+r*Math.cos(a),0];
        path(i%2 ? sun : gold,[ray(12),ray(17),ray(i%2 ? 22 : 27)],[3.8,3,.1],5);
      }
      orb(brass,0,31,0,16,16,6);
      hoop(sun,0,31,4,14,14,2);
      gem(0,31,6,10,stone,gold,1);
      orb(sun,0,31,17,5,5,2);
    } else {
      loft(stone,[[11,.2],[24,11,8],[36,9,7,3],[57,.12,.12,7]],6);
      path(voidRod ? 0xffadff : 0xffdf55,[[0,18,6],[1,30,8],[5,46,3],[7,56,0]],[1.1,2.1,.6,.05],4);
      for (const s of both) {
        path(metal,[[0,10,5],[s*9,17,5],[s*15,23,2],[s*16,36,0],[s*20,42,0]],[3.7,3.4,2.6,1.3,.1]);
        path(metal,[[0,12,5],[s*8,23,6],[s*9,32,5]],[4.3,2.1,.1]);
      }
      gem(0,12,6,3.5,stone,metal);
    }
  }
  function bow() {
    const forest = id===4, color = forest ? green : blue;
    const pull = forest ? 23 : 29;
    path(ivory,[[-8,-52,0],[-13,0,0],[-8,52,0]],.66,4);
    path(hide,[[pull-5,-12,0],[pull-5,12,0]],3.3);
    for (const s of both) {
      const curve=[[pull-5,s*7,0],[pull-3,s*16,0],[pull-8,s*26,0],
        [3,s*38,0],[-10,s*46,0],[-8,s*52,0],[-1,s*54,0]];
      path(gold,curve,[3.2,7.3,6,3.6,2.4,1.7,.12],8);
      path(color,curve.slice(0,5).map(([x,y],i)=>[x,y,[2.2,4.5,3.8,2.2,1.7][i]]),[1.9,5.8,4.4,2.3,.15]);
      path(gold,[[pull-5,s*10,0],[pull+4,s*14,0],[pull+7,s*24,0]],[4.4,3.1,.1]);
      path(sun,[[pull-7,s*16,7],[pull-13,s*24,5],[3,s*37,2]],[1.5,1.15,.1]);
      gem(pull-3,s*16,9,3.1,forest ? lime : cyan);
      band(s*7,4.5,3,gold,pull-5);
    }
    if (forest) {
      path(brass,[[-13,0,1],[32,0,1]],.9);
      path(silver,[[29,0,1],[38,0,1]],[3.5,.1],4);
    }
  }
  function helm() {
    loft(steel,[[-20,18,17],[-12,23,19],[10,23,20],[20,18,16],[26,8,7],[27,1]],14);
    band(9,24,4,gold,0,0,21);
    band(-19,20,3,gold,0,0,18);
    orb(night,0,-1,15,21,11,8);
    loft(iron,[[-24,4,2],[-18,15,7],[-2,18,8],[0,17,7]],10,0,17);
    for (const s of both) {
      path(sun,[[s*18,1,16],[s*10,-1,22],[0,-3,25]],1.5);
      path(gold,[[s*21,10,11],[s*21,-12,13],[s*16,-20,15],[0,-25,19]],2);
      for (let i=1;i<=3;i++) {
        const x=i*s*4.3, z=25-i*i*.55;
        path(silver,[[x,-2,z],[x*.86,-21+i*1.6,z-1]],[1.5,1.05]);
      }
      orb(brass,s*22,4,0,4,6,6);
      path(sun,[[s*2,11,21],[s*10,9,20],[s*20,10,12]],1.6);
    }
    path(gold,[[0,-25,19],[0,-4,26],[0,11,22],[0,24,12],[0,27,-4]],[1,2.2,3.7,2.8,2]);
    gem(0,10,24,3.8,ruby);
    for (let i=-2;i<=2;i++) {
      path(i%2 ? wine : ruby,[[i,26,1],[i*2,36,-2],[i*3,40,-14],[i*3+9,34,-27],[i*3+16,16,-32],[i*3+16,2,-29]],
        [2.4,4.4,5.5,5.4,3.9,.2]);
    }
  }
  function tiara() {
    hoop(steel,0,0,0,29,25,3,PI/2);
    hoop(silver,0,3,0,30,25,1.6,PI/2);
    for (const s of both) {
      const arch=[[0,0,26],[s*10,12,24],[s*16,15,22],[s*22,10,18],[s*23,2,16],[s*28,12,6],[s*30,17,2]];
      path(silver,arch,[3.5,2.7,2.1,2,2,2,.1]);
      path(silver,[[0,-8,26],[s*10,2,24],[s*21,5,18],[s*28,1,8]],1.8);
      gem(s*19,6,21,4,blue,silver);
      path(silver,[[s*10,4,23],[s*9,16,22],[0,31,22]],[2.5,1.8,.1]);
    }
    gem(0,11,25,8,blue,silver,1.62);
  }
  function hood() {
    loft(pine,[[-25,32,19],[-14,25,16],[-6,21,18],[10,24,21],[22,20,18,2,-3],
      [28,13,12,7,-8],[27,6,7,16,-14],[15,.1,.1,27,-15]],14);
    orb(night,0,3,16,18,21,9);
    for (const s of both) {
      const rim=[[0,24,18],[s*12,17,21],[s*19,5,19],[s*17,-8,20],[s*7,-16,23],[0,-18,24]];
      path(green,rim,[4,5,5,4,3,2]);
      path(gold,rim.map(([x,y,z])=>[x*.94,y,z+4]),1.45);
      path(green,[[0,-16,20],[s*20,-11,11],[s*32,-22,4]],[5,8,1]);
      path(gold,[[0,-21,23],[s*17,-19,16],[s*31,-22,6]],[2,1.5,.2]);
    }
    gem(0,-18,26,5,lime);
  }

  function armour() {
    const plate = id===10, robe = id===11;
    const cloth = plate ? wine : robe ? blue : pine;
    const shell = plate ? steel : robe ? blue : green;
    const trim = plate ? gold : robe ? sun : leather;
    const bottom = robe ? -41 : -29;
    loft(cloth,[[bottom,26,17],[-12,18,14],[1,17,13],[15,24,16],[22,20,13],[24,12,10]]);
    band(bottom+1,26.8,3,trim,0,0,18);
    // Flared open gorget and lining.
    loft(shell,[[19,13,11],[26,12,11],[32,14,12]],12,0,0,false);
    hoop(gold,0,32,0,13.4,11.8,1.5,PI/2);
    orb(night,0,25,0,11.5,1.5,10);
    for (const s of both) {
      if (!plate) {
        path(cloth,[[s*20,17,0],[s*28,3,0],[s*32,robe?-22:-7,2]],[11,8,robe?12:8],9);
        path(trim,[[s*31.8,robe?-20:-6,2],[s*32,robe?-23:-8,2]],[12,12.4],9);
        orb(dark,s*32,robe?-23:-8,2,10,2,10);
      }
      const tiers = plate ? 3 : 2;
      for (let i=0;i<tiers;i++) {
        const y=19-i*5, x=s*(23+i*3);
        loft(shell,[[y-3,13,15],[y+3,11,13],[y+7,6,9],[y+8,1,1]],10,x);
        band(y-3,14,3,trim,x,0,15.8);
      }
      path(trim,[[s*11,29,6],[s*12,20,11],[0,6,18]],[1.8,2.1,2.4]);
      path(trim,[[0,-5,14],[s*6,-16,15],[s*12,bottom,17]],[1.6,1.4,1.8]);
      if (plate) {
        orb(gold,s*19,18,14,6,6,3);
        orb(ruby,s*19,18,17,3,3,2);
        path(ruby,[[s*21,15,12],[s*24,-2,10],[s*29,-24,8],[s*24,-36,8]],[4.3,5,4,.2]);
        for(let i=0;i<3;i++) path(gold,[[s*3,11-i*4,20],[s*14,16-i*4,14],[s*(20-i),22-i*4,10]],[2.5,2,.3]);
      }
    }
    band(-9,20,7,hide,0,0,15);
    band(-6,19,1.7,gold,0,0,15);
    if(robe) {
      loft(ivory,[[-41,10,1,0,17],[-10,3,1,0,14],[7,2,2,0,15],[21,8,1,0,13]],8);
      gem(0,7,18,5,cyan);
    } else if(plate) {
      orb(steel,0,6,11,17,14,6);
      gem(0,6,18,7,ruby);
    } else {
      path(hide,[[-17,22,10],[-8,10,17],[12,-8,14]],[4,4,3.8]);
      path(leather,[[-16,22,14],[-7,10,21],[14,-8,16]],1.35);
      band(24,18,9,pine,0,0,16);
      gem(-11,13,19,4,lime);
    }
    gem(0,-9,16,3.5,plate?ruby:robe?blue:green);
  }
  function boots() {
    const wing = id===14, upper=wing ? hide : wine, edge=wing ? gold : sun;
    for (const s of both) {
      const x = s*14;
      loft(dark,[[-24,13,21,0,8],[-19,14,22,0,8]],10,x);
      loft(upper,[[-20,14,22,0,8],[-12,13,20,0,7],[-5,10,11],[4,11,11],[23,14,14]],10,x);
      orb(wing?leather:steel,x,-15,19,13,7,13);
      band(-19,14,2.5,edge,x,9,23);
      band(23,15,4,edge,x,0,15);
      orb(night,x,25,0,11,1,11);
      for (const y of [-7,1,11]) band(y,y>5?13:12,3,wing?leather:steel,x,1,y<0?14:12);
      if (wing) {
        for(let i=0;i<3;i++){
          path(i===1 ? gold : sun,[[x,4+i*3,12],[x+s*11,7+i*5,10],[x+s*(22-i*2),14+i*8,6]],[3.6,3.1,.1]);
        }
      } else {
        loft(ruby,[[1,.2,1],[14,10,3],[24,9,3],[30,.1,.1]],6,x,12);
        for (const t of both) path(gold,[[x,1,13],[x+t*10,14,14],[x+t*9,24,14],[x,30,12]],1.4);
      }
      gem(x,wing?7:16,15,3.1,wing?cyan:ruby);
    }
  }
  function gloves() {
    for(const s of both) {
      const x=s*15;
      loft(hide, [[-7,11,8],[8,9,7],[26,13,10]],10,x);
      for(let j=0;j<3;j++){
        const y=7+7*j;
        loft(gold,[[y-5,10+j,8],[y,12+j,10],[y+4,10+j,8]],8,x);
        band(y+3,11+j,2,brass,x,0,9);
      }
      orb(hide,x,26.8,0,10,1.3,7);
      gem(x,15,9,4,ruby);
      orb(brass,x,-6,0,12,10,8);
      for(let j=-1.5;j<=1.5;j++){
        const u=x+j*5.6;
        path(gold,[[u,-6,4],[u,-14,5],[u+j,-20,7],[u+j*2,-28+Math.abs(j)*3,5]],[3.4,3,2,.12]);
        band(-14,3.2,1.8,brass,u,5);
      }
      path(sun,[[x-s*8,-3,3],[x-s*12,-10,8],[x-s*11,-18,10]],[4.5,3.5,.1]);
    }
  }
  function belt() {
    loft(hide,[[-10,35,23],[10,35,23]],18,0,0,false);
    for(const s of both) {
      hoop(leather,0,s*10,0,35,23,1.7,PI/2);
      path(gold,[[s*21,-10,19],[s*21,10,19]],2.6);
      orb(sun,s*29,0,13,2.4);
      path(gold,[[s*2,9,26],[s*9,12,25],[s*13,8,25],[s*11,1,27],[s*6,-7,27],[0,-14,28]],2.5);
      path(sun,[[s*2,1,31],[s*8,5,31],[s*10,7,31]],[2.4,2,.1]);
      orb(dark,s*5,0,31,2,1.6,1.4);
    }
    orb(brass,0,0,24,15,15,6);
    orb(gold,0,0,29,10,10,3);
    orb(sun,0,-4,33,5,4,3);
    orb(dark,0,-2,36,3,2,1);
  }
  function ring() {
    const metal = id===18 ? silver : gold, color = [ruby,blue,violet][id-17];
    hoop(metal,0,0,0,20,20,5,-.35,22);
    hoop(id===18?steel:brass,0,0,3.5,20,20,1.8,-.35,22);
    for (const s of both) {
      path(metal,[[0,18,-6],[s*13,18,-4],[s*20,7,0],[s*20,-1,0]],[8,8,5,3]);
      path(metal,[[0,14,6],[s*10,8,5],[s*19,6,4],[s*22,11,3]],2.2);
      gem(s*16,13,4,3.6,color,metal,1);
    }
    gem(0,20,2,12,color,metal,1.05);
    for(const s of both) for(const t of both) orb(metal,9*s,20+10*t,10,2.5);
  }
  function pendant() {
    const metal = id===20 ? gold : silver, stone=id===20 ? 0xff6a00 : 0x00e68b;
    for (const s of both) {
      for(let i=0;i<7;i++) hoop(metal,s*(3+i*3.4),16+i*3,-i*2,3.4,3.8,1.2,i%2?.9:.1,8);
      path(metal,[[0,-36,1],[s*18,-16,0],[s*20,1,0],[s*12,11,0],[s*5,9,0],[0,16,0]],[.4,3,2,2.5,2,3]);
      path(metal,[[s*12,-18,2],[s*24,-3,2],[s*30,0,1]],[3,2,.15]);
    }
    hoop(metal,0,14,1,5,7,1.9);
    gem(0,-9,1,12,stone,metal,1.45);
    orb(id===20?sun:lime,-3,-9,15,3,7,2);
  }
  function quiver() {
    loft(hide,[[-35,8],[-29,11],[7,14],[13,15]],12);
    for (const y of [-31,-24,5,12]) band(y,y<0?11:16,3,gold);
    orb(night,0,13,0,13,1,13);
    for(let i=-2;i<=2;i++) {
      const x=i*5,y=36-Math.abs(i)*2+(i%2)*3;
      path(leather,[[x,10,0],[x*1.7,y+4,0]],1.45);
      path(i%2?lime:green,[[x*1.22,18,0],[x*1.58,y-4,0],[x*1.8,y+5,0]],[.2,4,1],4);
      band(y+4,2,2,gold,x*1.7);
    }
    for(const s of both) path(gold,[[0,-23,12],[s*4,-11,13],[s*10,-3,11],[s*12,6,8]],[.1,2,1.6,.3]);
    gem(0,-4,14,4,lime);
  }
  function focus() {
    orb(blue,0,4,0,23,23,23,16);
    for(let i=0;i<3;i++) {
      const a=i*TAU/3;
      path(cyan,Array.from({length:10},(_,k)=>{
        const t=a+k*.24,r=3+k*2.15;
        return [r*Math.cos(t),4+r*Math.sin(t),Math.sqrt(23*23-r*r)];
      }),[.2,.7,1,1.6,2,1.8,1.3,1,.6,.1]);
    }
    orb(ivory,0,4,23,4);
    hoop(gold,0,4,-4,25,25,2.7);
    loft(brass,[[-30,.1],[-24,15],[-14,21]],10);
    for(const s of both){
      path(gold,[[0,-25,8],[s*14,-15,12],[s*21,1,10],[s*25,15,5],[s*20,26,0]],[4,4,2,2.7,.1]);
      path(sun,[[0,-24,13],[s*8,-10,20],[s*20,-5,16]],[2,2.8,.1]);
    }
    gem(0,-17,17,5,blue);
  }

  const builders = [axe,sword,staff,staff,bow,bow,staff,helm,tiara,hood,
    armour,armour,armour,boots,boots,gloves,belt,ring,ring,ring,pendant,pendant,quiver,focus];
  builders[id]();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  geometry.center();
  const bounds = geometry.boundingBox.getSize(new T.Vector3());
  const scale = 1 / Math.max(bounds.x, bounds.y, bounds.z);
  geometry.scale(scale,scale,scale);
  geometry.computeBoundingSphere();
  return geometry;
}
