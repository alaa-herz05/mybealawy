const OZ = {};
for (const n of 'bg boss bproj foes proj chair table lamp hang plats ground wall cafe wave d_pergola d_chair d_sofa d_shrub d_tree d_planter d_isle0 d_isle1 d_isle2 d_table d_lamp d_floor d_stone r_isle0 r_isle1 r_isle2 r_table r_fence r_planter r_shrub r_lamp r_stool r_window r_floor'.split(' '))
  OZ[n] = Object.assign(new Image(), {
    src: 'assets/images/cafe-oz/oz_' + n + (n === 'bg' ? '.jpg' : '.png'),
  });
let OL = null;
function ozLV() {
  let n = 0;
  return (
    OL ||
    (OL = LV.map((l, i) => ({
      ...l,
      name: ['تراس الكوفي', 'جلسة المغرب', 'سطح OZ', 'قتال مستر بدر'][i],
      foe: l.foe.map(([k, x, r]) => [n++ % 8, x, r]),
      ...(i === 0 ? oz1() : i === 2 ? oz3() : {}),
    })))
  );
}
// تصميم المرحلة الأولى: طاولات موزعة بانتظام (يمكن القفز عليها) وبعيدة عن المنصات
const ozTable = (x) => [x, GY - 44, 60, 'table'];
const oz1 = () => ({
  end: 4200,
  ground: [[0, 900], [990, 1950], [2040, 3000], [3090, 4400]],
  plat: [
    [680, 230, 110], [1050, 225, 110], [1620, 230, 120], [1780, 165, 100], [2180, 230, 110],
    [2720, 225, 110], [3180, 230, 100], [3720, 230, 120], [3880, 165, 100],
    ozTable(450), ozTable(1350), ozTable(2450), ozTable(3450),
  ],
  beam: [[2900, 90], [4020, 90]],
  sp: [[730, 44], [1540, 44], [2640, 44], [3640, 44]],
  foe: [[2, 1180, 80], [5, 1780, 100], [2, 2150, 80], [5, 2800, 90], [2, 3300, 80], [5, 3950, 90]],
});
// المرحلة الثالثة (السطح): نفس المسافات المجربة مع منصات أعلى وأعداء أكثر
const oz3 = () => ({
  end: 4400,
  ground: [[0, 900], [990, 1950], [2040, 3000], [3090, 4600]],
  plat: [
    [660, 230, 110], [790, 165, 90], [1060, 225, 110], [1660, 225, 110], [1790, 160, 100], [2170, 230, 110],
    [2730, 225, 110], [3190, 230, 100], [3700, 230, 110], [3840, 165, 100], [3980, 110, 90],
    ozTable(450), ozTable(1350), ozTable(2450), ozTable(3450),
  ],
  beam: [[2900, 90], [4150, 90]],
  sp: [[730, 44], [1560, 44], [2640, 44], [3620, 44]],
  foe: [[1, 1180, 80], [3, 1760, 100], [4, 2150, 80], [6, 2780, 90], [1, 3300, 80], [3, 3950, 90], [4, 4300, 60]],
});
// زينة السطح: سياج على طول الأرضية ثم أعمدة إنارة ونباتات وكراسي
function ozRoof(a, b) {
  const put = (n, x, w, dy = 0) => {
    const im = OZ[n];
    if (im.width) pic(im, x, GY - (w * im.height) / im.width + 2 + dy, w, (w * im.height) / im.width);
  };
  const tables = L.plat.filter((q) => q[3] === 'table');
  for (let x = a + 2; x < b - 2; x += 58) {
    const w = Math.min(58, b - 2 - x),
      im = OZ.r_fence;
    if (im.width) pic(im, 0, 0, (im.width * w) / 58, im.height, x, GY - 34, w, 36);
  }
  // أعمدة الإنارة أولاً في الأماكن الخالية، ثم باقي الزينة حولها
  const lamps = [];
  const blocked = (x, w) =>
    [...L.plat, ...L.beam].some((q) => x < q[0] + (q.length > 2 ? q[2] : q[1]) + 12 && x + w > q[0] - 12) ||
    L.sp.some(([s, q]) => x < s + q + 6 && x + w > s - 6);
  for (let x = a + 30; x < b - 40; x += 10)
    if (!blocked(x, 24) && !(lamps.length && x - lamps.at(-1) < 260)) lamps.push(x);
  for (const x of lamps) {
    glow(x + 12, GY - 66, 42 + Math.sin(t * 3 + x) * 3, '#ffd27aaa');
    put('r_lamp', x, 26);
  }
  const set = [['r_planter', 80], ['r_shrub', 30], ['r_stool', 30], ['r_shrub', 30]];
  for (let x = Math.ceil((a + 10) / 170) * 170; x < b - 30; x += 170) {
    let [n, w] = set[(x / 170) % set.length];
    if (x + w > b - 6 || tables.some(([s]) => x < s + 105 && x + w > s - 45)) continue;
    if (L.sp.some(([s, q]) => x < s + q + 6 && x + w > s - 6)) continue;
    if (lamps.some((l) => x < l + 34 && x + w > l - 8)) continue;
    put(n, x, w);
  }
  for (const [s] of tables)
    if (s >= a && s < b) {
      put('r_stool', s - 34, 28);
      put('r_stool', s + 66, 28);
    }
}
// أجواء المراحل: غروب بشفق أحمر (الثانية) وليل بنجوم وشهب (الثالثة). بإحداثيات الشاشة
function ozSky(W0, gy) {
  if (li !== 1 && li !== 2) return;
  const q = g.createLinearGradient(0, 0, 0, gy);
  if (li === 1) {
    ['#5b3a8e', '#c8456e', '#ff6a4a', '#ffb45e'].forEach((c, i) => q.addColorStop(i / 3, c));
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.85;
    g.fillStyle = q;
    g.fillRect(0, 0, W0, gy);
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const y = gy * (0.2 + i * 0.16),
        band = g.createLinearGradient(0, y - 30, 0, y + 30);
      band.addColorStop(0, '#ff2a4a00');
      band.addColorStop(0.5, '#ff2a4a55');
      band.addColorStop(1, '#ff2a4a00');
      g.fillStyle = band;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= W0; x += 40) g.lineTo(x, y - 26 + Math.sin(x / 130 + t * 0.4 + i * 2) * 16);
      for (let x = W0; x >= 0; x -= 40) g.lineTo(x, y + 26 + Math.sin(x / 130 + t * 0.4 + i * 2) * 16);
      g.fill();
    }
  } else {
    g.globalCompositeOperation = 'multiply';
    ['#1c2064', '#3d3b92', '#9a7cb4'].forEach((c, i) => q.addColorStop(i / 2, c));
    g.fillStyle = q;
    g.fillRect(0, 0, W0, gy);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fff';
    const u = Math.max(1, gy / 400);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + (i % 5) * 0.3) + i));
      g.fillRect((i * 137.5) % W0, (i * 71.3) % (gy * 0.6), u * (i % 9 ? 1.6 : 3), u * (i % 9 ? 1.6 : 3));
    }
    // شهب
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const T = t / (2.6 + i * 0.9) + i * 0.37,
        k = (T % 1) / 0.35;
      if (k > 1) continue;
      const x = W0 * ((Math.floor(T) * 0.38 + i * 0.29) % 0.8) + W0 * 0.2 - k * gy * 0.55,
        y = gy * (0.04 + i * 0.09) + k * gy * 0.3,
        tail = g.createLinearGradient(x, y, x + gy * 0.17, y - gy * 0.092);
      tail.addColorStop(0, '#ffffff');
      tail.addColorStop(1, '#9fc4ff00');
      g.globalAlpha = Math.sin(k * Math.PI);
      g.strokeStyle = tail;
      g.lineWidth = 2.5 * u;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + gy * 0.17, y - gy * 0.092);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
