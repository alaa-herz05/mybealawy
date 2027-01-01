// شخصية JoJo: الحركات، رمي الورد، وانفجار الورد
const JIM = Object.assign(new Image(), { src: 'assets/images/characters/jojo.png' });
// كل فريم: [س، ص، عرض، ارتفاع، منتصف الرأس]
const JF = {"stand":[[961,310,129,270,63],[1361,310,129,268,63],[0,592,125,268,61],[1092,310,124,269,61]],"walk":[[409,592,135,263,69],[702,592,130,259,67],[127,592,137,265,69],[266,592,141,265,76]],"run":[[1143,592,158,252,91],[699,862,157,244,91],[976,592,165,256,100],[546,592,154,262,89]],"jump":[[834,592,140,258,75],[236,1114,171,222,92],[409,1114,181,222,115],[805,1114,162,200,89]],"slide":[[1218,310,141,269,75],[1303,592,179,250,111],[592,1114,211,209,104]],"wave":[[0,310,163,280,74],[165,310,159,277,83],[518,310,159,274,94],[326,310,190,275,88]],"toss":[[400,862,146,249,79],[548,862,149,245,81],[0,862,204,250,90],[206,862,192,250,74]],"cast":[[1351,862,239,231,78],[0,1114,234,230,92],[1102,862,247,235,88],[858,862,242,236,94],[679,310,280,272,85],[1278,0,192,286,110]],"rose":[[969,1114,108,96,54],[1079,1114,98,96,49],[1179,1114,92,96,46],[1273,1114,106,96,53]],"wavefx":[[0,0,1276,308,638]]};
let jjRose = 0;
// حجم الرأس والطول مثل باقي الشخصيات
const JK = 0.25,
  JKS = 0.265;
