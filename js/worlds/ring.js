// خريطة الحلبة: البترا خلفية، أرضية وحبال ATAA، ستة أعداء بقدراتهم
const RI = {};
for (const n of ['petra', 'petra_s', 'petra_n', 'foes', 'bg', 'sunset', 'night', 'gym', 'floor', 'ropes', 'bag'])
  RI[n] = Object.assign(new Image(), { src: `assets/images/ring/${n}.${['bg', 'sunset', 'night', 'gym'].includes(n) ? 'jpg' : 'png'}` });
const ok = (im) => im.complete && im.naturalWidth > 0;
// لكل عدو: صفه بالصورة، إطارات المشي والقدرة والسقوط [يسار، يمين، منتصف الجسم]
const F = (l) => l.map(([a, b, c]) => [a, b, c ?? (a + b) / 2]);
const RF = [
  { y: [45, 177], walk: F([[22, 110], [140, 222], [255, 340], [362, 452], [488, 572]]), atk: F([[618, 762, 680], [772, 958, 892], [985, 1250, 1090], [1252, 1405, 1310]]), ko: F([[1405, 1528]]) },
  { y: [223, 351], walk: F([[28, 108], [148, 228], [255, 340], [392, 515], [528, 615]]), atk: F([[665, 795, 718], [815, 985, 875], [1030, 1195, 1092], [1242, 1508, 1375]]) },
  { y: [393, 511], walk: F([[28, 122], [145, 215], [255, 345], [385, 495], [545, 645]]), atk: F([[695, 808, 750], [838, 1045, 930], [1062, 1285, 1140]]) },
  { y: [555, 645], walk: F([[32, 118], [168, 242], [292, 365], [405, 482]]), atk: F([[515, 640, 565], [690, 805, 748], [848, 1032, 962], [1068, 1305, 1155]]) },
  { y: [684, 799], walk: F([[28, 112], [145, 228], [270, 352]]), atk: F([[385, 485, 428], [520, 638, 562], [682, 768, 718], [830, 958, 868]]), ko: F([[1135, 1302]]) },
  { y: [843, 981], walk: F([[40, 112], [148, 218], [268, 338], [388, 466]]), atk: F([[503, 600, 550], [630, 805, 718], [890, 1085, 988]]) },
];
// [مدة التحضير، مدة الهجوم كاملة]
const RT = [[0.55, 1.15], [0.8, 1.6], [0.7, 1.55], [0.6, 1.3], [0.7, 1.4], [0.65, 1.4]];
const RC = ['#ff3b4a', '#4d8dff', '#ff7a5c', '#ff2f6d', '#ffd23f', '#ff4fd0'];
let RNG = null;
const ringLV = () =>
  RNG ||
  (RNG = LV.map((l, i) => {
    const name = ['أبواب البتراء', 'شفق الخزنة', 'ليلة الأنباط', 'النزال الأخير'][i];
    if (i === 3) return { ...l, name, boss: false, ground: [[0, 1300]], plat: [], sp: [], beam: [], foe: [], vine: [], cp: [], hts: [], end: 1200 };
    const o = dwarfLevel(l, i);
    o.foe = o.foe.map(([k, x, r], n) => [(n + i) % 6, x, r]);
    return { ...o, name, boss: false };
  }));
