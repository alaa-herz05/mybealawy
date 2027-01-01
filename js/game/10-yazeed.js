// شخصية Yazeed: الحركات، رمي أحجار الشطرنج، وقدرة ملك الساحة
const YIM = Object.assign(new Image(), { src: 'assets/images/characters/yazeed.png' });
// كل فريم: [س، ص، عرض، ارتفاع، مرساة س، مرساة القدم]
const YF = {"stand":[[0,0,139,285,75,285],[141,0,133,271,64,271],[276,0,132,271,64,271],[410,0,144,285,70,285]],"walk":[[556,0,141,268,68,268],[699,0,140,263,71,263],[841,0,136,258,68,258],[979,0,137,264,69,264],[1118,0,139,269,72,269]],"run":[[1259,0,168,223,95,223],[1429,0,167,238,108,238],[0,287,148,237,85,237],[150,287,171,234,107,234],[323,287,172,241,105,241]],"jump":[[497,287,158,244,88,244],[657,287,130,223,65,223],[789,287,140,209,68,209],[931,287,129,212,57,212],[1062,287,163,201,87,201]],"slide":[[1227,287,154,241,85,241],[1383,287,192,194,110,194],[0,533,190,110,111,110]],"bend":[[192,533,135,236,66,236],[329,533,138,189,70,189],[469,533,141,194,74,194]],"chess":[[612,533,144,241,73,241],[758,533,173,239,85,239],[933,533,144,242,74,242]],"toss":[[1079,533,194,264,115,264],[1275,533,194,257,114,257],[0,799,184,253,94,253],[186,799,335,257,115,257],[523,799,244,256,100,256],[769,799,185,239,100,239],[956,799,315,263,120,263]],"ult":[[1273,799,235,246,105,246],[0,1064,332,248,102,248],[334,1064,274,244,87,244],[610,1064,265,203,90,203],[877,1064,276,266,134,266],[1155,1064,291,241,131,241],[0,1332,293,235,146,235],[295,1332,288,247,146,247],[585,1332,125,239,58,239]],"pc":[[712,1332,59,83,29,83],[773,1332,75,78,37,78],[850,1332,79,98,39,98]],"king":[[931,1332,58,113,29,113]],"board":[[991,1332,177,127,88,127]],"boom":[[1170,1332,344,244,172,244]]};
const YK = 0.245, YKA = 0.261, YKU = 0.3, ULT = 2.6,
  YFADE = 0.09, YCD = 10;
