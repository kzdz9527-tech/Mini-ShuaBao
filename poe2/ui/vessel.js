// Small, fixed-resolution canvases. The game clock owns the animation lifecycle.
export function createVessel(refs, id) {
  const life = id === 'life';
  const orb = refs[id + 'Orb'];
  const ctx = refs[id + 'Canvas'].getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bright = life ? '#ff9a67' : '#90efff';
  const mid = life ? '#de1c1a' : '#177bea';
  const deep = life ? '#540607' : '#042b5c';
  ctx.scale(2.24, 2.24);
  const body = ctx.createRadialGradient(55, 83, 1, 50, 65, 63);
  [bright,mid,deep].forEach((color,i) => body.addColorStop([0, .42, 1][i],color));
  const surface = ctx.createLinearGradient(0,0,100,0);
  [mid,bright,life ? '#ff4932' : '#3cbbff',bright,mid].forEach((color,i) =>
    surface.addColorStop([0,.24,.56,.87,1][i],color));
  const shadow = ctx.createRadialGradient(50, 50, 26, 50, 50, 50);
  shadow.addColorStop(0, '#02051100');
  shadow.addColorStop(.82, '#0205114d');
  shadow.addColorStop(1, '#030510ea');
  let level, ghost, previous, capacity, time=0, next=0, impulse=0;
  let pulse, wasReduced = reduced.matches;

  function draw(f) {
    const y = 100 - level * 100;
    ctx.clearRect(0, 0, 100, 100);
    ctx.fillStyle = deep;
    ctx.globalAlpha = .3;
    ctx.fillRect(0, 0, 100, 100);
    ctx.fillStyle = bright;
    ctx.fillRect(0, 100-ghost*100, 100, 100);
    ctx.globalAlpha = 1;
    if (level > 0) {
      // The back and front lips follow the same wave across a circular section.
      const radiusSq = y * (100 - y);
      const amplitude = Math.min(1,level*10,(1-level)*10)*(1.9+Math.abs(impulse)*5);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let x=0; x<=100; x+=2) {
          const depth = Math.sqrt(Math.max(0,radiusSq-(x-50)**2));
          const wave = amplitude*(Math.sin(x*.078+f*2.8)+.45*Math.sin(x*.13-f*2));
          ctx.lineTo(x, y + wave + side*depth*.082);
        }
        ctx.strokeStyle = side < 0 ? bright : '#fff6da';
        ctx.lineWidth = side < 0 ? 1.6 : 1.2;
        ctx.stroke();
        ctx.lineTo(100,100);
        ctx.lineTo(0,100);
        ctx.fillStyle = side < 0 ? surface : body;
        ctx.fill();
      }
      ctx.save();
      ctx.clip();
      ctx.globalCompositeOperation='lighter';
      for (let i=0; i<5; i++) {
        const a = f*.85 + i*2.4;
        ctx.beginPath();
        ctx.moveTo(-5, 66 + 22*Math.sin(a));
        ctx.bezierCurveTo(32,95+18*Math.sin(a), 63,12+38*Math.cos(a), 108,45+28*Math.sin(a));
        ctx.strokeStyle=bright;
        ctx.globalAlpha=.09;
        ctx.lineWidth=i+1;
        ctx.stroke();
      }
      for (let i=0; i<24; i++) {
        const x = (i*39.7)%95 + 4*Math.sin(f+i);
        const h = 104 - (i*17.6+f*(6+i%5*2))%107;
        ctx.globalAlpha=.32+.26*Math.sin(f*2+i);
        ctx.fillStyle='#fff';
        ctx.beginPath();
        ctx.arc(x,h,.35+i%4*.23,0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle=shadow;
    ctx.fillRect(0,0,100,100);
    if (impulse) {
      ctx.strokeStyle=impulse>0 ? '#daffef' : bright;
      ctx.lineWidth=2.5;
      ctx.globalAlpha=Math.abs(impulse);
      ctx.beginPath();
      ctx.arc(50,50,impulse>0 ? 46-29*Math.abs(impulse) : 20+29*Math.abs(impulse),0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=1;
    }
  }

  return function update(value, max, dt, bloodMagic=false) {
    const target = bloodMagic ? 0 : Math.min(1, value / max);
    const changed = previous !== value || capacity !== max ||
      bloodMagic !== orb.classList.contains('blood') || wasReduced !== reduced.matches;
    if (changed) {
      refs[id+'Value'].textContent = bloodMagic ? '祭血术' : value;
      refs[id+'Max'].textContent = bloodMagic ? '消耗生命' : '/ ' + max;
      orb.classList.toggle('blood',bloodMagic);
      orb.classList.toggle('critical',life && target>0 && target<=.25);
      if (capacity!==max || reduced.matches || bloodMagic || !value) {
        pulse?.cancel();
        level=ghost=target;
        impulse=0;
      } else if (value<previous || value-previous>=Math.max(3,max*.04)) {
        impulse=value<previous ? -1 : 1;
        pulse?.cancel();
        pulse=orb.animate([{filter:'brightness(1.55) drop-shadow(0 0 12px '+(impulse>0?'#ffd786':bright)+')'},
          {filter:'brightness(1)'}], {duration:340,easing:'ease-out'});
      }
      previous=value;
      capacity=max;
      wasReduced=reduced.matches;
    }
    time+=dt;
    if (!changed && (reduced.matches || time<next)) return;
    next=time+1/30;
    const step = reduced.matches ? 1 : 1-Math.exp(-Math.max(dt,1/30)*15);
    level+=(target-level)*step;
    ghost=Math.max(level,ghost+(target-ghost)*step*.27);
    impulse=Math.sign(impulse)*Math.max(0, Math.abs(impulse)-Math.max(dt,1/30)*2.8);
    draw(reduced.matches ? 0 : time);
  };
}