function ringHit(f, n, dir) {
  if (f.dead || f.inv > 0) return false;
  f.hp -= n;
  Object.assign(f, { inv: 0.6, at: 0, cd: 1, knock: dir * 190, dx: 0, dy: 0 });
  burst(f.x, GY - 34, 10);
  beep(260 + f.k * 30, 0.18, 0.1);
  if (f.hp <= 0) {
    f.dead = 1;
    score += 100;
    shake = 0.2;
    dfx.push({ type: 'ko', k: f.k, x: f.x, d: f.d, l: 1.1, max: 1.1 });
  }
  return true;
}
const shoot = (o) => haz.push({ t: 0, life: 1.2, vx: 0, vy: 0, ...o });
const ring = (x, y, c, max) => dfx.push({ type: 'rw', x, y, c, size: max, l: 0.45, max: 0.45 });
function ringCast(f) {
  const d = f.d,
    x = f.x + d * 30;
  if (f.k === 1)
    for (let i = 0; i < 3; i++) shoot({ type: 'sound', x, y: GY - 26, vx: d * 210 * DF.s, wait: i * 0.18, d });
  else if (f.k === 4) shoot({ type: 'card', x, y: GY - 48, vx: d * 230 * DF.s, d });
  else if (f.k === 5) {
    shoot({ type: 'boom', x: f.x, y: GY - 28, life: 0.45 });
    ring(f.x, GY - 28, RC[5], 85);
    shake = 0.25;
  }
  sweep(700, 140, 0.35, 0.18, 'sawtooth');
}
const rTouch = (x, y, w, h) => {
  const b = hurtBox();
  return b.r > x - w / 2 && b.l < x + w / 2 && b.b > y - h && b.t < y;
};
function ringStep(dt) {
  acBossStep(dt);
  if (li === 3 || state !== 'play') return;
  for (const f of foes) Object.assign(f, { dx: f.dx || 0, dy: f.dy || 0 });
  for (const q of haz) {
    if (q.wait > 0) {
      q.wait -= dt;
      continue;
    }
    q.t += dt;
    q.x += q.vx * dt;
    if (q.t > q.life) q.dead = 1;
    const hit =
      q.type === 'sound' ? rTouch(q.x, GY, 16, 36) : q.type === 'card' ? rTouch(q.x, q.y + 8, 18, 16) : q.t < 0.2 && rTouch(q.x, GY, 130, 52);
    if (hit) hurt(false);
    if (state !== 'play') return;
  }
  haz = haz.filter((q) => !q.dead);
  for (const s of shots) {
    if (s.foe || s.dead) continue;
    for (const f of foes)
      if (!f.dead && Math.abs(f.x + f.dx - s.x) < (s.pump ? 36 : 22) && s.y > GY - 75 + f.dy && s.y < GY) {
        if (ringHit(f, s.pump ? 2 : 1, Math.sign(s.v)) && !s.pump) s.dead = 1;
      }
  }
  for (const f of foes) {
    if (f.dead) continue;
    f.cd -= dt;
    f.inv -= dt;
    if (f.knock) {
      f.x = Math.max(f.a - 30, Math.min(f.b + 30, f.x + f.knock * dt));
      f.knock = Math.abs(f.knock) < 8 ? 0 : f.knock * 0.86;
    }
    const [wind, total] = RT[f.k];
    if (f.at > 0) {
      f.at += dt;
      const u = Math.min(1, Math.max(0, (f.at - wind) / (total - wind)));
      if (f.at >= wind && !f.shot) {
        f.shot = 1;
        ringCast(f);
      }
      // الحركة الجسدية: لكمة مندفعة، قفزة الكيس، انطلاق القفاز
      if (f.k === 0) f.dx = f.d * 85 * Math.sin(u * Math.PI);
      if (f.k === 3) {
        f.dx = f.d * 170 * Math.sin(u * Math.PI);
        f.dy = f.at < wind ? -24 * (f.at / wind) : -24 * (1 - Math.sin(u * Math.PI) * 0.6) * (1 - u);
      }
      if (f.k === 2) {
        f.dx = f.d * 70 * Math.sin(u * Math.PI);
        f.dy = -90 * Math.sin(Math.min(1, u * 1.6) * Math.PI);
        if (u > 0.62 && f.shot === 1) {
          f.shot = 2;
          shoot({ type: 'boom', x: f.x + f.dx, y: GY, life: 0.3 });
          ring(f.x + f.dx, GY - 6, RC[2], 80);
          shake = 0.3;
        }
      }
      if (f.at > total) Object.assign(f, { at: 0, dx: 0, dy: 0 });
    } else if (f.inv < 0.35) {
      f.x += f.d * 42 * DF.s * dt;
      if (f.x > f.b) f.d = -1;
      if (f.x < f.a) f.d = 1;
      if (Math.abs(p.x - f.x) < 280 && f.cd < 0) {
        Object.assign(f, { d: p.x < f.x ? -1 : 1, at: 0.01, shot: 0, cd: (3 + Math.random()) / DF.s });
      }
    }
    f.y = GY - 30;
    const x = f.x + f.dx;
    if (!rTouch(x, GY + f.dy, 30, 50)) continue;
    const stomp = p.vy > 80 && p.y < GY - 20 + f.dy;
    if (stomp || p.roll > 0 || charging()) {
      ringHit(f, 1, p.f);
      if (stomp) {
        p.vy = -390;
        p.j = 1;
      }
    } else if (f.inv <= 0) hurt(false);
    if (state !== 'play') return;
  }
}
function frame(k, b, x, y, d, sc = 0.5) {
  const [y0, y1] = RF[k].y,
    [a, z, c] = b;
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.drawImage(RI.foes, a, y0, z - a, y1 - y0, (a - c) * sc, -(y1 - y0 - 3) * sc, (z - a) * sc, (y1 - y0) * sc);
  g.restore();
}
function ringFx() {
  acBossFx();
  if (!ok(RI.foes)) return;
  g.save();
  g.imageSmoothingEnabled = true;
  for (const f of foes) {
    if (f.dead) continue;
    const m = RF[f.k],
      [wind, total] = RT[f.k],
      x = f.x + f.dx;
    let b = m.walk[Math.floor(t * 8 + f.a) % m.walk.length];
    if (f.at > 0)
      b = f.at < wind ? m.atk[0] : m.atk[Math.min(m.atk.length - 1, 1 + Math.floor(((f.at - wind) / (total - wind)) * (m.atk.length - 1)))];
    // دائرة شحن قبل القدرة
    if (f.at > 0 && f.at < wind) {
      g.strokeStyle = RC[f.k];
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(f.x, GY, 28, 8, 0, t * 8, t * 8 + (f.at / wind) * 6.28);
      g.stroke();
    }
    if (f.inv > 0.35 && Math.floor(t * 24) % 2) g.globalAlpha = 0.4;
    frame(f.k, b, x, GY + f.dy + (f.at ? 0 : -Math.abs(Math.sin(t * 8 + f.a)) * 2), f.d);
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = i < f.hp ? 1 : 0.25;
      heart(x - 14 + i * 14, GY + f.dy - 76, 5);
    }
    g.globalAlpha = 1;
  }
  for (const q of haz) {
    if (q.wait > 0 || q.type === 'boom') continue;
    if (q.type === 'sound') {
      g.strokeStyle = '#6fa8ff';
      g.lineWidth = 3;
      for (let i = 0; i < 2; i++) {
        g.beginPath();
        g.arc(q.x - q.d * (20 + i * 8), q.y, 22, q.d > 0 ? -0.8 : Math.PI - 0.8, q.d > 0 ? 0.8 : Math.PI + 0.8);
        g.stroke();
      }
    } else if (q.type === 'card') {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.t * 14 * q.d);
      glow(0, 0, 18, '#ff333366');
      g.fillStyle = '#e3162c';
      g.fillRect(-6, -9, 12, 18);
      g.restore();
    }
  }
  for (const q of dfx) {
    const u = 1 - q.l / q.max;
    g.globalAlpha = Math.max(0, Math.min(1, (q.l / q.max) * 2));
    if (q.type === 'rw') {
      g.strokeStyle = q.c;
      g.lineWidth = 6 * (1 - u) + 1;
      g.beginPath();
      g.arc(q.x, q.y, 10 + u * q.size, 0, 7);
      g.stroke();
    } else if (q.type === 'ko') {
      const m = RF[q.k];
      frame(q.k, (m.ko || m.walk)[0], q.x, GY - (m.ko ? 0 : Math.sin(u * 3) * 40), q.d);
      for (let i = 0; i < 3; i++) star(q.x + Math.cos(t * 6 + i * 2.1) * 18, GY - 55 + Math.sin(t * 6 + i * 2.1) * 5, 5);
    }
    g.globalAlpha = 1;
  }
  g.restore();
}
// الخلفية تتحرك مع مشي الشخصية، وتتكرر معكوسة حتى لا يظهر فاصل
function ringBG() {
  const top = -(H - 360),
    im = RI[['bg', 'sunset', 'night', 'gym'][li]];
  box(['#3f6fe0', '#3a123e', '#050720', '#191228'][li], 0, top, W, H);
  if (!ok(im)) return;
  const dh = GY + 6,
    dw = (dh * im.width) / im.height,
    off = Math.max(0, cam) * 0.4;
  g.imageSmoothingEnabled = true;
  for (let i = Math.floor(off / dw); i * dw - off < W; i++) {
    g.save();
    g.translate(i * dw - off, 0);
    if (i & 1) {
      g.translate(dw, 0);
      g.scale(-1, 1);
    }
    g.drawImage(im, 0, 0, dw + 1, dh);
    g.restore();
  }
  g.imageSmoothingEnabled = false;
}
// ألوان صخر كل مرحلة: [فاتح، وسط، غامق، عمق]
const ROCK = [
  ['#e08a5c', '#b9603f', '#8a3f34', '#3a1a22'],
  ['#d9603f', '#a93a35', '#74222f', '#2c0d1e'],
  ['#6d5a8c', '#4b3d6b', '#32284d', '#110d22'],
  ['#5a5070', '#403855', '#2a243b', '#0f0c18'],
];
const rnd = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
function poly(c, pts) {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
}
function boulder(x, y, r, n) {
  const [hi, mid, lo] = ROCK[li],
    pts = [...Array(7)].map((_, i) => {
      const a = (i / 7) * 6.283,
        k = r * (0.75 + rnd(n + i) * 0.45);
      return [x + Math.cos(a) * k * 1.25, y + Math.sin(a) * k * 0.8];
    });
  poly(lo, pts);
  poly(mid, pts.map(([a, b]) => [x + (a - x) * 0.82 - 1, y + (b - y) * 0.78 - 2]));
  poly(hi, [[x - r * 0.6, y - r * 0.3], [x - r * 0.1, y - r * 0.55], [x + r * 0.5, y - r * 0.35], [x - r * 0.1, y - r * 0.2]]);
}
// وادٍ عميق: عتمة من الحافة، منحدرات على الجانبين، وصخور وقمم في القاع
function canyon(a, b) {
  const [hi, mid, lo, deep] = ROCK[li],
    w = b - a,
    gr = g.createLinearGradient(0, GY, 0, GY + 60);
  gr.addColorStop(0, '#07040c');
  gr.addColorStop(1, deep);
  box(gr, a, GY, w, 420);
  poly(lo, [[a, GY + 60], [a + w * 0.22, GY + 30], [a + w * 0.36, GY + 45], [a + w * 0.55, GY + 24], [a + w * 0.72, GY + 44], [a + w * 0.84, GY + 34], [b, GY + 55], [b, GY + 420], [a, GY + 420]]);
  poly(mid, [[a + w * 0.47, GY + 33], [a + w * 0.55, GY + 24], [a + w * 0.62, GY + 33], [a + w * 0.55, GY + 31]]);
  for (const [x, d] of [[a, 1], [b, -1]]) {
    poly(mid, [[x, GY - 3], [x + d * 15, GY + 4], [x + d * 8, GY + 15], [x + d * 17, GY + 28], [x + d * 7, GY + 40], [x + d * 12, GY + 90], [x, GY + 110]]);
    poly(hi, [[x, GY - 3], [x + d * 15, GY + 4], [x + d * 6, GY + 9], [x, GY + 6]]);
  }
  for (let i = 0; i < 4; i++) boulder(a + 18 + (i * (w - 36)) / 3, GY + 52 + rnd(a + i) * 8, 7 + rnd(b + i) * 6, a + i * 9);
}
function ringGround() {
  L.ground.forEach(([, b], i) => {
    const n = L.ground[i + 1];
    if (n && b < cam + W + 20 && n[0] > cam - 20) canyon(b, n[0]);
  });
  for (const [a, b] of L.ground) {
    if (b < cam - 60 || a > cam + W + 60) continue;
    if (ok(RI.ropes)) {
      for (let i = 0; i < 3; i++)
        for (let x = a; x < b; x += 150)
          g.drawImage(RI.ropes, 12, i % 2 ? 520 : 455, 990, 42, x, GY - 50 + i * 15, Math.min(150, b - x), 4);
      g.drawImage(RI.ropes, 12, 42, 128, 374, a - 2, GY - 62, 22, 66);
      g.drawImage(RI.ropes, 1345, 42, 190, 374, b - 31, GY - 62, 33, 66);
    }
    // صخر تحت صف البلاط
    box(ROCK[li][2], a, GY + 26, b - a, 500);
    for (let x = Math.max(a + 18, a + Math.floor((cam - a) / 38) * 38 + 18); x < Math.min(b - 8, cam + W + 30); x += 38)
      for (let r = 0; r < 3; r++) boulder(x + (r & 1) * 17, GY + 44 + r * 27, 13 + rnd(x + r) * 5, x + r * 31);
    if (!ok(RI.floor)) continue;
    // صف واحد متناسق
    for (let x = a; x < b; x += 60) {
      const w = Math.min(60, b - x);
      g.drawImage(RI.floor, 381, 724, (209 * w) / 60, 123, x, GY - 3, w, 35);
    }
  }
}
const ringPlat = (x, y, w) => ok(RI.floor) && g.drawImage(RI.floor, 425, 890, 181, 86, x, y - 2, w, 24);
function ringWall(X, bot) {
  if (!ok(RI.bag)) return;
  const k = (bot + 12) / 752;
  g.drawImage(RI.bag, X + 45 - 351 * k * 1.5, bot - 752 * k, 512 * k * 1.5, 768 * k);
}
function ringCastle() {
  const x = L.end,
    im = RI[['petra', 'petra_s', 'petra_n', 'petra_n'][li]];
  if (x > cam + W + 200 || x < cam - 200 || !ok(im)) return;
  const h = 240,
    w = (h * im.width) / im.height,
    near = Math.max(0, Math.min(1, 1 - (x - p.x) / 420)),
    // في مرحلة الزعيم ترتفع من الأرض بعد هزيمته
    rise = li === 3 && AC ? Math.max(0, 1 - (t - AC.gate) / 1.2) * h : 0,
    dx = x - w * 0.5,
    dy = GY - h + rise;
  g.save();
  g.beginPath();
  g.rect(dx - 60, GY - h - 80, w + 120, h + 82);
  g.clip();
  g.imageSmoothingEnabled = true;
  glow(x, GY - h * 0.5 + rise, w * (0.55 + near * 0.2), `rgba(255,190,90,${0.15 + near * 0.3})`);
  g.drawImage(im, dx, dy, w, h);
  // هالة ذهبية تميّز بوابة الوصول عن الخلفية
  g.strokeStyle = `rgba(255,214,110,${0.45 + 0.3 * Math.sin(t * 3)})`;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, GY - 24 + rise, 40, Math.PI, 0);
  g.stroke();
  // نور الباب يزداد كلما اقتربت
  glow(x, GY - 20 + rise, 20 + near * 38 + Math.sin(t * 5) * 3, `rgba(255,225,140,${0.3 + near * 0.6})`);
  for (const q of [-1, 1]) {
    const tx = x + q * w * 0.27,
      ty = GY - 34 + rise;
    box('#4a2418', tx - 2, ty, 4, 34);
    glow(tx, ty - 4, 20, '#ff9a3088');
    flame(tx, ty, 11 + near * 9, q * 3);
  }
  for (let i = 0; i < 4 + near * 12; i++) {
    const u = (t * 0.35 + rnd(i)) % 1;
    g.globalAlpha = (1 - u) * (0.4 + near * 0.6);
    star(x + (rnd(i + 9) - 0.5) * w * 0.7, GY - u * h * 0.9 + rise, 2 + rnd(i + 3) * 3);
  }
  g.restore();
}
const RW = { lv: ringLV, iceBG: ringBG, iceGround: ringGround, iceCastle: ringCastle, iceSnow() {}, iceFoe() {}, iceFoeShot() {}, mood() {} };
for (const n in RW) {
  const o = window[n];
  window[n] = (...a) => (world === 4 ? RW[n](...a) : o(...a));
}
