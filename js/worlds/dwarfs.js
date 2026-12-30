// أقزام مملكة الثلج السبعة: المراحل والقدرات والرسم
const DWA = Object.assign(new Image(), { src: 'assets/images/ice/ice_dwarfs.png' });
const DWM = {"f":[{"walk":[[792,153,89,130,49],[972,153,82,129,46],[287,292,90,128,54],[381,292,85,128,49],[636,292,85,127,50]],"wind":[[239,0,153,146,45],[0,425,176,122,63]],"atk":[[470,292,162,128,92]]},{"walk":[[683,0,97,139,52],[1028,0,93,136,50],[396,0,100,141,58],[1125,0,95,136,55],[0,153,94,135,55],[915,0,109,138,66],[784,0,127,139,84]],"wind":[],"atk":[[0,0,235,149,99],[725,292,265,126,158]]},{"walk":[[549,153,86,131,35],[885,153,83,130,45],[707,425,89,120,49],[180,425,81,122,45],[623,425,80,121,46]],"wind":[[639,551,93,106,50],[234,153,125,134,61]],"atk":[[958,551,108,101,53],[98,153,132,135,58]]},{"walk":[[1224,0,88,136,43],[363,153,84,133,41],[451,153,94,133,40],[1058,153,93,129,40],[1155,153,94,129,40],[994,292,97,124,68]],"wind":[[1095,292,108,124,28]],"atk":[[265,425,95,122,27]]},{"walk":[[1253,153,92,129,44],[1299,292,90,123,31],[364,425,90,122,33],[879,425,78,118,33],[1207,292,88,124,43],[961,425,80,118,16]],"wind":[[190,551,78,114,67]],"atk":[[272,551,78,114,67]]},{"walk":[[736,551,80,105,38],[1070,551,81,101,40],[353,672,80,93,29],[257,672,92,96,40]],"wind":[[971,672,82,89,52],[1057,672,101,89,58]],"atk":[[757,672,125,90,48],[1162,672,124,89,55]]},{"walk":[[800,425,75,120,41],[1235,425,74,117,39],[1313,425,74,117,40],[0,551,94,117,37]],"wind":[[98,551,88,116,40],[354,551,76,110,41]],"atk":[[820,551,134,104,43],[437,672,94,93,42]]}],"fx":{"hammer":[1290,672,74,74],"splash":[500,0,179,141],"rock":[86,774,30,27],"rock2":[61,774,21,38],"pillow":[886,672,81,90],"sleepcloud":[434,551,201,110],"lens":[0,774,57,65],"scan":[639,153,149,131],"heart":[535,672,218,93],"heartburst":[0,292,283,129],"puff":[0,672,253,98],"wave":[1045,425,186,118],"drop":[458,425,161,122]}};
const DWC = ['#ffc22e', '#ff4a3d', '#4d9bff', '#4fd05a', '#c66bff', '#3fd6cf', '#ff9a3a'],
  // [التحضير، مدة الهجوم كاملة]
  DWT = [[0.7, 1.15], [0.7, 1.35], [0.9, 2], [0.85, 1.5], [0.65, 1.1], [0.55, 1.75], [0.9, 1.45]],
  DK = 0.48;
let haz = [],
  dfx = [];

