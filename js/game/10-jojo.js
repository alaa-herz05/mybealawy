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
// شلال الورد: يتدفق من يديها، يقوّس لفوق ثم ينسكب على الأرض
let FL = null;
const CAST = 2.5,
  REACH = 640;
function jojoBurst() {
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  stopPiano();
  scd = 8;
  spT = CAST;
  p.cast = 0;
  FL = null;
  sweep(260, 1200, 0.5, 0.2, 'triangle');
}
// مسار الشلال حسب البعد عن اليد
function fallY(x) {
  const k = x / REACH,
    drop = Math.max(0, (k - 0.55) / 0.45);
  return FL.y - Math.sin(Math.min(1, k / 0.7) * Math.PI) * 34 + drop * drop * (p.y - 14 - FL.y) + Math.sin(x * 0.022 - FL.a * 11) * 7 * Math.min(1, x / 90);
}
const fallW = (x) => 9 + 30 * Math.min(1, x / 260);
const jrnd = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function jojoStep(dt) {
  $('#pad .power').style.setProperty('--c', `${Math.round((1 - scd / 8) * 100)}%`);
  if (p.cast !== undefined) {
    p.cast += dt;
    if (p.hurt > 0) p.cast = undefined;
    else if (p.cast >= 0.5) {
      p.cast = undefined;
      FL = { a: 0, d: p.f, x: p.x, y: p.y - 32, head: 0, tail: 0, hits: new Set() };
      shake = 0.35;
      sweep(1200, 200, 0.9, 0.25, 'sawtooth');
    }
  }
  if (!FL) return;
  FL.a += dt;
  if (spT <= 0) return void (FL = null);
  const d = FL.d;
  FL.x = p.x + d * 26;
  FL.y = p.y - 32;
  FL.head = Math.min(REACH, FL.a * 820);
  FL.tail = Math.max(0, (FL.a - 1.45) * 1200);
  const inside = (x) => {
    const r = (x - FL.x) * d;
    return r > FL.tail - 20 && r < FL.head + 20;
  };
  for (const f of foes)
    if (!f.dead && !FL.hits.has(f) && inside(f.x + (f.dx || 0)) && Math.abs(f.y - p.y) < 100) {
      FL.hits.add(f);
      if (world === 4) ringHit(f, 2, d);
      else if (world === 1) dwarfHit(f, 2, d);
      else {
        f.dead = 1;
        score += 50;
      }
      burst(f.x, f.y, 16);
    }
  for (const o of shots) if (o.foe && inside(o.x) && Math.abs(o.y - p.y + 35) < 80) o.dead = 1;
  if (world === 1) haz = haz.filter((q) => !(inside(q.x) && Math.abs(q.y - p.y + 35) < 80));
  if (world === 4 && li === 3 && AC && !FL.hits.has(AC) && inside(AC.x)) {
    FL.hits.add(AC);
    acBossHit(2, d);
  }
  if (boss && boss.hp > 0 && boss.inv <= 0 && !FL.hits.has(boss) && inside(boss.x) && Math.abs(boss.y - p.y) < 110) {
    FL.hits.add(boss);
    boss.hp = Math.max(0, boss.hp - 3);
    boss.inv = 0.9;
    boss.an = 'hurt';
    boss.t = 0;
    boss.cd = 0.4;
    boss.y = GY;
    score += 200;
    shake = 0.4;
    burst(boss.x, boss.y - 45, 26);
  }
}
function jojoRose(i, x, y, z, rot) {
  const r = JF.rose[i % 4];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(JIM, r[0], r[1], r[2], r[3], -z / 2, -z / 2, z, z);
  g.restore();
}
function jojoFall() {
  if (!FL || spT <= 0 || !JIM.naturalWidth) return;
  const { a, d, head, tail } = FL,
    len = head - tail;
  if (len < 4) return;
  const X = (x) => FL.x + d * x;
  g.save();
  g.globalAlpha = Math.min(1, spT * 3);
  const base = g.globalAlpha;
  // طبقات الماء الوردي
  for (const [c, m] of [['#ff9ccb55', 1.35], ['#ff5fa888', 0.95], ['#ffd0e6aa', 0.45]]) {
    g.fillStyle = c;
    g.beginPath();
    const edge = (i, s) => {
      const x = tail + (len * i) / 30,
        w = fallW(x) * m * (1 + 0.16 * Math.sin(x * 0.05 - a * 16 + s * 2)) * Math.min(1, (head - x) / 40 + 0.35);
      g.lineTo(X(x), fallY(x) + s * w);
    };
    for (let i = 0; i <= 30; i++) edge(i, -1);
    for (let i = 30; i >= 0; i--) edge(i, 1);
    g.fill();
  }
  // خطوط تدفق بيضاء
  g.strokeStyle = '#ffffffcc';
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const s = tail + ((jrnd(i, 1) * REACH + a * 760) % len),
      o = jrnd(i, 2) * 1.6 - 0.8;
    g.beginPath();
    for (let j = 0; j < 5; j++) {
      const x = Math.max(tail, s - j * 12);
      g.lineTo(X(x), fallY(x) + o * fallW(x));
    }
    g.stroke();
  }
  // مئات الورود تجري مع التيار
  for (let i = 0; i < 120; i++) {
    const x = (jrnd(i, 3) * REACH + a * (330 + jrnd(i, 4) * 230)) % REACH;
    if (x < tail || x > head) continue;
    const z = (9 + jrnd(i, 5) * 15) * (0.55 + 0.45 * Math.min(1, x / 180));
    jojoRose(i, X(x), fallY(x) + (jrnd(i, 6) * 2 - 1) * fallW(x), z, d * (a * (2 + jrnd(i, 7) * 5) + i));
  }
  // رأس الموجة ورشّة الورد عند المصب
  if (tail < head - 30)
    for (let i = 0; i < 34; i++) {
      const q = (a * 2.2 + jrnd(i, 8)) % 1,
        ang = jrnd(i, 9) * Math.PI,
        v = 25 + jrnd(i, 10) * 55,
        x = X(head) + Math.cos(ang) * v * q,
        y = fallY(head) - Math.sin(ang) * v * 1.5 * q + 55 * q * q;
      g.globalAlpha = base * (1 - q);
      if (i % 3) circle(i % 2 ? '#fff' : '#ff4f8b', x, y, 1.5 + jrnd(i, 11) * 2.5);
      else jojoRose(i, x, y, 10 + jrnd(i, 12) * 9, q * 6 + i);
    }
  g.globalAlpha = base;
  for (let i = 0; i < 4; i++) jojoRose(i, X(tail < 5 ? 8 : tail) + Math.cos(a * 9 + i * 1.57) * 12, fallY(tail) + Math.sin(a * 9 + i * 1.57) * 16, 12, a * 6);
  g.restore();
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
    const c = CAST - spT;
    b = JF.cast[c < 0.55 ? Math.min(3, Math.floor(c / 0.14)) : c < 1.9 ? 4 : 5];
    k = JKS;
    bob = -Math.sin(Math.min(1, c / CAST) * Math.PI) * 5;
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