// زينة تراس الكوفي (المرحلة الأولى)
function ozTerrace(a, b) {
  // [الصورة، العرض] والارتفاع يحسب من نسبة الصورة
  const set = [['d_planter', 84], ['d_lamp', 26], ['d_tree', 82], ['d_sofa', 104], ['d_shrub', 24]];
  const tables = L.plat.filter((q) => q[3] === 'table');
  const put = (n, x, w) => {
    const im = OZ[n];
    if (im.width) pic(im, x, GY - (w * im.height) / im.width + 2, w, (w * im.height) / im.width);
  };
  for (let x = Math.ceil((a + 10) / 190) * 190; x < b - 40; x += 190) {
    let [n, w] = set[(x / 190) % set.length];
    // تحت المنصات والأعمدة نضع شجيرة قصيرة بدل العناصر العالية حتى لا تنقطع
    const covered = [...L.plat.filter((q) => q[3] !== 'table'), ...L.beam].some(([s, ...r]) => x < s + (r.length > 1 ? r[1] : r[0]) + 20 && x + w > s - 20);
    if (covered && ['d_lamp', 'd_tree'].includes(n)) [n, w] = ['d_shrub', 24];
    if (x + w > b - 6 || tables.some(([s]) => x < s + 105 && x + w > s - 45)) continue;
    if (L.sp.some(([s, q]) => x < s + q + 6 && x + w > s - 6)) continue;
    if (n === 'd_lamp') glow(x + w / 2, GY - 78, 24 + Math.sin(t * 3 + x) * 3, '#ffd27a66');
    put(n, x, w);
  }
  for (const [s] of tables)
    if (s >= a && s < b) {
      // المظلة فوق الطاولة إذا لم يكن فوقها منصة أو عمود
      const open = ![...L.plat.filter((q) => q[3] !== 'table').map((q) => [q[0], q[2]]), ...L.beam].some(
        ([x, w]) => s - 75 < x + w && s + 135 > x,
      );
      if (open) put('d_pergola', s - 75, 210);
      put('d_chair', s - 36, 32);
      g.save();
      g.translate(s + 96, 0);
      g.scale(-1, 1);
      put('d_chair', 0, 32);
      g.restore();
    }
}
const pic = (im, ...a) => {
  if (im.complete && im.width) smooth(() => g.drawImage(im, ...a));
};
// الخلفية تظهر كاملة: الجزء الأيسر الإضافي (ADD) يملأ الشاشات العريضة
function ozBG() {
  const im = OZ.bg;
  if (!im.width) return;
  const m = g.getTransform(),
    gy = m.d * (GY - 1) + m.f,
    W0 = g.canvas.width,
    ADD = 700,
    main = im.width - ADD;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const k = Math.min(W0 / main, gy / im.height),
    h = im.height * k;
  // سماء بنفس لون أعلى الصورة للشاشات الطويلة
  g.fillStyle = '#2c72d8';
  g.fillRect(0, 0, W0, gy - h + 2);
  const w = Math.max(W0, im.width * k);
  pic(im, W0 - w, gy - h, w, h);
  // تدريج يخفي الحد بين لون السماء وأعلى الصورة
  if (gy - h > 0) {
    const fade = g.createLinearGradient(0, gy - h, 0, gy - h + h * 0.18);
    fade.addColorStop(0, '#2c72d8');
    fade.addColorStop(1, '#2c72d800');
    g.fillStyle = fade;
    g.fillRect(0, gy - h, W0, h * 0.18);
  }
  ozSky(W0, gy);
  g.restore();
}
function ozGround() {
  for (const [a, b] of L.ground) {
    g.save();
    g.beginPath();
    g.rect(a, GY - 8, b - a, 600);
    g.clip();
    if (!li) {
      const f = OZ.d_floor,
        st = OZ.d_stone;
      if (f.width && st.width) {
        for (let x = 0; x < b; x += 300) for (let y = GY + 14; y < GY + 300; y += 80) pic(st, x, y, 301, 81);
        for (let x = 0; x < b; x += 300) pic(f, x, GY - 2, 301, 20);
        const q = g.createLinearGradient(0, GY + 18, 0, GY + 150);
        q.addColorStop(0, '#2a153000');
        q.addColorStop(1, '#2a1530cc');
        g.fillStyle = q;
        g.fillRect(a, GY + 18, b - a, 300);
      }
      g.restore();
      ozTerrace(a, b);
      continue;
    }
    if (li === 2) {
      const f = OZ.r_floor,
        win = OZ.r_window;
      g.fillStyle = '#1d1a3a';
      g.fillRect(a, GY + 60, b - a, 300);
      if (win.width) for (let x = a + 12; x < b - 20; x += 96) for (let y = GY + 70; y < GY + 260; y += 70) pic(win, x, y, 76, 58);
      if (f.width) for (let x = a; x < b; x += 200) pic(f, x, GY - 3, 201, 66);
      g.fillStyle = '#14104255';
      g.fillRect(a, GY - 3, b - a, 300);
      g.restore();
      ozRoof(a, b);
      continue;
    }
    const im = OZ.ground;
    if (im.width) {
      const sy = im.height * 0.55,
        sh = im.height * 0.37;
      for (let r = 0; r < 16; r++)
        for (let x = a - (r % 2) * 105; x < b; x += 210)
          pic(im, 8, sy, im.width - 16, sh, x, GY + 34 + r * 14, 211, 15);
      const q = g.createLinearGradient(0, GY + 40, 0, GY + 220);
      q.addColorStop(0, '#3a150000');
      q.addColorStop(1, '#2a0e10cc');
      box(q, a, GY + 40, b - a, 500);
    }
    for (let x = a; x < b; x += 210) pic(OZ.ground, x, GY - 3, 211, 40);
    g.restore();
    for (let x = a + 90, i = 0; x < b - 60; x += 260, i++) {
      if (i % 3 === 0) {
        pic(OZ.chair, x - 30, GY - 36, 38, 36);
        pic(OZ.table, x + 10, GY - 34, 28, 34);
      } else if (i % 3 === 1) {
        glow(x, GY - 34, 34 + Math.sin(t * 3 + i) * 4, '#ffc45a77');
        pic(OZ.lamp, x - 12, GY - 42, 26, 42);
      }
    }
  }
}
function ozCastle() {
  const e = L.boss ? 740 : L.end + 60,
    O = '#4a2030';
  const R = (c, x, y, w, h) => {
    box(O, x - 2, y - 2, w + 4, h + 4);
    box(c, x, y, w, h);
  };
  const poly = (c, p) => {
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = c;
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = O;
    g.stroke();
  };
  const arch = (c, x, y, w, h) => {
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x, y + w / 2);
    g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    g.lineTo(x + w, y + h);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = O;
    g.stroke();
  };
  g.save();
  g.translate(e, GY);
  smooth(() => {
    glow(0, -100, 170 + Math.sin(t * 2) * 10, '#ffb04a55');
    for (const q of [-1, 1]) {
      const x = q * 80;
      R('#f0cfa8', x - 24, -132, 48, 132);
      for (let y = -120; y < -6; y += 18)
        for (let k = 0; k < 2; k++) box('#d9a98166', x - 20 + k * 22 + (y % 36 ? 6 : 0), y, 14, 7);
      R('#7a3f2a', x - 28, -142, 56, 10);
      poly('#ff7a1f', [
        [x - 32, -142],
        [x, -200],
        [x + 32, -142],
      ]);
      poly('#ffa445', [
        [x - 18, -142],
        [x, -200],
        [x - 2, -142],
      ]);
      box(O, x - 1, -222, 2, 24);
      poly('#e8404a', [
        [x, -222],
        [x + 20 + Math.sin(t * 5 + q) * 3, -216],
        [x, -209],
      ]);
      for (const y of [-116, -68]) {
        glow(x, y + 14, 22 + Math.sin(t * 3 + y + q) * 4, '#ffd27a77');
        arch('#ffd36a', x - 9, y, 18, 28);
        box(O, x - 1, y + 2, 2, 26);
      }
    }
    R('#8a4a30', -56, -150, 112, 62);
    for (let x = -44; x < 56; x += 16) box('#6e3524', x, -150, 3, 62);
    R('#f6dcc0', -60, -88, 120, 88);
    poly('#ff7a1f', [
      [-66, -150],
      [0, -188],
      [66, -150],
    ]);
    R('#f6dcc0', -62, -92, 124, 8);
    R('#ff8a24', -62, -156, 124, 8);
    glow(0, -40, 44 + Math.sin(t * 2.5) * 6, '#ffd88a88');
    arch('#ffcf6a', -22, -66, 44, 66);
    box(O, -1, -62, 2, 62);
    circle(O, -7, -28, 2.5);
    circle(O, 7, -28, 2.5);
    for (const x of [-48, 32]) {
      arch('#ffd36a', x, -62, 16, 30);
      box(O, x + 7, -60, 2, 28);
      poly('#ff7a1f', [
        [x - 4, -70],
        [x + 20, -70],
        [x + 23, -60],
        [x - 7, -60],
      ]);
    }
    glow(0, -122, 40 + Math.sin(t * 4) * 6, '#ffc45aaa');
    circle('#ffd27a', 0, -122, 24);
    circle('#3a1c14', 0, -122, 20);
    g.direction = 'ltr';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'italic bold 22px Tahoma,sans-serif';
    g.fillStyle = '#fff3d0';
    g.fillText('OZ', 0, -121);
    g.lineWidth = 5;
    g.strokeStyle = O;
    g.beginPath();
    g.arc(17, -198, 9, -1.4, 1.4);
    g.stroke();
    poly('#fff4e6', [
      [-18, -210],
      [18, -210],
      [12, -184],
      [-12, -184],
    ]);
    box('#6b3420', -15, -209, 30, 5);
    for (let i = 0; i < 7; i++) {
      const k = (t * 0.45 + i / 7) % 1;
      g.globalAlpha = (1 - k) * 0.6;
      circle('#fff4e6', Math.sin(k * 7 + i) * 9, -214 - k * 42, 3 + k * 7);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 13; i++) {
      const x = -60 + i * 10,
        y = -84 + Math.sin((i / 12) * Math.PI) * 9;
      g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 4 + i);
      circle('#fff0a8', x, y, 2.2);
    }
    g.globalAlpha = 1;
    for (const x of [-112, 112]) {
      R('#b8603a', x - 9, -16, 18, 16);
      for (const [a, b, r] of [
        [-6, -22, 8],
        [6, -23, 8],
        [0, -31, 9],
      ])
        circle('#4f8a45', x + a, b, r);
    }
  });
  g.restore();
}
function ozSnow() {
  for (let i = 0; i < 22; i++) {
    const x = (((i * 131 + Math.sin(t * 0.7 + i) * 25 - cam * 0.4) % W) + W) % W;
    g.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 2 + i));
    circle('#ffd98a', x, GY - 20 - ((i * 41 + t * 12) % 230), 1.6);
  }
  g.globalAlpha = 1;
}
// bean, cup, mug, chair, table, planter, lamp, machine
function ozMove(f, dt) {
  if ((f.k === 4 || f.k === 1) && f.at > 0.25 && f.at < 0.75) f.x += f.d * (f.k === 4 ? 170 : 110) * dt;
}
const oshot = (x, y, d, v, oz, o) =>
  shots.push({ x, y, v: d * v * DF.s, foe: 1, oz, ic: 1, vy: 0, l: 2.2, ...o });