// ───── المراحل الطويلة ─────
// كل قطعة: عرضها 900 وبعدها فجوة 100
const CHUNK = [
  { plat: [[250, 230, 110], [400, 165, 100]], sp: [600], beam: [], foe: [690, 130] },
  { plat: [[180, 230, 100]], sp: [790], beam: [380], foe: [560, 150] },
  { plat: [[300, 225, 120], [720, 230, 90]], sp: [180], beam: [], foe: [500, 140] },
  { plat: [[360, 230, 100], [500, 170, 100]], sp: [690], beam: [], foe: [170, 130] },
  { plat: [[660, 225, 110]], sp: [], beam: [220], foe: [420, 160] },
];
function dwarfLevel(l, i) {
  const n = [11, 12, 12][i],
    o = { ...l, ground: [], plat: [], sp: [], beam: [], foe: [], vine: [], cp: [], hts: [] };
  let x = 0;
  for (let c = 0; c < n; c++) {
    const q = CHUNK[(c + i * 2) % CHUNK.length],
      gap = c % 3 === 2 ? 110 : 90;
    o.ground.push([x, x + 900]);
    for (const [a, y, w] of q.plat) o.plat.push([x + a, y, w]);
    for (const a of q.sp) if (c) o.sp.push([x + a, 44]);
    for (const a of q.beam) o.beam.push([x + a, 90]);
    o.foe.push([(c + i * 3) % 7, x + q.foe[0], q.foe[1]]);
    // عدو ثانٍ في المراحل المتقدمة
    if (i && c % 4 === 3) o.foe.push([(c + i * 3 + 4) % 7, x + q.foe[0] + 110, 60]);
    if (c && c % 3 === 0) o.cp.push(x + 60);
    if (c % 3 === 1) o.hts.push([x + 110, 235]);
    x += 900 + gap;
  }
  o.ground.push([x, x + 800]);
  o.end = x + 620;
  return o;
}
let DL = null;
function dwarfLV() {
  return (
    DL ||
    (DL = LV.map((l, i) => ({
      ...(i < 3 ? dwarfLevel(l, i) : l),
      name: ['بوابة الثلج', 'غروب الجليد', 'ليلة النجوم', 'قتال الزعيم علاوي'][i],
    })))
  );
}

// ───── الضرر ─────
const hidden = (f) => f.k === 5 && f.at > DWT[5][0] && f.at < 1.45;
function dwarfHit(f, n, dir) {
  if (f.dead || f.inv > 0 || hidden(f)) return false;
  f.hp -= n;
  f.inv = 0.6;
  f.at = 0;
  f.cd = Math.max(f.cd, 0.9);
  f.knock = dir * 190;
  score += 20;
  burst(f.x, GY - 34, 10);
  beep(320 + f.k * 30, 0.18, 0.1);
  dfx.push({ type: 'pop', x: f.x, y: GY - 80, l: 0.6, max: 0.6, c: DWC[f.k] });
  if (f.hp <= 0) {
    f.dead = 1;
    score += 80;
    shake = 0.18;
    dfx.push({ type: 'die', k: f.k, x: f.x, d: f.d, v: dir || 1, l: 1.1, max: 1.1 });
    sweep(900, 180, 0.4, 0.2, 'triangle');
  }
  return true;
}