let UL = null, yzN = 0, yzPrev = null, yzCur = null, yzAt = 0;
const YZI = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="#fff" stroke="#2a1670" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const YZ_PAWN = YZI('M12 2a3.5 3.5 0 0 1 2 6.4L16 10h-2c0 4 1 6 3 8H7c2-2 3-4 3-8H8l2-1.6A3.5 3.5 0 0 1 12 2zM5 19h14v3H5z') + '<br>أحجار';
const YZ_KING = YZI('M11 1h2v2h2v2h-2v2c3-2 8 0 7 4l-3 7H7l-3-7c-1-4 4-6 7-4V5H9V3h2zM5 19h14v3H5z') + '<br>ملك الساحة';
function yspr(b, x, y, k, d = 1, a = 1, rot = 0) {
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);
  g.scale(d, 1);
  g.rotate(rot);
  g.drawImage(YIM, b[0], b[1], b[2], b[3], -b[4] * k, -b[5] * k, b[2] * k, b[3] * k);
  g.restore();
}
function yzPiece(i, x, y, v) {
  shots.push({ x, y, v, chess: i, born: t });
}
function yzThrow() {
  yzN++;
  const y = p.y - (p.crouch ? 22 : 36), x = p.x + p.f * 24;
  // كل رمية رابعة: وابل من ثلاثة أحجار
  if (yzN % 4 === 0) {
    [0, 1, 2].forEach((i) => yzPiece(i, x - p.f * i * 18, y - 14 + i * 12, p.f * (470 - i * 25)));
    shake = 0.2;
    burst(x, y, 10);
    sweep(300, 900, 0.22, 0.2, 'sawtooth');
  } else {
    yzPiece((Math.random() * 3) | 0, x, y, p.f * 440);
    beep(520 + Math.random() * 300, 0.1, 0.08, 'triangle');
  }
}
function yzUlt() {
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  stopPiano();
  scd = YCD;
  spT = ULT;
  UL = { a: 0, d: p.f, x: p.x, y: p.y, k: [], fx: [], n: 0, bossHits: 0, acHits: 0 };
  sweep(220, 880, 0.6, 0.2, 'triangle');
}
const NK = 16;
const yzBoss = () => boss && boss.hp > 0;
const yzAC = () => world === 4 && li === 3 && AC;
// أهداف حية وظاهرة على الشاشة
function yzTargets() {
  const seen = (x) => x > cam - 20 && x < cam + W + 20;
  const a = foes.filter((f) => !f.dead && seen(f.x + (f.dx || 0))).map((f) => ({ f, pos: () => [f.x + (f.dx || 0), f.y] }));
  if (yzBoss() && UL.bossHits < 3) a.unshift({ boss: 1, pos: () => [boss.x, boss.y - 40] });
  if (yzAC() && UL.acHits < 3) a.unshift({ ac: 1, pos: () => [AC.x, GY - 40] });
  return a;
}
function yzLaunch(i) {
  const list = yzTargets(), tg = list.length ? list[i % list.length] : null,
    gx = UL.x + UL.d * (90 + ((i * 97) % 360));
  const x0 = UL.x - UL.d * (14 + (i % 3) * 12), y0 = UL.y - 80 - (i % 4) * 14;
  UL.k.push({ tg, x0, y0, x: x0, y: y0, cx: x0 + UL.d * ((i % 5) * 28 - 20), cy: y0 - 110 - (i % 3) * 30, end: tg ? tg.pos() : [gx, UL.y - 8], q: 0, trail: [] });
  beep(420 + i * 45, 0.08, 0.05, 'square');
}
function yzImpact(m) {
  const [x, y] = m.end, tg = m.tg;
  UL.fx.push({ x, y, t: 0 });
  shake = Math.max(shake, 0.22);
  sweep(260, 60, 0.18, 0.16, 'sawtooth');
  burst(x, y, 8);
  const near = (q) => Math.abs(q - x) < 34;
  for (const f of foes)
    if (!f.dead && near(f.x + (f.dx || 0)) && Math.abs(f.y - y) < 60) {
      if (world === 4) ringHit(f, 2, UL.d);
      else if (world === 1) dwarfHit(f, 2, UL.d);
      else { f.dead = 1; score += 50; }
    }
  for (const o of shots) if (o.foe && near(o.x)) o.dead = 1;
  if (world === 1) haz = haz.filter((q) => !near(q.x));
  if (tg?.ac && yzAC() && UL.acHits < 3) { UL.acHits++; acBossHit(2, UL.d); }
  if (tg?.boss && yzBoss() && UL.bossHits < 3) {
    UL.bossHits++;
    boss.hp = Math.max(0, boss.hp - 2);
    Object.assign(boss, { inv: 0.5, an: 'hurt', t: 0, cd: 0.4, y: GY });
    score += 100;
  }
}
function yzStep(dt) {
  $('#pad .power').style.setProperty('--c', `${Math.round((1 - scd / YCD) * 100)}%`);
  if (throwT > 0 || UL) idle = 0;
  if (!UL) return;
  UL.a += dt;
  if (spT <= 0 || (UL.a < 0.5 && p.hurt > 0)) {
    spT = 0;
    return void (UL = null);
  }
  p.inv = Math.max(p.inv, 0.1);
  p.vx *= 0.8;
  while (UL.n < NK && UL.a > 0.55 + UL.n * 0.07) yzLaunch(UL.n++);
  for (const m of UL.k) {
    if (m.q >= 1) continue;
    // يلاحق الهدف ما دام حياً
    if (m.tg && !m.tg.f?.dead && !(m.tg.boss && !yzBoss()) && !(m.tg.ac && !yzAC())) m.end = m.tg.pos();
    m.q = Math.min(1, m.q + dt / 0.62);
    const e = m.q * m.q * (1.6 - 0.6 * m.q), u = 1 - e;
    m.trail.push([m.x, m.y]);
    if (m.trail.length > 9) m.trail.shift();
    m.x = u * u * m.x0 + 2 * u * e * m.cx + e * e * m.end[0];
    m.y = u * u * m.y0 + 2 * u * e * m.cy + e * e * m.end[1];
    if (m.q >= 1) yzImpact(m);
  }
  for (const q of UL.fx) q.t += dt;
}
function yzFx() {
  if (!UL || !YIM.naturalWidth) return;
  const { a, x, y } = UL;
  g.save();
  g.globalAlpha = Math.min(1, a * 4, spT * 3);
  const base = g.globalAlpha;
  const n = Math.min(12, Math.floor(a * 26));
  for (let i = -n; i <= n; i++)
    for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) & 1 ? '#6a4dff88' : '#ffffff77';
      g.fillRect(x + i * 22 - 11, y + j * 6 - 3, 22, 6);
    }
  g.lineCap = 'round';
  for (const m of UL.k) {
    if (m.q >= 1) continue;
    let [px, py] = m.trail[0] || [m.x, m.y];
    m.trail.forEach(([tx, ty], i) => {
      g.strokeStyle = i > 5 ? '#ffffffcc' : '#8f7bff99';
      g.lineWidth = 1 + i * 0.8;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(tx, ty);
      g.stroke();
      [px, py] = [tx, ty];
    });
    const rot = Math.atan2(m.y - py, m.x - px) + Math.PI / 2, b = YF.king[0], k = 34 / b[3];
    g.save();
    g.translate(m.x, m.y);
    g.rotate(rot);
    g.drawImage(YIM, b[0], b[1], b[2], b[3], (-b[2] * k) / 2, -17, b[2] * k, 34);
    g.restore();
  }
  for (const q of UL.fx) {
    const k = q.t / 0.35;
    if (k >= 1) continue;
    g.globalAlpha = base * (1 - k);
    circle('#ffffff', q.x, q.y, 12 * (1 - k));
    g.strokeStyle = '#b9a8ff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(q.x, q.y, 6 + k * 30, 0, 7);
    g.stroke();
    for (let i = 0; i < 8; i++) {
      const an = i * 0.785;
      circle(i & 1 ? '#fff' : '#8f7bff', q.x + Math.cos(an) * k * 38, q.y + Math.sin(an) * k * 30, 3);
    }
  }
  g.globalAlpha = base;
  if (a < 1.5) {
    g.font = 'bold 22px Tahoma,sans-serif';
    g.textAlign = 'center';
    g.direction = 'rtl';
    g.lineWidth = 5;
    g.strokeStyle = '#1c0a52';
    g.fillStyle = '#e4dcff';
    g.strokeText('♔ ملك الساحة ♔', Math.max(x, cam + 90), y - 112);
    g.fillText('♔ ملك الساحة ♔', Math.max(x, cam + 90), y - 112);
  }
  g.restore();
}
function yzShot(s) {
  if (!YIM.naturalWidth) return;
  const d = Math.sign(s.v), age = t - s.born;
  for (let i = 1; i < 6; i++) {
    g.globalAlpha = 1 - i / 6;
    circle(i & 1 ? '#8f7bff' : '#ffffff', s.x - d * i * 10, s.y + Math.sin(age * 20 - i) * 3, 4 - i * 0.55);
  }
  g.globalAlpha = 1;
  const b = YF.pc[s.chess], k = 26 / b[3];
  g.save();
  g.translate(s.x, s.y);
  g.rotate(age * 12 * d);
  g.drawImage(YIM, b[0], b[1], b[2], b[3], (-b[2] * k) / 2, -13, b[2] * k, 26);
  g.restore();
}
function drawYazeed() {
  if (!YIM.naturalWidth) return;
  const v = Math.abs(p.vx),
    off = L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d || 0;
  let b, k = YK, bob = 0, lean = 0, sq = 0;
  if (UL) {
    const a = UL.a, U = YF.ult;
    b = U[a < 0.18 ? 0 : a < 0.36 ? 1 : a < 0.55 ? 2 : a < 1.0 ? 3 : a < 1.7 ? 4 : a < 2.0 ? 6 : a < 2.3 ? 7 : 8];
    k = YKU;
  } else if (p.hurt > 0 || state === 'dying') {
    b = YF.slide[1];
    lean = -0.18;
  } else if (p.sl > 0 || (p.crouch && v > 110)) {
    b = YF.slide[v > 220 ? 2 : v > 130 ? 1 : 0];
  } else if (p.crouch) {
    b = YF.bend[v > 15 ? 1 + (Math.floor((p.dist || 0) / 16) & 1) : 2];
  } else if (throwT > 0) {
    b = YF.toss[yzN % 4 === 3 && throwT < 0.18 ? 6 : Math.min(5, Math.floor((0.4 - throwT) / 0.067))];
    k = YKA;
  } else if (!p.on) {
    b = YF.jump[p.vy < 90 ? 2 : 1];
    sq = Math.max(-0.05, Math.min(0.07, -p.vy / 6000));
  } else if (landT > 0) {
    b = YF.jump[landT > 0.07 ? 3 : 4];
    sq = -landT * 0.5;
  } else if (v > 20) {
    const run = v > 190, f = run ? YF.run : YF.walk, ph = (p.dist || 0) / (run ? 21 : 14);
    b = f[Math.floor(ph) % f.length];
    bob = -Math.abs(Math.sin(ph * Math.PI)) * (run ? 2.4 : 1.2);
    lean = run ? 0.05 : 0;
  } else if (p.an === 'win') {
    b = YF.stand[3];
    bob = -Math.abs(Math.sin(t * 5)) * 2;
  } else if (idle > 1.2) {
    // يجلس ويلعب: تفكير ← نقلة ← تفكير ← فرحة
    const c = (idle - 1.45) % 6;
    if (idle < 1.45) b = YF.bend[0];
    else {
      const m = c < 2 ? 0 : c < 3.4 ? 1 : c < 4.8 ? 0 : 2;
      b = YF.chess[m];
      sq = Math.sin(t * 2.4) * 0.012;
      if (m === 2) bob = -Math.abs(Math.sin(t * 7)) * 3;
    }
  } else {
    const c = t % 6;
    b = YF.stand[c < 3 ? 0 : c < 3.2 ? 1 : c < 4.8 ? 2 : c < 5.4 ? 3 : 0];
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
  if (b !== yzCur) {
    yzPrev = yzCur;
    yzCur = b;
    yzAt = t;
  }
  // تلاشي قصير بين وضعيات القدرة والجلوس
  const mix = Math.min(1, (t - yzAt) / YFADE);
  if ((UL || idle > 1.2) && yzPrev && mix < 1) yspr(yzPrev, 0, bob, k, p.f, 1 - mix);
  yspr(b, 0, bob, k, p.f, 1, 0);
  if (!UL && p.on && idle > 1.45) yzChessFx((idle - 1.45) % 6);
  g.restore();
}
// حركة القطعة على الرقعة، فقاعة التفكير، ونجوم الفوز
function yzChessFx(c) {
  if (c >= 2 && c < 3.4) {
    const q = Math.min(1, (c - 2.2) / 0.9), e = Math.max(0, q), b = YF.pc[1];
    g.drawImage(YIM, b[0], b[1], b[2], b[3], p.f * (-12 + 26 * e) - 5, -22 - Math.sin(e * Math.PI) * 18, 10, 14);
  } else if (c >= 4.8) {
    for (let i = 0; i < 5; i++) {
      const q = (c * 1.6 + i * 0.2) % 1;
      g.globalAlpha = 1 - q;
      circle(i & 1 ? '#ffd94f' : '#fff', Math.cos(i * 1.4) * (16 + q * 20), -55 - q * 24, 2.5);
    }
    g.globalAlpha = 1;
  } else {
    for (let i = 0; i < 2; i++) circle('#fff', p.f * (18 + i * 6), -58 - i * 7, 2 + i);
    circle('#fff', p.f * 36, -80, 11);
    const b = YF.pc[Math.floor(c) % 3];
    g.drawImage(YIM, b[0], b[1], b[2], b[3], p.f * 36 - 6, -88, 12, 16);
  }
}