function ozFoeShot(f) {
  const d = f.d,
    x = f.x + d * 26,
    k = f.k;
  if (k === 0)
    for (let i = 0; i < 3; i++)
      oshot(x - d * i * 14, GY - 30, d, 190 + i * 25, 0, { vy: -90 - i * 50, g: 380 });
  else if (k === 1) oshot(x, GY - 30, d, 230, 1);
  else if (k === 2) oshot(x, GY - 28, d, 290, 2, { boom: 330, l: 1.7 });
  else if (k === 3) oshot(x, GY - 20, d, 210, 3, { vy: -170, g: 420 });
  else if (k === 4) for (const q of [-1, 1]) oshot(f.x, GY - 10, q, 180, 4, { l: 0.8 });
  else if (k === 5)
    for (let i = 0; i < 3; i++) oshot(x, GY - 42 + i * 13, d, 150 + i * 30, 5, { wave: i + 1 });
  else if (k === 6) oshot(x, GY - 52, d, 170, 6, { wave: 0.6 });
  else {
    oshot(x, GY - 22, d, 250, 7);
    for (let i = 0; i < 8; i++)
      parts.push({ x, y: GY - 26, vx: d * (30 + i * 14), vy: -20 - i * 6, l: 0.45, c: '#f4eee8', g: 0 });
  }
  beep(200 + k * 55, 0.1, 0.07);
}
function ozShots(dt) {
  for (const s of shots) {
    if (!s.oz && s.oz !== 0) continue;
    s.age = (s.age || 0) + dt;
    if (s.g) {
      s.vy += s.g * dt;
      s.y += s.vy * dt;
    }
    if (s.boom) s.v -= Math.sign((s.v0 = s.v0 || s.v)) * s.boom * dt;
    if (s.wave) s.y += Math.cos(s.age * 8 + s.wave) * 55 * dt;
    if (s.aim) {
      // تنزل حتى مستوى الأرض ثم تكمل أفقياً فيبقى المدى طويلاً
      s.y = Math.min(GY - 16, s.y + s.vy * dt);
      if ((s.oz === 'ice' || s.oz === 'cup') && s.l < 0.25) {
        Object.assign(s, { oz: s.oz === 'ice' ? 'icehit' : 'splash', v: 0, aim: 0, y: s.y - 10 });
        burst(s.x, s.y, 12);
      }
    }
    if (s.oz === 'chair' && s.l < 0.25) Object.assign(s, { oz: 'chairhit', v: 0, v0: s.v });
    if (s.g && s.y > GY - 6) {
      if (s.oz === 'cup' || s.oz === 'bk' || s.oz === 'paint') {
        Object.assign(s, { oz: 'splash', v: 0, g: 0, y: GY - 18, l: 0.35 });
        burst(s.x, GY - 8, 10);
      } else s.l = 0;
    }
    if ((s.oz === 'roll' || s.oz === 'block') && Math.random() < dt * 25)
      parts.push({
        x: s.x - Math.sign(s.v) * 14,
        y: s.y + 8,
        vx: -s.v * 0.15,
        vy: -30 - Math.random() * 40,
        l: 0.3,
        c: s.oz === 'roll' ? '#f1d9b5' : '#b9a8d8',
        g: 0,
      });
  }
}
function ozShot(s) {
  const o = s.oz,
    v = s.v0 || s.v,
    a = s.age || 0;
  g.save();
  g.translate(s.x, s.y);
  if (typeof o === 'number') {
    g.scale(v < 0 ? -1 : 1, 1);
    if (o === 4) {
      glow(0, 0, 18, '#ffe6c8cc');
      circle('#e9c9a8', -6, 2, 7);
      circle('#fff1de', 5, 0, 9);
    } else {
      if (o === 3 || o === 5) g.rotate(a * (o === 3 ? 11 : 5));
      if (o === 6 || o === 1) glow(0, 0, 24, '#ffb03a99');
      const z = [20, 46, 46, 30, 0, 22, 38, 26][o];
      pic(OZ.proj, o * 120, 0, 120, 120, -z / 2, -z / 2, z, z);
    }
  } else {
    g.scale(v < 0 ? -1 : 1, 1);
    const i = { cup: 0, splash: 1, bean: 2, chair: 3, chairhit: 4, ice: 5, icehit: 6 }[o],
      z = [40, 76, 56, 52, 72, 46, 84][i];
    if (o === 'chair') g.rotate(a * 9);
    if (o === 'cup' || o === 'ice') g.rotate(Math.sin(a * 9) * 0.3);
    pic(OZ.bproj, i * 200, 0, 200, 200, -z / 2, -z / 2, z, z);
  }
  g.restore();
}
function ozFoe(f) {
  const k = f.k,
    atk = f.at > 0,
    n = piano
      ? 0
      : atk
        ? (k === 1 && f.at < 0.6) || (k === 4 && f.at > 0.55)
          ? 4
          : 3
        : Math.floor(t * 8 + f.a) % 3,
    bob = piano ? Math.sin(t * 2) * 1.5 : atk ? 0 : Math.abs(Math.sin(t * 8 + f.a)) * 3;
  g.fillStyle = '#30102855';
  g.beginPath();
  g.ellipse(f.x, GY, 22, 5, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(f.x, GY + 2 - bob);
  g.scale(f.d, 1);
  g.rotate(atk ? Math.sin(f.at * 7) * 0.1 : 0);
  if (f.inv > 0 && Math.floor(t * 16) % 2) g.globalAlpha = 0.4;
  if (atk && f.at < 0.55) glow(0, -30, 42, '#ffd06a66');
  const z = k === 6 ? 96 : 80;
  pic(OZ.foes, n * 200, k * 200, 200, 200, -z / 2, -z + 1, z, z);
  g.restore();
  for (let i = 0; i < DF.hp; i++)
    circle(i < f.hp ? '#ff4f6d' : '#ffffff77', f.x - (DF.hp - 1) * 6 + i * 12, GY - (k === 6 ? 88 : 74), 4);
}
// صف، عدد الفريمات، السرعة، تكرار
const OB = {
  walk: [0, 6, 9, 1], run: [1, 6, 13, 1], jump: [2, 6, 1], idle: [3, 4, 4, 1],
  laugh: [4, 4, 8, 1], angry: [5, 4, 8, 1], sleep: [6, 5, 3], die: [7, 4, 3],
  cup: [8, 6, 11], bean: [9, 7, 12], chair: [10, 5, 9], wave: [11, 4, 7], ice: [12, 7, 11], hurt: [3, 4, 10],
};
// شلال القهوة: يمتد على الأرض من الزعيم حتى مكان البطلة، والأذى من مقدمته فقط
function ozSurge(B, dt) {
  const u = B.surge;
  if (!u) return;
  if (u.len < u.max) {
    u.len = Math.min(u.max, u.len + 380 * DF.s * dt);
    shake = Math.max(shake, 0.1);
    parts.push({ x: u.x + u.d * u.len, y: GY - 20, vx: Math.random() * 100 - 50, vy: -70 - Math.random() * 110, l: 0.4, c: '#b9773f', g: 1 });
  } else u.end += dt;
  const h = u.x + u.d * u.len, q = h - u.d * 55, b = hurtBox();
  if (u.end < 0.25 && B.hp > 0 && b.b > GY - 22 && b.r > Math.min(h, q) && b.l < Math.max(h, q)) hurt(false);
  if (u.end > 1 || B.hp <= 0) B.surge = null;
}
function ozWave(u) {
  const im = OZ.wave;
  if (!u || !im.width) return;
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, (1 - u.end) * 2));
  g.translate(u.x, GY + 6);
  g.scale(u.d, 1);
  const sink = 1 - Math.max(0, u.end - 0.3), head = Math.min(110, u.len);
  for (let o = 0; o < u.len - head; o += 90) {
    const w = Math.min(96, u.len - head - o + 6);
    pic(im, 10, 0, (250 * w) / 96, im.height, o, -34 * sink, w, 34 * sink);
  }
  const hh = (64 + Math.sin(t * 14) * 4) * sink;
  pic(im, 560, 0, 235, im.height, u.len - head, -hh, head + 18, hh);
  g.restore();
}
function ozBoss(dt) {
  const B = boss;
  B.t += dt;
  B.cd -= dt;
  B.inv -= dt;
  B.zz = 0;
  ozSurge(B, dt);
  // يغضب عند تلقي الضرر، بشكل عشوائي وليس مع كل ضربة
  const hit = B.hp < (B.ph ?? B.hp);
  B.ph = B.hp;
  const rage = B.hp <= 7,
    k = (rage ? 1.3 : 1) * DF.s;
  const go = (an, d) => {
      B.an = an;
      B.t = 0;
      B.cd = d;
      B.shot = 0;
    },
    shot = (oz, y, v, o, q = B.f) => oshot(B.x + q * 32, GY + (y - GY) * 0.85, q, v, oz, o);
  // رمية مستقيمة من يد الزعيم باتجاه البطلة
  const aim = (oz, v) => {
    const y = GY - 46,
      time = Math.max(40, Math.abs(p.x - B.x - B.f * 32)) / (v * DF.s);
    oshot(B.x + B.f * 32, y, B.f, v, oz, { aim: 1, vy: Math.max(-240, Math.min(240, (p.y - 24 - y) / time)) });
  };
  if (B.hp <= 0) {
    if (B.an !== 'die') go('die', 2.4);
    if (B.cd < 0) {
      state = 'over';
      score += 500;
      music.pause();
      show('فزتي على مستر بدر! نقاطك: ' + score, 'العبي من جديد');
      $('#credit').hidden = false;
      result(4, true);
      $('#menu').dataset.mode = 'win';
    }
    return;
  }
  if (lives < B.lv && B.an !== 'jump') {
    go('laugh', 1.2);
    for (let i = 0; i < 4; i++) beep(520 - i * 50, 0.09, 0.1);
  }
  B.lv = lives;
  if (hit && ['idle', 'walk', 'run'].includes(B.an) && t - (B.mad || 0) > 4 && Math.random() < 0.4) {
    B.mad = t;
    go('angry', 1);
    sweep(220, 90, 0.3, 0.2, 'sawtooth');
  }
  if (['idle', 'walk', 'run'].includes(B.an)) B.f = p.x < B.x ? -1 : 1;
  if (B.an === 'walk' || B.an === 'run') if (Math.abs(p.x - B.x) > 65)
    B.x += B.f * (B.an === 'run' ? 165 : 75) * Math.min(1, B.t * 4) * dt;
  if (B.an === 'jump') {
    B.x += B.vx * dt;
    B.vy += 1300 * dt;
    B.y = Math.min(GY, B.y + B.vy * dt);
    if (B.y >= GY && B.vy > 0) {
      shake = 0.45;
      sweep(160, 40, 0.4, 0.3, 'sawtooth');
      burst(B.x, GY - 8, 24);
      for (const q of [-1, 1]) shot(4, GY - 10, 200, {}, q);
      go('idle', 0.6);
    }
  }
  if (B.an === 'bean' && !B.shot && B.t > 0.33) {
    B.shot = 1;
    for (let i = 0; i < (rage ? 3 : 2); i++) aim('bean', 310 + i * 65);
    sweep(600, 250, 0.2, 0.15);
  }
  if (B.an === 'cup' && B.shot < (rage ? 2 : 1) && B.t > 0.42 + B.shot * 0.25) {
    B.shot++;
    aim('cup', 370);
    sweep(900, 300, 0.2, 0.15);
  }
  if (B.an === 'chair' && !B.shot && B.t > 0.34) {
    B.shot = 1;
    shot('chair', Math.random() < 0.5 ? GY - 55 : GY - 20, 320, { l: 1.9 });
    sweep(300, 90, 0.3, 0.25, 'sawtooth');
  }
  if (B.an === 'ice' && !B.shot && B.t > 0.55) {
    B.shot = 1;
    aim('ice', 390);
    sweep(800, 260, 0.25, 0.18);
  }
  if (B.an === 'wave' && !B.shot && B.t > 0.45) {
    B.shot = 1;
    const x = B.x + B.f * 45;
    B.surge = { x, d: B.f, len: 0, end: 0, max: Math.max(110, (p.x - x) * B.f + 15) };
    shake = 0.35;
    sweep(180, 60, 0.6, 0.25, 'sawtooth');
  }
  if (B.cd < 0 && B.an !== 'jump') {
    const list = ['jump', 'bean', 'cup', 'chair', 'wave', 'ice', 'walk', 'run', 'laugh'].filter(
        (a) => a !== B.last && (a !== 'laugh' || Math.random() < 0.4),
      ),
      a = ['idle', 'angry', 'laugh'].includes(B.an) ? list[(Math.random() * list.length) | 0] : 'idle';
    B.f = p.x < B.x ? -1 : 1;
    if (a === 'idle') go(a, 0.6 / k);
    else {
      B.last = a;
      go(a, { jump: 2, bean: 0.9, cup: 0.9, chair: 0.9, wave: 1.8, ice: 1, walk: 0.9, run: 0.7, laugh: 1 }[a]);
      if (a === 'jump') {
        B.vy = -500;
        B.vx = (p.x - B.x) * 1.15;
      }
    }
  }
  // يبقى داخل الخريطة وداخل الشاشة الظاهرة
  B.x = Math.max(Math.max(60, cam + 48), Math.min(Math.min(840, cam + W - 48), B.x));
  const b = hurtBox();
  if (b.r > B.x - 18 && b.l < B.x + 18 && b.b > B.y - 72 && b.t < B.y) hurt(false);
}
function ozBossDraw() {
  const B = boss,
    a = piano ? 'sleep' : B.an,
    [r, n, fps, loop] = OB[a] || OB.idle;
  if (piano) B.zz = B.zz || t;
  else B.zz = 0;
  const i = Math.floor((piano ? t - B.zz : B.t) * fps);
  let c = loop ? i % n : Math.min(i, n - 1);
  if (piano && i >= 4) c = 3 + (Math.floor(t * 1.2) % 2);
  if (a === 'jump') c = B.y >= GY && B.t < 0.15 ? 0 : B.vy < -250 ? 1 : B.vy < 0 ? 2 : B.vy < 300 ? 3 : 4;
  ozWave(B.surge);
  g.fillStyle = '#30102866';
  g.beginPath();
  g.ellipse(B.x, GY, 27, 6, 0, 0, 7);
  g.fill();
  g.save();
  const bob = a === 'walk' || a === 'run' ? Math.abs(Math.sin((B.t * fps * Math.PI) / 3)) * 2.5 : 0;
  g.translate(B.x, B.y + 3 - bob - (a === 'laugh' ? Math.abs(Math.sin(t * 14)) * 4 : 0));
  g.scale(B.f, a === 'idle' ? 1 + Math.sin(t * 3) * 0.02 : 1);
  if (B.inv > 0 && Math.floor(t * 14) % 2) g.globalAlpha = 0.5;
  if (B.hp <= 7 && B.hp > 0 && !piano) glow(0, -40, 52 + Math.sin(t * 9) * 6, '#ff5a4e66');
  pic(OZ.boss, c * 240, r * 190, 240, 190, -86, -133, 172, 137);
  g.restore();
  if (a === 'laugh') {
    g.textAlign = 'center';
    g.font = 'bold 18px Tahoma';
    g.lineWidth = 4;
    g.strokeStyle = '#4a1c30';
    g.fillStyle = '#ffe08a';
    g.strokeText('ههههه!', B.x, B.y - 106);
    g.fillText('ههههه!', B.x, B.y - 106);
  }
}
function ozHud() {
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  const y = H > W ? 126 : 80;
  g.textAlign = 'center';
  g.direction = 'rtl';
  g.font = 'bold 18px Tahoma,sans-serif';
  g.lineWidth = 4;
  g.strokeStyle = '#4a1c30';
  g.fillStyle = '#fff';
  g.strokeText('مستر بدر', W / 2, y - 20);
  g.fillText('مستر بدر', W / 2, y - 20);
  round('#4a1c30cc', W / 2 - 90, y - 13, 180, 44);
  for (let i = 0; i < 15; i++) {
    g.globalAlpha = i < boss.hp ? 1 : 0.22;
    heart(W / 2 - 70 + (i % 8) * 20, y - 1 + ((i / 8) | 0) * 19, 6.5);
  }
  g.globalAlpha = 1;
}
function ozCoffee() {
  const y = GY + 14,
    q = g.createLinearGradient(0, y, 0, y + 100);
  ['#c98a52', '#8a4f2a', '#4a2412', '#2a130a'].forEach((c, i) => q.addColorStop(i / 3, c));
  const wave = (c, d, sp, amp) => {
    g.beginPath();
    g.moveTo(0, H + 400);
    for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, y + d + Math.sin((x + cam) * 0.045 + t * sp) * amp);
    g.lineTo(W + 12, H + 400);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  };
  wave('#e8c08f', -3, 2.2, 3.5);
  wave(q, 2, 2.2, 3.5);
  wave('#7a421f66', 22, -1.6, 4);
  for (let i = 0; i < 34; i++) {
    const x = (((i * 71 - cam + t * 14) % W) + W) % W,
      k = (t * 0.5 + i * 0.37) % 1;
    g.globalAlpha = 1 - k;
    circle('#f3d7ac', x, y + 20 - k * 13, 1.2 + (i % 3));
  }
  for (let i = 0; i < 16; i++) {
    const x = (((i * 127 - cam) % W) + W) % W,
      k = (t * 0.3 + i * 0.23) % 1;
    g.globalAlpha = (1 - k) * 0.3;
    circle('#fff4e6', x + Math.sin(k * 6 + i) * 6, y - 4 - k * 36, 3 + k * 6);
  }
  g.globalAlpha = 1;
}

function ozLamp(x, y) {
  if (GY - y < 75) return;
  const s = Math.sin(t * 1.6 + x) * 0.04;
  g.save();
  g.translate(x, y);
  g.rotate(s);
  glow(0, 42, 36 + Math.sin(t * 3 + x) * 3, '#ffc45a77');
  box('#3a2030', -1, -2, 2, 12);
  pic(OZ.hang, -14, 8, 30, 40);
  g.restore();
}