// ───── القدرات ─────
const add = (h) => haz.push({ t: 0, ...h });
function cast(f) {
  const d = f.d,
    s = DF.s,
    x = f.x + d * 34;
  if (f.k === 0) {
    const dist = Math.max(70, Math.min(280, (p.x - f.x) * d));
    add({ type: 'hammer', x, y: GY - 62, vx: (d * dist) / 0.85, vy: -300, d });
    sweep(220, 640, 0.3, 0.18, 'sawtooth');
  } else if (f.k === 1) {
    for (const q of [-1, 1]) add({ type: 'fire', x: f.x + q * 30, y: GY, vx: q * 200 * s, life: 0.95, d: q });
    for (let i = 0; i < 9; i++)
      dfx.push({
        type: 'rock', x: f.x, y: GY - 8, vx: (i - 4) * 48, vy: -150 - ((i * 67) % 180), l: 0.8, max: 0.8, n: i,
      });
    shake = 0.35;
    sweep(170, 40, 0.45, 0.3, 'sawtooth');
  } else if (f.k === 2) {
    const dist = Math.max(60, Math.min(260, (p.x - f.x) * d));
    add({ type: 'pillow', x, y: GY - 45, vx: (d * dist) / 0.95, vy: -340, d });
    sweep(500, 180, 0.5, 0.12, 'sine');
  } else if (f.k === 3) {
    add({ type: 'scan', x: f.x + d * 30, y: GY - 48, d, life: 0.55, f });
    sweep(600, 1800, 0.5, 0.14, 'sine');
  } else if (f.k === 4) {
    add({ type: 'heart', x, y: GY - 40, vx: d * 165 * s, d, life: 2.2 });
    sweep(660, 1320, 0.25, 0.15, 'triangle');
    sweep(880, 1760, 0.25, 0.12, 'triangle', 0.12);
  } else if (f.k === 5) {
    add({ type: 'puff', x: f.x, y: GY, life: 0.85 });
    // يختبئ ويظهر في مكان آخر من دوريته
    const far = Math.abs(f.a - p.x) > Math.abs(f.b - p.x) ? f.a : f.b;
    f.x = far;
    sweep(300, 90, 0.35, 0.18, 'sine');
  } else {
    add({ type: 'wave', x: f.x + d * 60, y: GY, vx: d * 235 * s, d, life: 1.15 });
    sweep(900, 200, 0.55, 0.16, 'sawtooth');
  }
}
function splash(type, x, l = 0.55) {
  dfx.push({ type, x, y: GY, l, max: l });
  shake = Math.max(shake, 0.15);
}
function touches(x, y, w, h) {
  const b = hurtBox();
  return b.r > x - w / 2 && b.l < x + w / 2 && b.b > y - h && b.t < y;
}
function hazardStep(dt) {
  p.sleepy = (p.sleepy || 0) - dt;
  for (const q of haz) {
    q.t += dt;
    if (q.life && q.t > q.life) q.dead = 1;
    let harm = false;
    if (q.type === 'hammer' || q.type === 'pillow') {
      q.vy += (q.type === 'hammer' ? 760 : 640) * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      harm = !q.dead && touches(q.x, q.y + 15, 30, 30);
      const floor = L.ground.some(([a, b]) => q.x > a && q.x < b);
      if ((floor && q.y >= GY - 8) || harm) {
        q.dead = 1;
        if (q.type === 'hammer') {
          splash('splash', q.x);
          harm = harm || touches(q.x, GY, 76, 30);
          sweep(1400, 200, 0.3, 0.2);
        } else {
          splash('feathers', q.x, 0.5);
          add({ type: 'zcloud', x: q.x, y: GY, life: 2.4 });
        }
      }
      if (q.y > GY + 120) q.dead = 1;
    } else if (q.type === 'fire' || q.type === 'wave') {
      q.x += q.vx * dt;
      // الموجة تنطفئ عند حافة الأرض
      if (!L.ground.some(([a, b]) => q.x > a && q.x < b)) q.dead = 1;
      harm = touches(q.x, GY, q.type === 'fire' ? 24 : 46, q.type === 'fire' ? 28 : 34);
      if (q.dead && q.type === 'wave') splash('drop', q.x);
    } else if (q.type === 'heart') {
      q.x += q.vx * dt;
      q.y = GY - 38 + Math.sin(q.t * 6) * 16;
      harm = touches(q.x, q.y + 14, 30, 28);
      if (harm) {
        q.dead = 1;
        splash('love', q.x, 0.5);
      }
    } else if (q.type === 'scan') {
      if (q.f.dead || q.f.inv > 0) q.dead = 1;
      else if (q.t > 0.08 && !q.done && touches(q.x + q.d * 115, GY - 40, 230, 18)) {
        q.done = harm = true;
        dfx.push({ type: 'found', x: p.x, y: GY, l: 0.9, max: 0.9 });
      }
    } else if (q.type === 'puff') {
      harm = q.t < 0.45 && touches(q.x, GY, 70, 44);
    } else if (q.type === 'zcloud' && touches(q.x, GY, 76, 40)) {
      if (p.sleepy <= 0) sweep(400, 130, 0.6, 0.12, 'sine');
      p.sleepy = 1.8;
    }
    if (harm) hurt(false);
    if (state !== 'play') return;
  }
  haz = haz.filter((q) => !q.dead);
  // ضربات اللاعب
  for (const s of shots) {
    if (s.foe || s.dead) continue;
    for (const q of haz)
      if (['hammer', 'pillow', 'heart'].includes(q.type) && Math.abs(q.x - s.x) < 26 && Math.abs(q.y - s.y) < 30) {
        q.dead = 1;
        if (!s.pump) s.dead = 1;
        burst(q.x, q.y, 10);
      }
    for (const f of foes) {
      if (f.dead || Math.abs(f.x - s.x) > (s.pump ? 36 : 22) || s.y < GY - 70 || s.y > GY) continue;
      if (dwarfHit(f, s.pump ? 2 : 1, Math.sign(s.v)) && !s.pump) {
        s.dead = 1;
        break;
      }
    }
  }
}
function dwarfStep(f, dt) {
  if (f.dead) return;
  f.cd -= dt;
  f.inv -= dt;
  if (f.knock) {
    f.x = Math.max(f.a - 25, Math.min(f.b + 25, f.x + f.knock * dt));
    f.knock *= 0.86;
    if (Math.abs(f.knock) < 8) f.knock = 0;
  }
  const [wind, total] = DWT[f.k],
    near = Math.abs(p.x - f.x) < (f.k === 5 ? 210 : 290);
  if (f.at > 0) {
    f.at += dt;
    if (f.at >= wind && !f.shot) {
      f.shot = 1;
      cast(f);
    }
    if (f.at > total) f.at = 0;
  } else if (f.inv < 0.35) {
    f.x += f.d * (f.k === 1 ? 58 : f.k === 2 ? 28 : 45) * DF.s * dt;
    if (f.x > f.b) f.d = -1;
    if (f.x < f.a) f.d = 1;
    if (near && f.cd < 0) {
      f.d = p.x < f.x ? -1 : 1;
      f.at = 0.01;
      f.shot = 0;
      f.cd = (3 + Math.random()) / DF.s;
    }
  }
  f.y = GY - 30;
  if (hidden(f) || !touches(f.x, GY, 28, 50)) return;
  const ch = charging(),
    stomp = p.vy > 80 && p.y < GY - 20;
  if (stomp || p.roll > 0 || ch) {
    dwarfHit(f, 1, p.f);
    if (stomp) {
      p.vy = -390;
      p.j = 1;
    }
  } else if (f.inv <= 0) hurt(false);
}

