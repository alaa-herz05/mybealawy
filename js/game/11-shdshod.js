// شخصية Shdshod: الحركات، فلاش الكاميرا، وقدرة الكروشيه
const SIM = Object.assign(new Image(), { src: 'assets/images/characters/shdshod.png' });
// كل فريم: [س، ص، عرض، ارتفاع، مرساة س، مرساة القدم]
const SF = {"stand":[[0,0,134,291,60,291],[136,0,132,289,61,289],[270,0,120,289,55,289],[392,0,137,291,67,291]],"walk":[[531,0,130,284,63,284],[663,0,134,286,70,286],[799,0,134,283,75,283],[935,0,133,279,74,279],[1070,0,136,283,64,283]],"run":[[1208,0,141,236,85,236],[1351,0,167,250,106,250],[0,293,147,236,87,236],[149,293,149,255,89,255],[300,293,156,250,95,250]],"jump":[[458,293,143,217,85,217],[603,293,133,242,61,242],[738,293,137,214,68,214],[877,293,128,218,67,218],[1007,293,175,202,95,202]],"bend":[[1184,293,141,267,78,267],[1327,293,136,245,69,245],[0,562,233,157,160,157]],"knit":[[235,562,156,238,85,238],[393,562,142,236,68,236],[537,562,194,244,78,244]],"slide":[[0,2036,303,451,168,451],[305,2036,379,414,225,414],[686,2036,449,374,238,374],[1137,2036,455,341,222,341],[0,2489,574,307,274,307]],"cam":[[0,1394,171,311,71,311],[173,1394,189,305,70,305],[364,1394,187,301,72,301],[553,1394,252,305,75,305],[807,1394,276,275,96,275],[1085,1394,145,313,69,313]],"cast":[[1232,1394,170,293,79,293],[1404,1394,157,294,76,294],[0,1709,214,279,79,279],[216,1709,212,220,109,220],[430,1709,287,232,92,232],[719,1709,269,234,89,234],[990,1709,328,224,171,224],[1320,1709,142,259,67,259],[0,2944,306,230,138,230],[308,2944,339,240,90,240],[649,2944,420,275,93,275],[1071,2944,234,216,91,216]],"ball":[[1464,1709,46,44,23,44],[1512,1709,45,44,24,44],[0,1990,46,44,25,44],[48,1990,43,42,25,42]],"swirl":[[1307,2944,146,97,73,97],[0,3221,174,100,87,100],[176,3221,117,88,58,88]]};
const SRANGE = 650;
const SCD = 10, SULT = 2.4, SGO = 0.6, SEND = 1.6;
let SU = null, SB = null, shPrev = null, shCur = null, shAt = 0, shRise = -9;
const SH_CAM = YZI('M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm8 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z') + '<br>فلاش';
const SH_YARN = YZI('M12 3a9 9 0 1 0 0 18h10v-2h-5a9 9 0 0 0-5-16zM6 8q6 1 11 8M5 12q5 1 9 7M9 5q7 2 10 8') + '<br>كروشيه';
const KNIT = (() => {
  const c = document.createElement('canvas');
  c.width = 176;
  c.height = 80;
  const q = c.getContext('2d');
  for (let i = 0; i < 4; i++) {
    const red = !(i & 1), x0 = i * 44;
    q.fillStyle = red ? '#b80f3c' : '#f6dfe4';
    q.fillRect(x0, 0, 44, 80);
    q.lineWidth = 3.4;
    q.lineCap = 'round';
    for (let x = x0 + 6; x < x0 + 44; x += 11)
      for (let y = 4; y < 80; y += 9) {
        q.strokeStyle = red ? '#e2335f' : '#ffffff';
        q.beginPath();
        q.moveTo(x - 4, y - 3);
        q.lineTo(x, y + 3);
        q.lineTo(x + 4, y - 3);
        q.stroke();
      }
  }
  const sh = q.createLinearGradient(0, 0, 0, 80);
  sh.addColorStop(0, '#ffffff55');
  sh.addColorStop(0.35, '#ffffff00');
  sh.addColorStop(1, '#5a002066');
  q.fillStyle = sh;
  q.fillRect(0, 0, 176, 80);
  return c;
})();
// وشاح محبوك يتموج: شرائح من النسيج على طول المسار، مع حافة وأهداب
function shScarf(x0, y0, d, from, to, at, flow) {
  if (to - from < 8) return;
  const pts = [];
  for (let v = from; v < to; v += 3) pts.push([v, ...at(v)]);
  for (const [v, cy, w] of pts) {
    const sx = (((v - flow) % 88) + 88) % 88;
    g.drawImage(KNIT, sx * 2, 0, 8, 80, x0 + d * v - (d < 0 ? 4 : 0), cy - w, 4, w * 2);
  }
  g.strokeStyle = '#6e0a2c';
  g.lineWidth = 1.8;
  g.lineJoin = 'round';
  for (const side of [-1, 1]) {
    g.beginPath();
    pts.forEach(([v, cy, w]) => g.lineTo(x0 + d * v, cy + side * w));
    g.stroke();
  }
  for (const [v, dir] of [[from, -1], [pts[pts.length - 1][0], 1]]) {
    const [cy, w] = at(v), x = x0 + d * v;
    for (let i = 0; i < 7; i++) {
      const yy = cy - w + (i * w) / 3, wave = Math.sin(flow / 14 + i) * 3;
      g.strokeStyle = i & 1 ? '#fff2f5' : '#c8143f';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, yy);
      g.quadraticCurveTo(x + d * dir * 7, yy + wave, x + d * dir * 14, yy - wave);
      g.stroke();
    }
  }
}
function sspr(b, x, y, k, d = 1, a = 1) {
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);
  g.scale(d, 1);
  g.drawImage(SIM, b[0], b[1], b[2], b[3], -b[4] * k, -b[5] * k, b[2] * k, b[3] * k);
  g.restore();
}
// ضرب كل ما يقع بين x0 و x1 (مرة واحدة لكل هدف)
function shHit(x0, x1, y, dmg, d, hits) {
  const lo = Math.min(x0, x1), hi = Math.max(x0, x1), inside = (q) => q > lo && q < hi;
  for (const f of foes)
    if (!f.dead && !hits.has(f) && inside(f.x + (f.dx || 0)) && Math.abs(f.y - y) < 90) {
      hits.add(f);
      if (world === 4) ringHit(f, dmg, d);
      else if (world === 1) dwarfHit(f, dmg, d);
      else { f.dead = 1; score += 50; }
      burst(f.x, f.y - 20, 12);
    }
  for (const o of shots) if (o.foe && inside(o.x)) o.dead = 1;
  if (world === 1) haz = haz.filter((q) => !inside(q.x));
  if (world === 4 && li === 3 && AC && !hits.has(AC) && inside(AC.x)) {
    hits.add(AC);
    acBossHit(dmg, d);
  }
  if (boss && boss.hp > 0 && boss.inv <= 0 && !hits.has(boss) && inside(boss.x)) {
    hits.add(boss);
    boss.hp = Math.max(0, boss.hp - dmg);
    Object.assign(boss, { inv: 0.6, an: 'hurt', t: 0, cd: 0.4, y: GY });
    score += 150;
    burst(boss.x, boss.y - 45, 24);
  }
}
// القدرة الأولى: الفلاش
function shFlash() {
  SB = { t: 0, d: p.f, hits: new Set() };
  shake = 0.15;
  beep(1800, 0.05, 0.1, 'square');
  sweep(1400, 300, 0.22, 0.12, 'triangle');
}
// القدرة الخارقة: كروشيه
function shUlt() {
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  stopPiano();
  scd = SCD;
  spT = SULT;
  SU = { a: 0, d: p.f, x: p.x, y: p.y, hits: new Set(), wrap: new Map(), sent: false };
  sweep(300, 1200, 0.4, 0.15, 'sine');
}
function shStep(dt) {
  $('#pad .power').style.setProperty('--c', `${Math.round((1 - scd / SCD) * 100)}%`);
  if (throwT > 0 || SU) idle = 0;
  if (SB) {
    SB.t += dt;
    const x = p.x + SB.d * 24;
    if (SB.t < 0.14) shHit(x - SB.d * 10, x + SB.d * Math.min(SRANGE, SB.t * 5500), p.y, 1, SB.d, SB.hits);
    if (SB.t > 0.34) SB = null;
  }
  if (!SU) return;
  SU.a += dt;
  const { a, d, x, y } = SU;
  if (spT <= 0 || (a < SGO && p.hurt > 0)) {
    spT = 0;
    return void (SU = null);
  }
  p.inv = Math.max(p.inv, 0.1);
  p.vx *= 0.7;
  if (a >= SGO && !SU.sent) {
    SU.sent = true;
    shake = 0.4;
    sweep(900, 120, 0.5, 0.25, 'sawtooth');
  }
  // الضرر لحظة وصول رأس الوشاح إلى الهدف
  if (SU.sent && a < SEND) {
    const front = x + d * shLen(a), mark = (o, ox, oy) => {
      if (!SU.wrap.has(o) && Math.abs(oy - y) < 90 && (ox - x) * d > 0 && (front - ox) * d > 0) {
        SU.wrap.set(o, { ox, oy, t: a });
        shake = 0.3;
        beep(700 + SU.wrap.size * 90, 0.07, 0.08, 'triangle');
      }
    };
    for (const f of foes) if (!f.dead) mark(f, f.x + (f.dx || 0), f.y);
    if (boss && boss.hp > 0) mark(boss, boss.x, boss.y);
    shHit(x, front, y, 3, d, SU.hits);
  }
}
// اندفاع سريع ثم تباطؤ ناعم
const shLen = (a) => {
  const q = Math.min(1, Math.max(0, (a - SGO) / 0.4));
  return Math.max(480, Math.min(640, W)) * (1 - (1 - q) ** 3);
};
function shHeart(x, y, r, c = '#ff4f8b') {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.6, y - r * 1.5, x, y - r * 0.4);
  g.bezierCurveTo(x + r * 0.6, y - r * 1.5, x + r * 2, y - r * 0.4, x, y + r);
  g.fill();
}
function shBall(i, x, y, size, rot) {
  const b = SF.ball[i & 3], k = size / b[3];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(SIM, b[0], b[1], b[2], b[3], (-b[2] * k) / 2, -size / 2, b[2] * k, size);
  g.restore();
}
function shFx() {
  if (!SIM.naturalWidth) return;
  g.save();
  g.lineCap = 'round';
  if (SB) {
    const k = SB.t / 0.34, d = SB.d, x = p.x + d * 24, y = p.y - (p.crouch ? 24 : 42), len = Math.min(SRANGE, SB.t * 5500), w = (1 - k) * 22 + 2;
    const gr = g.createLinearGradient(x, 0, x + d * len, 0);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(1, '#6fb4ff00');
    g.globalAlpha = 1 - k * k;
    g.fillStyle = gr;
    for (const m of [1.8, 0.7]) {
      g.beginPath();
      g.moveTo(x, y - 3);
      g.lineTo(x + d * len, y - w * m);
      g.lineTo(x + d * len, y + w * m);
      g.lineTo(x, y + 3);
      g.fill();
    }
    g.strokeStyle = '#dcefff';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x + d * (20 + k * 120), y, 4 + k * 8, 10 + k * 28, 0, 0, 7);
    g.stroke();
    for (let i = 0; i < 8; i++) {
      const an = i * 0.785 + k, r = (i & 1 ? 16 : 30) * (1 - k);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r);
      g.stroke();
    }
    // وميض خفيف على الشاشة
    g.globalAlpha = Math.max(0, 0.35 - SB.t * 3);
    g.fillStyle = '#fff';
    g.fillRect(cam - 20, -H, W + 40, H * 3);
  }
  if (SU) {
    const { a, d, x, y } = SU, base = Math.min(1, a * 4, spT * 2.5), hx = x + d * 30, hy = y - 40;
    g.globalAlpha = base;
    // الشحن: كرات الصوف تدور وتتجمع
    if (a < SGO) {
      const q = a / SGO, R = 80 * (1 - q * q) + 14;
      for (let i = 0; i < 8; i++) {
        const an = i * 0.785 + a * (9 + q * 10), bx = hx + Math.cos(an) * R, by = hy + Math.sin(an) * R * 0.65;
        g.strokeStyle = i & 1 ? '#ff7fb0' : '#d41f5a';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(bx, by);
        g.quadraticCurveTo((bx + hx) / 2 + Math.sin(an) * 22, (by + hy) / 2 - Math.cos(an) * 22, hx, hy);
        g.stroke();
        shBall(i, bx, by, 13, an * 2);
      }
      for (let i = 0; i < 2; i++) shSwirl(i, x, y - 30, (0.45 + q * 0.35) * (i ? 0.8 : 1), a * (i ? -7 : 6), base * 0.5);
      g.globalAlpha = base;
      shScarf(x + d * 14, 0, d, 0, q * 70, (v) => [y - 9 + Math.sin(v / 11 - a * 14) * 2, 8], a * 60);
      for (let i = 3; i > 0; i--) circle(['#fff', '#ff9ac2', '#ff4f8b55'][i - 1], hx, hy, Math.max(0.5, q * i * 7 + Math.sin(a * 30) * 1.5));
    } else {
      // الإطلاق: وشاح محبوك مع دوامات وكرات صوف وقلوب
      const len = shLen(a), q = Math.max(0, (a - SEND + 0.3) / 0.7), tail = 22 + (len - 22) * Math.min(1, q * q);
      const at = (v) => {
        const grow = Math.min(1, v / 150);
        return [hy + Math.sin(v / 58 - a * 11) * 17 * grow + Math.sin(v / 23 - a * 17) * 3, (7 + 15 * grow) * (1 - q * 0.45)];
      };
      for (let i = 0; i < 5; i++) {
        const v = tail + (len - tail) * ((i + 0.5) / 5);
        shSwirl(i, hx + d * v, at(v)[0], 0.55 + (i & 1) * 0.2, Math.sin(a * 5 + i) * 0.5, base * 0.75 * (1 - q), d);
      }
      g.globalAlpha = base;
      for (const side of [1, -1]) {
        g.strokeStyle = side > 0 ? '#ff7fb0' : '#d41f5a';
        g.lineWidth = 2;
        g.beginPath();
        for (let v = tail; v < len; v += 6) g.lineTo(hx + d * v, at(v)[0] + side * Math.sin(v / 31 - a * 13) * 34);
        g.stroke();
      }
      shScarf(hx, hy, d, tail, len, at, a * 260);
      const [ty] = at(len);
      shBall(0, hx + d * (len + 20), ty, 38 * (1 - q * 0.5), d * a * 14);
      for (let i = 0; i < 7; i++) {
        const v = tail + ((i * 89 + a * 210) % Math.max(1, len - tail));
        shBall(i, hx + d * v, at(v)[0] + Math.sin(i * 2 + a * 9) * 40, 11 + (i % 3) * 3, a * 9 + i);
      }
      for (let i = 0; i < 16; i++) {
        const v = tail + ((i * 53 + a * 320) % Math.max(1, len - tail));
        shHeart(hx + d * v, hy + Math.sin(i * 2.3 + a * 6) * 48, 2.5 + (i % 3));
      }
    }
    // عند الإصابة: لفة خيط سريعة ثم انفجار قلوب
    for (const [o, w] of SU.wrap) {
      const age = a - w.t, ox = w.ox, oy = w.oy - 20;
      if (age < 0.25) {
        for (let i = 0; i < 4; i++) {
          g.strokeStyle = i & 1 ? '#fff2f5' : '#d41f5a';
          g.lineWidth = 4;
          g.beginPath();
          g.ellipse(ox, oy - 12 + i * 8, 30 - age * 40, 7, 0, 0, age * 30);
          g.stroke();
        }
      }
      const k = age / 0.55;
      if (k >= 1) continue;
      g.globalAlpha = base * (1 - k);
      circle('#ffffff', ox, oy, 22 * Math.max(0.05, 1 - k * 3));
      for (let i = 0; i < 10; i++) shHeart(ox + Math.cos(i * 0.63) * k * 66, oy + Math.sin(i * 0.63) * k * 54 - k * 14, 7 - k * 4, i & 1 ? '#ff8fb8' : '#e0245e');
      g.globalAlpha = base;
    }
    if (a < 1.2) {
      g.font = 'bold 22px Tahoma,sans-serif';
      g.textAlign = 'center';
      g.direction = 'rtl';
      g.lineWidth = 5;
      g.strokeStyle = '#7a0b35';
      g.fillStyle = '#ffe3ee';
      const tx = Math.max(x, cam + 70);
      g.strokeText('♥ كروشيه ♥', tx, y - 98);
      g.fillText('♥ كروشيه ♥', tx, y - 98);
    }
  }
  g.restore();
}
function shSwirl(i, x, y, k, rot, alpha, d = 1) {
  const b = SF.swirl[i % 3];
  g.save();
  g.globalAlpha = Math.max(0, alpha);
  g.translate(x, y);
  g.rotate(rot);
  g.scale(d, 1);
  g.drawImage(SIM, b[0], b[1], b[2], b[3], (-b[2] * k) / 2, (-b[3] * k) / 2, b[2] * k, b[3] * k);
  g.restore();
}
function drawShdshod() {
  if (!SIM.naturalWidth) return;
  const v = Math.abs(p.vx),
    off = L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d || 0;
  let b, k = 0.24, bob = 0, lean = 0, sq = 0, fade = false;
  if (SU) {
    const a = SU.a, C = SF.cast;
    b = C[a < 0.13 ? 8 : a < 0.26 ? 6 : a < 0.36 ? 11 : a < 0.48 ? 4 : a < SGO ? 5 : a < 0.8 ? 9 : a < 1.3 ? 10 : a < SEND ? 9 : a < 2.0 ? 3 : 7];
    k = 0.232;
    fade = true;
  } else if (p.hurt > 0 || state === 'dying') {
    b = SF.slide[1];
    k = 0.14;
    lean = -0.18;
  } else if (p.sl > 0 || (p.crouch && v > 110)) {
    // الفريمات الخمسة بالترتيب على مدة الزحلقة، ثم اهتزاز غبار خفيف
    const e = p.sl > 0 ? 0.6 - p.sl : 1;
    b = SF.slide[e < 0.07 ? 0 : e < 0.15 ? 1 : e < 0.25 ? 2 : e < 0.36 ? 3 : 4];
    if (e >= 0.36) bob = Math.sin(t * 40) * 0.35;
    k = 0.14;
    fade = true;
    shRise = t;
  } else if (t - shRise < 0.12 && p.on && !p.crouch && throwT <= 0) {
    // نهوض ناعم بعد الزحلقة
    b = SF.slide[t - shRise < 0.06 ? 2 : 1];
    k = 0.14;
    fade = true;
  } else if (p.crouch) {
    b = SF.bend[v > 15 ? 1 + (Math.floor((p.dist || 0) / 16) & 1) : 2];
  } else if (throwT > 0) {
    const q = 0.4 - throwT;
    b = SF.cam[q < 0.06 ? 0 : q < 0.12 ? 1 : q < 0.18 ? 2 : q < 0.27 ? 3 : q < 0.35 ? 4 : 5];
    k = 0.225;
  } else if (!p.on) {
    b = SF.jump[p.vy < 90 ? 2 : 1];
    sq = Math.max(-0.05, Math.min(0.07, -p.vy / 6000));
  } else if (landT > 0) {
    b = SF.jump[landT > 0.07 ? 3 : 4];
    sq = -landT * 0.5;
  } else if (v > 20) {
    const run = v > 190, f = run ? SF.run : SF.walk, ph = (p.dist || 0) / (run ? 21 : 14);
    b = f[Math.floor(ph) % f.length];
    bob = -Math.abs(Math.sin(ph * Math.PI)) * (run ? 2.4 : 1.2);
    lean = run ? 0.04 : 0;
  } else if (p.an === 'win') {
    b = SF.stand[3];
    bob = -Math.abs(Math.sin(t * 5)) * 2;
  } else if (idle > 1.2) {
    fade = true;
    const c = (idle - 1.45) % 7;
    if (idle < 1.45) b = SF.bend[0];
    else {
      // حياكة: غرزتان متناوبتان ثم تعرض الوشاح
      b = SF.knit[c < 5 ? Math.floor(c / 0.35) & 1 : 2];
      bob = c < 5 ? Math.sin(c * 18) * 0.5 : -Math.abs(Math.sin(t * 6)) * 2;
    }
  } else {
    const c = t % 6;
    b = SF.stand[c < 3 ? 0 : c < 3.2 ? 1 : c < 4.8 ? 2 : c < 5.4 ? 3 : 0];
    sq = Math.sin(t * 2.6) * 0.012;
  }
  g.save();
  g.translate(p.x, p.y + off);
  if (p.on) {
    g.fillStyle = '#10102033';
    g.beginPath();
    g.ellipse(0, 0, 15, 3.5, 0, 0, 7);
    g.fill();
  }
  g.rotate(lean * p.f);
  g.scale(1 - sq * 0.6, 1 + sq);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  if (b !== shCur) {
    shPrev = shCur;
    shCur = b;
    shAt = t;
  }
  const mix = Math.min(1, (t - shAt) / (k === 0.14 ? 0.05 : 0.09));
  // الحياكة المتناوبة بدون تلاشي حتى تبقى واضحة
  if (fade && shPrev && mix < 1 && !SF.knit.includes(shPrev)) sspr(shPrev, 0, bob, SF.slide.includes(shPrev) ? 0.14 : 0.24, p.f, 1 - mix);
  sspr(b, 0, bob, k, p.f);
  if (!SU && p.on && idle > 1.45) {
    const c = (idle - 1.45) % 7;
    if (c < 5) {
      // خيط يتحرك وطول الوشاح يزيد مع الوقت
      g.strokeStyle = '#d41f5a';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(p.f * 12, -22);
      g.quadraticCurveTo(p.f * (24 + Math.sin(t * 7) * 4), -12, p.f * 28, -3);
      g.stroke();
      for (let i = 0; i < c * 2; i++) {
        g.fillStyle = i & 1 ? '#fff2f5' : '#c8143f';
        g.fillRect(p.f * (28 + i * 3) - 1.5, -5, 3, 5);
      }
    } else for (let i = 0; i < 3; i++) shHeart(p.f * (14 + i * 8), -55 - ((c * 20 + i * 9) % 22), 3.5);
  }
  g.restore();
}
