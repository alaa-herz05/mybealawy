// شخصية miss lujy: الحركات، رمي ورقة الامتحان، وقدرة إعصار الكتب
const LIM = Object.assign(new Image(), { src: 'assets/images/characters/lujy.png' });
const TIM = Object.assign(new Image(), { src: 'assets/images/characters/lujy_tornado.png' });
// كل فريم: [س، ص، عرض، ارتفاع، مرساة س، مرساة القدم]
const LF = {"stand":[[0,0,149,278,69,278],[151,0,147,272,66,272],[300,0,148,268,72,268],[450,0,149,277,74,277]],"walk":[[601,0,143,269,84,269],[746,0,133,261,72,261],[881,0,127,257,66,257],[1010,0,118,250,58,250],[1130,0,109,252,53,252],[1241,0,130,262,55,262]],"run":[[1373,0,147,230,80,230],[1522,0,138,224,81,224],[1662,0,143,222,87,222],[1807,0,131,232,69,232],[0,280,142,229,70,229]],"jump":[[144,280,146,188,84,188],[292,280,137,234,73,234],[431,280,141,189,65,189],[574,280,135,219,70,219],[711,280,132,179,59,179]],"bend":[[845,280,140,233,73,233],[987,280,152,203,79,203],[1141,280,153,198,79,198]],"slide":[[1296,280,195,154,113,154],[1493,280,194,120,107,120]],"exam":[[1689,280,124,195,65,195],[1815,280,126,192,63,192],[0,516,125,191,64,191],[127,516,122,187,62,187],[251,516,124,192,60,192]],"toss":[[377,516,203,371,114,371],[582,516,234,396,144,396],[818,516,248,372,148,372],[1068,516,277,369,152,369],[1347,516,232,371,100,371],[1581,516,218,369,124,369],[1801,516,187,369,102,369]],"paper":[[0,914,89,68,46,68]],"ult":[[91,914,144,265,78,265],[237,914,167,260,85,260],[406,914,190,258,89,258],[598,914,204,277,92,277],[804,914,208,233,104,233],[1014,914,350,245,163,245],[1366,914,297,249,126,249],[1665,914,325,304,138,304],[0,1220,458,279,236,279],[460,1220,618,298,299,298]]};
const LCD = 10, LGO = 1.4, LEND = 3.5, LULT = 3.8, LRANGE = 680;
const LETTERS = 'أبتثجحخدرزسشصضعق';
let LU = null, LP = [], LS = [], ljPrev = null, ljCur = null, ljAt = 0, ljRise = -9;
const LJ_EXAM = YZI('M5 2h10l4 4v16H5zM8 9h8M8 13h8M8 17h5') + '<br>الامتحان';
const LJ_STORM = YZI('M3 3h18l-2 3H5zm3 5h13l-3 3H8zm3 5h7l-3 3h-2zm2 5h3l-2 4z') + '<br>إعصار الكتب';
function lspr(b, x, y, k, d = 1, a = 1) {
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);
  g.scale(d, 1);
  g.drawImage(LIM, b[0], b[1], b[2], b[3], -b[4] * k, -b[5] * k, b[2] * k, b[3] * k);
  g.restore();
}
// القدرة الأولى: ورقة امتحان طويلة المدى (قلب واحد)
function ljThrow() {
  LP.push({ x: p.x + p.f * 22, y: p.y - (p.crouch ? 22 : 38), d: p.f, t: 0, go: 0 });
  sweep(900, 400, 0.15, 0.1, 'triangle');
}
// القدرة الخارقة: إعصار الكتب
function ljUlt() {
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  stopPiano();
  scd = LCD;
  spT = LULT;
  LU = { a: 0, d: p.f, x: p.x, y: p.y, hits: new Set(), sent: false };
  sweep(160, 900, 1.3, 0.18, 'sawtooth');
}
const ljTx = () => LU.x + LU.d * (60 + Math.max(0, LU.a - LGO) * 400);
function ljStep(dt) {
  $('#pad .power').style.setProperty('--c', `${Math.round((1 - scd / LCD) * 100)}%`);
  if (throwT > 0 || LU) idle = 0;
  for (const q of LP) {
    const from = q.x, hits = new Set();
    q.t += dt;
    q.x += q.d * 620 * dt;
    q.go += 620 * dt;
    shHit(from - q.d * 8, q.x + q.d * 12, q.y + 38, 1, q.d, hits);
    if (hits.size) {
      LS.push({ x: q.x, y: q.y - 8, t: 0, ok: Math.random() < 0.6 });
      beep(980, 0.09, 0.09, 'square');
      q.go = LRANGE;
    }
  }
  LP = LP.filter((q) => q.go < LRANGE);
  for (const s of LS) s.t += dt;
  LS = LS.filter((s) => s.t < 0.8);
  if (!LU) return;
  LU.a += dt;
  if (spT <= 0 || (LU.a < LGO && p.hurt > 0)) {
    spT = 0;
    return void (LU = null);
  }
  p.inv = Math.max(p.inv, 0.1);
  p.vx *= 0.7;
  if (LU.a >= LGO) {
    if (!LU.sent) {
      LU.sent = true;
      shake = 0.6;
      sweep(700, 90, 1, 0.3, 'sawtooth');
    }
    if (LU.a < LEND - 0.25) {
      const tx = ljTx(), n = LU.hits.size;
      shHit(tx - 100, tx + 100, LU.y, 3, LU.d, LU.hits);
      shake = Math.max(shake, LU.hits.size > n ? 0.35 : 0.08);
    }
  }
}
function ljText(ch, x, y, size, color, a = 1) {
  g.save();
  g.globalAlpha *= a;
  g.font = `bold ${size}px Tahoma,sans-serif`;
  g.textAlign = 'center';
  g.direction = 'rtl';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.strokeStyle = color;
  g.strokeText(ch, x, y);
  g.fillStyle = '#fff';
  g.fillText(ch, x, y);
  g.restore();
}
// ختم لطيف بوجه: صح أخضر أو خطأ وردي
function ljStamp(ok, x, y, k, a = 1) {
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);
  g.scale(k, k);
  circle('#fff', 0, 0, 13);
  circle(ok ? '#3ccf7a' : '#ff5c85', 0, 0, 11);
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  if (ok) {
    g.moveTo(-6, 0);
    g.lineTo(-1, 5);
    g.lineTo(7, -5);
  } else {
    g.moveTo(-5, -5);
    g.lineTo(5, 5);
    g.moveTo(5, -5);
    g.lineTo(-5, 5);
  }
  g.stroke();
  for (const sx of [-1, 1]) {
    circle('#3a1830', sx * 5, -13, 1.8);
    circle('#ffb3c6', sx * 9, -9, 2);
  }
  g.restore();
}
function ljBook(x, y, s, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.fillStyle = '#f7ead8';
  g.fillRect(-9, -11, 20, 23);
  g.fillStyle = '#6d1f3a';
  g.fillRect(-11, -12, 19, 22);
  g.strokeStyle = '#e8c372';
  g.lineWidth = 1.2;
  g.strokeRect(-8, -9, 13, 16);
  g.beginPath();
  g.moveTo(-1.5, -6);
  g.lineTo(2, -1);
  g.lineTo(-1.5, 4);
  g.lineTo(-5, -1);
  g.closePath();
  g.stroke();
  g.restore();
}
function ljPaper(x, y, s, rot) {
  const b = LF.paper[0], k = s / b[2];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(LIM, b[0], b[1], b[2], b[3], -s / 2, (-b[3] * k) / 2, s, b[3] * k);
  g.restore();
}
// الإعصار: شرائح أفقية تتمايل فيبدو أنه يدور، وحوله كتب وورق وحروف
function ljTornado(tx, ty, k, a, alpha) {
  if (!TIM.naturalWidth || alpha <= 0) return;
  const H0 = 185 * k, W0 = (H0 * TIM.naturalWidth) / TIM.naturalHeight, N = 26, sh = TIM.naturalHeight / N;
  const orbit = (front) => {
    for (let i = 0; i < 18; i++) {
      const an = a * (5 + (i % 3)) + i * 2.1;
      if (Math.sin(an) > 0 !== front) continue;
      const h = ((i * 0.137 + a * 0.22) % 1) * H0, r = (28 + (h / H0) * 105) * k;
      const x = tx + Math.cos(an) * r, y = ty - h + Math.sin(an) * r * 0.18, s = front ? 1 : 0.7;
      if (i % 3 === 0) ljBook(x, y, 0.75 * s * k, an);
      else if (i % 3 === 1) ljPaper(x, y, 22 * s * k, an * 1.3);
      else ljText(LETTERS[i % LETTERS.length], x, y, 20 * s * k, '#ff3f95');
    }
  };
  g.save();
  g.globalAlpha = alpha;
  orbit(false);
  for (const [flip, al, speed] of [[1, 1, 13], [-1, 0.35, -9]]) {
    g.save();
    g.globalAlpha = alpha * al;
    g.translate(tx, 0);
    g.scale(flip, 1);
    for (let i = 0; i < N; i++) {
      const sway = Math.sin(a * speed + i * 0.55) * (3 + (N - i) * 0.3) * k,
        wide = 1 + Math.sin(a * speed * 0.7 - i * 0.4) * 0.05;
      g.drawImage(TIM, 0, i * sh, TIM.naturalWidth, sh, (-W0 * wide) / 2 + sway, ty - H0 + (i * H0) / N, W0 * wide, H0 / N + 0.7);
    }
    g.restore();
  }
  orbit(true);
  g.restore();
}
// هالة الشحن (سوبر ساين): ألسنة طاقة صاعدة وبرق
function ljAura(x, y, q, a) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [color, w, h] of [['#ff2f8f55', 42, 125], ['#ff8fd066', 30, 100], ['#fff2b055', 18, 78]]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x - w * q, y);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, px = x - w * q + u * w * 2 * q, arch = Math.sin(u * Math.PI);
      g.lineTo(px, y - arch * h * q * (i & 1 ? 1.15 + Math.sin(a * 31 + i) * 0.2 : 0.65));
    }
    g.lineTo(x + w * q, y);
    g.fill();
  }
  g.strokeStyle = '#fff8c8';
  g.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    let px = x + Math.sin(a * 23 + i * 9) * 34 * q, py = y - 15 - ((i * 27 + a * 140) % 85);
    g.beginPath();
    g.moveTo(px, py);
    for (let j = 0; j < 4; j++) g.lineTo((px += Math.sin(a * 60 + i + j * 2) * 8), (py -= 8));
    g.stroke();
  }
  g.restore();
}
function ljFx() {
  if (!LIM.naturalWidth) return;
  g.save();
  for (const q of LP) {
    const y = q.y + Math.sin(q.t * 16) * 5;
    g.strokeStyle = '#ffd3e4';
    g.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      g.globalAlpha = 0.75 - Math.abs(i) * 0.3;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(q.x - q.d * 18, y + i * 7);
      g.lineTo(q.x - q.d * (18 + Math.min(q.go, 48)), y + i * 7);
      g.stroke();
    }
    g.globalAlpha = 1;
    ljPaper(q.x, y, 30, Math.sin(q.t * 12) * 0.35);
  }
  for (const s of LS) {
    const k = s.t < 0.15 ? 0.4 + s.t * 7 : 1.45 - Math.min(0.25, s.t - 0.15);
    ljStamp(s.ok, s.x, s.y - s.t * 20, k, Math.min(1, (0.8 - s.t) * 4));
  }
  if (LU) {
    const { a, d, x, y } = LU, base = Math.min(1, a * 4, spT * 2.5);
    g.globalAlpha = base;
    if (a < LGO) {
      const q = Math.min(1, a / 1.1);
      for (let i = 0; i < 14; i++) {
        const an = i * 0.45 + a * (4 + q * 6), r = 70 - q * 30 + (i % 3) * 14;
        ljText(LETTERS[i], x + Math.cos(an) * r, y - 20 - ((i * 13 + a * 70) % 95) + Math.sin(an) * 8, 12 + (i % 3) * 3, '#ff3f95', q);
      }
      if (a > 0.9) ljAura(x, y + 2, Math.min(1, (a - 0.9) * 4), a);
    } else {
      const e = a - LGO, k = Math.min(1, 0.35 + e * 2.2);
      if (e < 0.35) {
        g.strokeStyle = '#fff';
        g.lineWidth = 6 * (1 - e / 0.35);
        g.beginPath();
        g.ellipse(x, y - 30, e * 500, e * 260, 0, 0, 7);
        g.stroke();
      }
      ljTornado(ljTx(), y + 6, k * 1.05, a, base * Math.max(0, Math.min(1, (LEND - a) / 0.4)));
    }
    g.globalAlpha = 1;
    if (a < 1.6) ljText('إعصار الكتب', Math.max(x, cam + 75), y - 122, 23, '#a3145c');
  }
  g.restore();
}
function drawLujy() {
  if (!LIM.naturalWidth) return;
  const v = Math.abs(p.vx),
    off = L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d || 0;
  let b, k = 0.22, bob = 0, lean = 0, sq = 0, fade = false;
  if (LU) {
    const a = LU.a;
    b = LF.ult[a < 0.13 ? 0 : a < 0.26 ? 1 : a < 0.39 ? 2 : a < 0.52 ? 3 : a < 0.65 ? 4 : a < 0.78 ? 5 : a < 0.92 ? 6 : a < LGO ? 9 : a < 1.65 ? 7 : a < LEND - 0.4 ? 8 : 0];
    k = 0.235;
    fade = true;
  } else if (p.hurt > 0 || state === 'dying') {
    b = LF.slide[1];
    lean = -0.18;
  } else if (p.sl > 0 || (p.crouch && v > 110)) {
    const e = p.sl > 0 ? 0.6 - p.sl : 1;
    b = e < 0.08 ? LF.bend[1] : LF.slide[e < 0.35 ? 0 : 1];
    bob = Math.sin(t * 40) * 0.35;
    fade = true;
    ljRise = t;
  } else if (t - ljRise < 0.1 && p.on && !p.crouch && throwT <= 0) {
    b = LF.bend[1];
    fade = true;
  } else if (p.crouch) {
    b = v > 15 ? LF.slide[Math.floor((p.dist || 0) / 18) & 1] : LF.bend[idle > 0.9 ? 2 : 1];
    fade = true;
  } else if (throwT > 0) {
    const q = 0.4 - throwT;
    b = LF.toss[q < 0.06 ? 0 : q < 0.12 ? 1 : q < 0.19 ? 2 : q < 0.28 ? 3 : q < 0.35 ? 4 : 5];
    k = 0.165;
  } else if (!p.on) {
    b = LF.jump[p.vy < 90 ? 2 : 1];
    sq = Math.max(-0.05, Math.min(0.07, -p.vy / 6000));
  } else if (landT > 0) {
    b = LF.jump[landT > 0.07 ? 3 : 4];
    sq = -landT * 0.5;
  } else if (v > 20) {
    const run = v > 190, f = run ? LF.run : LF.walk, ph = (p.dist || 0) / (run ? 20 : 12);
    b = f[Math.floor(ph) % f.length];
    bob = -Math.abs(Math.sin(ph * Math.PI)) * (run ? 2.4 : 1.1);
    lean = run ? 0.04 : 0;
  } else if (p.an === 'win') {
    b = LF.jump[2];
    bob = -Math.abs(Math.sin(t * 5)) * 4;
  } else if (idle > 1.2) {
    // تصليح الامتحانات
    const c = (idle - 1.2) % 6;
    b = LF.exam[c < 3 ? Math.floor(c / 0.3) & 1 : c < 4 ? 2 : c < 5 ? 3 : 4];
    bob = c >= 5 ? -Math.abs(Math.sin(t * 8)) * 2 : 0;
    k = 0.235;
  } else {
    const c = t % 6;
    b = LF.stand[c < 3 ? 0 : c < 4.2 ? 1 : c < 4.5 ? 2 : c < 5.4 ? 3 : 0];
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
  if (b !== ljCur) {
    ljPrev = ljCur;
    ljCur = b;
    ljAt = t;
  }
  const mix = Math.min(1, (t - ljAt) / 0.07);
  if (fade && LU && ljPrev && mix < 1) lspr(ljPrev, 0, bob, k, p.f, 1 - mix);
  lspr(b, 0, bob, k, p.f);
  if (!LU && p.on && !p.crouch && throwT <= 0 && idle > 1.2) {
    // حروف تتطاير وأختام صح وخطأ
    const e = idle - 1.2, c = e % 6;
    for (let i = 0; i < 6; i++) {
      const u = (e * 0.35 + i / 6) % 1;
      ljText(LETTERS[(i + Math.floor(e * 0.35 + i / 6) * 5) % LETTERS.length], (i - 2.5) * 13 + Math.sin(t * 2 + i) * 6, -50 - u * 42, 13, i & 1 ? '#ff3f95' : '#7a4bd6', Math.sin(u * Math.PI));
    }
    if (c >= 3 && c < 4) ljStamp(false, p.f * 30, -52, Math.min(1, (c - 3) * 6));
    else if (c >= 5) ljStamp(true, p.f * 30, -52, Math.min(1.2, (c - 5) * 6));
  }
  g.restore();
}