// ───── الرسم ─────
function spr(b, x, y, k = DK, ax = b[2] / 2) {
  g.drawImage(DWA, b[0], b[1], b[2], b[3], x - ax * k, y - b[3] * k, b[2] * k, b[3] * k);
}
function pose(f) {
  const m = DWM.f[f.k],
    [wind, total] = DWT[f.k];
  if (piano) return f.k === 2 ? m.atk[0] : m.walk[0];
  if (f.at > 0) {
    const pick = (a, u) => a[Math.max(0, Math.min(a.length - 1, Math.floor(u * a.length)))];
    if (f.at < wind) return m.wind.length ? pick(m.wind, f.at / wind) : m.walk[m.walk.length - 1];
    if (f.k === 5 && f.at > 1.45) return m.wind[0];
    return pick(m.atk, (f.at - wind) / (total - wind));
  }
  // إطار التثاؤب للنائم لا يدخل في المشي
  const w = f.k === 2 ? m.walk.slice(1) : m.walk;
  return w[Math.floor(t * (f.k === 1 ? 11 : 8) + f.a) % w.length];
}
function dwarfDraw(f) {
  if (!DWA.width || f.x < cam - 260 || f.x > cam + W + 260) return;
  const [wind] = DWT[f.k],
    charge = f.at > 0 && f.at < wind ? f.at / wind : 0,
    c = DWC[f.k],
    b = pose(f),
    hide = hidden(f);
  smooth(() => {
    g.fillStyle = '#0a1c5c55';
    g.beginPath();
    g.ellipse(f.x, GY + 1, 22, 5, 0, 0, 7);
    g.fill();
    // دائرة سحرية تشحن القدرة
    if (charge) {
      g.save();
      g.translate(f.x, GY);
      g.scale(1, 0.28);
      glow(0, 0, 30 + charge * 28, c + 'aa');
      g.strokeStyle = c;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(0, 0, 36, t * 5, t * 5 + charge * 6.28);
      g.stroke();
      g.restore();
      for (let i = 0; i < 7; i++) {
        const u = 1 - ((t * 1.8 + i / 7) % 1),
          a = i * 0.9 + t * 2;
        circle(c, f.x + Math.cos(a) * u * 40, GY - 32 + Math.sin(a) * u * 34, 1.2 + charge * 2);
      }
    }
    g.save();
    g.translate(f.x + (charge && f.k === 1 ? Math.sin(t * 60) * 2 : 0), GY + 2);
    const hitK = Math.max(0, f.inv - 0.35) / 0.25;
    g.scale(f.d * (1 + hitK * 0.18), 1 - hitK * 0.18 + (piano ? Math.sin(t * 2) * 0.04 : 0));
    if (hide) g.globalAlpha = 0.45;
    if (hitK > 0 && Math.floor(t * 24) % 2) g.filter = 'brightness(2.2)';
    spr(b, 0, 0, DK, b[4]);
    g.restore();
  });
  if (hide) return;
  for (let i = 0; i < 3; i++) {
    const x = f.x - 14 + i * 14;
    g.globalAlpha = i < f.hp ? 1 : 0.25;
    heart(x, GY - 76, 5);
  }
  g.globalAlpha = 1;
}
function flame(x, y, h, i) {
  const s = Math.sin(t * 28 + i) * 4;
  for (const [c, k] of [['#e8231acc', 1], ['#ff8a1f', 0.7], ['#ffe66b', 0.4]]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - 12 * k, y);
    g.quadraticCurveTo(x - 14 * k, y - h * k * 0.6, x + s * k, y - h * k);
    g.quadraticCurveTo(x + 14 * k, y - h * k * 0.5, x + 12 * k, y);
    g.fill();
  }
}
function dwarfFx() {
  if (!DWA.width) return;
  const F = DWM.fx;
  smooth(() => {
    for (const q of haz) {
      g.save();
      const left = q.life ? q.life - q.t : 1;
      g.globalAlpha = Math.max(0, Math.min(1, left * 4));
      if (q.type === 'hammer') {
        for (let i = 3; i > 0; i--) circle('#bfe8ff55', q.x - q.vx * i * 0.025, q.y - q.vy * i * 0.025, 11 - i * 2);
        g.translate(q.x, q.y);
        g.rotate(q.t * 13 * q.d);
        spr(F.hammer, 0, 20, 0.5);
      } else if (q.type === 'pillow') {
        g.translate(q.x, q.y);
        g.rotate(q.t * 6 * q.d);
        spr(F.pillow, 0, 18, 0.42);
      } else if (q.type === 'zcloud') {
        const k = Math.min(1, q.t * 5) * (1 + Math.sin(t * 4) * 0.04);
        glow(q.x, GY - 24, 58, '#b59bff66');
        spr(F.sleepcloud, q.x, GY + 4, 0.47 * k);
        g.fillStyle = '#d8f0ff';
        g.font = 'bold 15px sans-serif';
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.7 + i / 3) % 1;
          g.fillText('z', q.x - 20 + i * 18 + Math.sin(u * 6) * 5, GY - 36 - u * 36);
        }
      } else if (q.type === 'fire') {
        glow(q.x, GY - 12, 38, '#ff7a2f88');
        for (let i = 2; i >= 0; i--) flame(q.x - q.d * i * 15, GY + 1, 38 - i * 10, i * 2 + q.d);
      } else if (q.type === 'heart') {
        for (let i = 1; i < 7; i++) {
          g.globalAlpha = 1 - i / 7;
          heart(q.x - q.d * i * 13, q.y + Math.sin(q.t * 6 - i * 0.7) * 9, 6 - i * 0.6);
        }
        g.globalAlpha = 1;
        const k = 1 + Math.sin(t * 16) * 0.09;
        glow(q.x, q.y, 30, '#ff5fae88');
        heart(q.x, q.y + 2, 14 * k);
      } else if (q.type === 'scan') {
        const len = 230 * Math.min(1, q.t * 9),
          gr = g.createLinearGradient(0, 0, q.d * len, 0);
        g.translate(q.x, q.y);
        gr.addColorStop(0, '#eaffff');
        gr.addColorStop(1, '#35d8ff33');
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(0, -3);
        g.lineTo(q.d * len, -10);
        g.lineTo(q.d * len, 10);
        g.lineTo(0, 3);
        g.fill();
        for (let u = (t * 400) % 46; u < len; u += 46) {
          g.strokeStyle = '#ffffffcc';
          g.lineWidth = 2;
          g.beginPath();
          g.ellipse(q.d * u, 0, 4, 4 + (u / 230) * 6, 0, 0, 7);
          g.stroke();
        }
        spr(F.lens, q.d * 4, 20, 0.45);
      } else if (q.type === 'puff') {
        const k = 0.35 + Math.min(1, q.t * 6) * 0.2 + q.t * 0.08;
        spr(F.puff, q.x, GY + 4, k);
      } else if (q.type === 'wave') {
        g.translate(q.x, GY + 4);
        g.scale(q.d, 1 + Math.sin(t * 24) * 0.07);
        glow(0, -18, 46, '#5fd0ff66');
        spr(F.wave, -12, 0, 0.46);
        for (let i = 0; i < 6; i++) {
          const u = (t * 2.4 + i / 6) % 1;
          circle('#dff6ff', 30 - u * 80, -34 + u * u * 30, 2.6 * (1 - u) + 1);
        }
      }
      g.restore();
    }
    // خط تصويب المتحقق قبل الإطلاق
    for (const f of foes)
      if (!f.dead && f.k === 3 && f.at > 0 && f.at < DWT[3][0]) {
        g.strokeStyle = `rgba(255,80,80,${0.35 + 0.4 * Math.abs(Math.sin(t * 16))})`;
        g.lineWidth = 1.5;
        g.setLineDash([7, 6]);
        g.beginPath();
        g.moveTo(f.x + f.d * 30, GY - 48);
        g.lineTo(f.x + f.d * 260, GY - 48);
        g.stroke();
        g.setLineDash([]);
      }
    for (const q of dfx) {
      const u = 1 - q.l / q.max,
        a = Math.max(0, Math.min(1, (q.l / q.max) * 2));
      g.save();
      g.globalAlpha = a;
      if (q.type === 'splash') spr(F.splash, q.x, GY + 4, 0.34 + Math.min(1, u * 4) * 0.16);
      else if (q.type === 'drop') spr(F.drop, q.x, GY + 4, 0.25 + Math.min(1, u * 4) * 0.17);
      else if (q.type === 'found') {
        spr(F.scan, p.x, p.y + 6, 0.46 + Math.sin(u * 18) * 0.02);
      } else if (q.type === 'love' || q.type === 'feathers') {
        for (let i = 0; i < 10; i++) {
          const an = i * 0.628,
            r = 8 + u * 46,
            X = q.x + Math.cos(an) * r,
            Y = GY - 32 + Math.sin(an) * r * 0.7;
          if (q.type === 'love') heart(X, Y, 6 * (1 - u) + 2);
          else {
            g.fillStyle = '#fff';
            g.beginPath();
            g.ellipse(X, Y + u * u * 30, 5, 2, an + u * 5, 0, 7);
            g.fill();
          }
        }
      } else if (q.type === 'rock') {
        const s = u * q.max;
        g.translate(q.x + q.vx * s, q.y + q.vy * s + 420 * s * s);
        g.rotate(s * 9 + q.n);
        spr(q.n % 2 ? F.rock : F.rock2, 0, 8, 0.42);
      } else if (q.type === 'pop') {
        g.fillStyle = q.c;
        g.strokeStyle = '#10235f';
        g.lineWidth = 3;
        g.font = 'bold 15px sans-serif';
        g.textAlign = 'center';
        g.direction = 'ltr';
        g.strokeText('-1', q.x, q.y - u * 26);
        g.fillText('-1', q.x, q.y - u * 26);
      } else if (q.type === 'die') {
        const fin = [F.splash, null, F.sleepcloud, F.scan, F.heartburst, F.puff, F.drop][q.k],
          b = DWM.f[q.k].walk[0];
        if (fin) spr(fin, q.x, GY + 6, 0.3 + Math.min(1, u * 3) * 0.2);
        else for (let i = 0; i < 5; i++) flame(q.x - 36 + i * 18, GY, 52 * (1 - u), i);
        g.translate(q.x + q.v * u * 70, GY - 30 - Math.sin(u * 2.4) * 90);
        g.rotate(q.v * u * 9);
        g.scale(q.d * (1 - u * 0.5), 1 - u * 0.5);
        spr(b, 0, 30, DK, b[4]);
      }
      g.restore();
    }
  });
}
function dwarfReset() {
  haz = [];
  dfx = [];
}