function jspr(b, x, y, k, d = 1) {
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.drawImage(JIM, b[0], b[1], b[2], b[3], -b[4] * k, -b[3] * k, b[2] * k, b[3] * k);
  g.restore();
}
function jojoThrow() {
  // لون جديد كل مرة بدون تكرار
  jjRose = (jjRose + 1 + Math.floor(Math.random() * 3)) % 4;
  shots.push({ x: p.x + p.f * 24, y: p.y - (p.crouch ? 22 : 36), v: p.f * 430, rose: jjRose, born: t });
  beep(700 + jjRose * 120, 0.12, 0.08, 'triangle');
}
function jojoBurst() {
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  stopPiano();
  scd = 8;
  spT = 1.1;
  p.cast = 0;
  sweep(260, 1200, 0.5, 0.2, 'triangle');
}
// يُطلق الانفجار في منتصف حركة الإلقاء
function jojoStep(dt) {
  if (p.cast === undefined) return;
  p.cast += dt;
  if (p.hurt > 0) p.cast = undefined;
  else if (p.cast >= 0.55) {
    p.cast = undefined;
    shots.push({ x: p.x + p.f * 50, y: p.y - 32, v: p.f * 300, pump: 1, l: 1.9, hits: new Set(), rose: -1, born: t, x0: p.x + p.f * 50 });
    burst(p.x + p.f * 30, p.y - 32, 22);
    shake = 0.3;
    sweep(1200, 200, 0.6, 0.25, 'sawtooth');
  }
}
function jojoShot(s) {
  if (!JIM.naturalWidth) return;
  const d = Math.sign(s.v),
    age = t - s.born;
  g.save();
  g.imageSmoothingEnabled = true;
  if (s.rose >= 0) {
    for (let i = 1; i < 6; i++) {
      g.globalAlpha = 1 - i / 6;
      circle(['#ff5fae', '#ff2f55', '#fff0f4', '#ffd23f'][s.rose], s.x - d * i * 11, s.y + Math.sin(age * 22 - i) * 5, 3.5 - i * 0.45);
    }
    g.globalAlpha = 1;
    g.translate(s.x, s.y);
    g.rotate(age * 11 * d);
    const b = JF.rose[s.rose];
    g.drawImage(JIM, b[0], b[1], b[2], b[3], -11, -11, 22, 22);
  } else {
    // موجة الورد: تكبر وتتموج ومعها ورود تدور حولها
    const b = JF.wavefx[0],
      grow = Math.min(1, age * 3.5),
      len = Math.min(250, Math.abs(s.x - s.x0) + 40),
      h = 78 * (0.5 + grow * 0.5);
    g.globalAlpha = Math.min(1, s.l * 3);
    g.translate(s.x, s.y);
    g.scale(d, 1);
    const n = 14;
    for (let i = 0; i < n; i++) {
      const w = b[2] / n,
        dy = Math.sin(age * 12 - i * 0.6) * 5;
      g.drawImage(JIM, b[0] + i * w, b[1], w, b[3], -len + 40 + (i * len) / n, -h / 2 + dy, len / n + 1, h);
    }
    for (let i = 0; i < 9; i++) {
      const a = age * 7 + i * 0.7,
        r = JF.rose[i % 4],
        z = 12 + (i % 3) * 4;
      g.save();
      g.translate(40 - ((i * 29 + age * 60) % (len + 1)), Math.sin(a) * h * 0.55);
      g.rotate(a);
      g.drawImage(JIM, r[0], r[1], r[2], r[3], -z / 2, -z / 2, z, z);
      g.restore();
    }
    if (Math.random() < 0.6)
      parts.push({ x: s.x - d * Math.random() * len, y: s.y + (Math.random() - 0.5) * h, vx: -d * 40, vy: 30, l: 0.5, c: '#ff4f8b', g: 1 });
  }
  g.restore();
}
function drawJojo() {
  if (!JIM.naturalWidth) return drawStill(0);
  const v = Math.abs(p.vx),
    lp = (a, fps) => a[Math.floor(t * fps) % a.length],
    off = L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d || 0;
  let b,
    k = JK,
    bob = 0,
    lean = 0,
    sq = 0;
  if (p.cast !== undefined || spT > 0) {
    const c = 1.1 - spT;
    b = JF.cast[c < 0.55 ? Math.min(3, Math.floor(c / 0.14)) : c < 0.75 ? 4 : 5];
    k = JKS;
    bob = -Math.sin(Math.min(1, c / 1.1) * Math.PI) * 5;
  } else if (p.hurt > 0 || state === 'dying') {
    b = JF.slide[1];
    lean = -0.18;
  } else if (p.sl > 0 || p.crouch) {
    b = JF.slide[v > 120 ? 2 : v > 30 ? 1 : 0];
    if (v <= 30) b = JF.jump[3];
  } else if (throwT > 0) {
    b = JF.toss[Math.min(3, Math.floor((0.4 - throwT) / 0.1))];
    k = JKS;
  } else if (!p.on) {
    b = p.vy < 90 ? JF.jump[1] : JF.jump[0];
    sq = Math.max(-0.05, Math.min(0.07, -p.vy / 6000));
    lean = v > 60 ? 0.06 : 0;
  } else if (landT > 0) {
    b = JF.jump[landT > 0.07 ? 3 : 2];
    sq = -landT * 0.5;
  } else if (v > 20) {
    const run = v > 190,
      a = run ? JF.run : JF.walk,
      ph = (p.dist || 0) / (run ? 23 : 17);
    b = a[Math.floor(ph) % 4];
    bob = -Math.abs(Math.sin(ph * Math.PI)) * (run ? 2.6 : 1.4);
    lean = run ? 0.06 : 0;
  } else if (idle > 3 || p.an === 'win') {
    // تحية بعد الوقوف فترة
    b = lp(JF.wave, 3.2);
    bob = -Math.abs(Math.sin(t * 5)) * 1.5;
  } else {
    // وقوف مع رمشة وتنفس
    const c = t % 5;
    b = JF.stand[c < 3.4 ? 0 : c < 3.6 ? 2 : c < 4.4 ? 1 : 3];
    sq = Math.sin(t * 2.6) * 0.012;
  }
  g.save();
  g.translate(p.x, p.y + off);
  if (p.on) {
    g.fillStyle = '#10102033';
    g.beginPath();
    g.ellipse(0, 0, 14, 3.5, 0, 0, 7);
    g.fill();
  }
  g.rotate(lean * p.f);
  g.scale(1 - sq * 0.6, 1 + sq);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  jspr(b, 0, bob, k, p.f);
  g.restore();
}
