// القدرات
function heart(x, y, r) {
  g.beginPath();
  g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 1.8, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45);
  g.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.8, y - r * 0.2, x, y + r);
  g.fillStyle = '#ff3d6e';
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 2.5;
  g.stroke();
  circle('#ffd0dc', x - r * 0.5, y - r * 0.45, r * 0.22);
}
const pum = new Image();
pum.src = 'assets/images/characters/pumpkin.png';
let who = 0,
  pk = false,
  jj = false,
  yz = false,
  sh = false,
  lj = false,
  throwT = 0;
try {
  who = [1, 2, 3, 4, 5].includes(+localStorage.getItem('who')) ? +localStorage.getItem('who') : 0;
} catch {}
function setWho(n) {
  who = n;
  pk = n === 1;
  jj = n === 2;
  yz = n === 3;
  sh = n === 4;
  lj = n === 5;
  document.body.classList.toggle('lj', lj);
  if (lj) riding = false;
  document.body.classList.toggle('sh', sh);
  if (sh) riding = false;
  document.body.classList.toggle('yz', yz);
  if (yz) riding = false;
  document.body.classList.toggle('jj', jj);
  if (jj) riding = false;
  else if (!yz && !sh && !lj) {
    $('#pad .power').innerHTML = I('beam') + '<br>الشعاع';
    $('#pad .power').style.removeProperty('--c');
  }
  $('#pad .power').setAttribute('aria-label', lj ? 'إعصار الكتب' : sh ? 'كروشيه' : yz ? 'ملك الساحة' : jj ? 'انفجار الورد' : 'شعاع ريتري');
  try {
    localStorage.setItem('who', n);
  } catch {}
  document.body.classList.toggle('pk', pk);
  $('#whoimg').src = 'assets/images/characters/' + (lj ? 'hero_lujy.png' : sh ? 'hero_shdshod.png' : yz ? 'hero_yazeed.png' : jj ? 'hero_jojo.png' : pk ? 'hero3.png' : 'hero.png');
  const rb = $('#pad .ride');
  delete rb.dataset.v;
  delete $('#pad .power').dataset.v;
  rb.innerHTML = pk ? I('pumpkin') + '<br>يقطينة' : I('uni');
  rb.setAttribute('aria-label', pk ? 'مهارة اليقطينة' : 'ركوب ريتري');
  $('#pad .fire').innerHTML = pk
    ? '<img class="ic" src="assets/images/characters/sandwich.png" alt="" style="object-fit:contain"><br>جبن'
    : I('bolt') + '<br>ليزر';
  $('#heroimg').src = pk
    ? 'assets/images/characters/hero3.png'
    : [
        'assets/images/characters/hero.png',
        'assets/images/characters/hero1.png',
        'assets/images/characters/hero2.png',
        'assets/images/characters/hero_sw.png',
      ][outfit];
  if (jj) {
    const ic = '<img class="ic" src="assets/images/characters/rose.png" alt="" style="object-fit:contain">';
    $('#pad .fire').innerHTML = ic + '<br>ورد';
    $('#pad .power').innerHTML = '<img class="ic" src="assets/images/characters/burst.png" alt="" style="object-fit:contain;width:1.9em;height:1.9em"><br>انفجار';
    $('#heroimg').src = 'assets/images/characters/hero_jojo.png';
  }
  if (lj) {
    $('#pad .fire').innerHTML = LJ_EXAM;
    $('#pad .power').innerHTML = LJ_STORM;
    $('#heroimg').src = 'assets/images/characters/hero_lujy.png';
  }
  if (sh) {
    $('#pad .fire').innerHTML = SH_CAM;
    $('#pad .power').innerHTML = SH_YARN;
    $('#heroimg').src = 'assets/images/characters/hero_shdshod.png';
  }
  if (yz) {
    $('#pad .fire').innerHTML = YZ_PAWN;
    $('#pad .power').innerHTML = YZ_KING;
    $('#heroimg').src = 'assets/images/characters/hero_yazeed.png';
  }
  $('#pad .fire').setAttribute('aria-label', lj ? 'رمي ورقة الامتحان' : sh ? 'فلاش' : yz ? 'رمي أحجار الشطرنج' : 'ليزر');
  document.querySelectorAll('[data-c]').forEach((b) => {
    b.classList.toggle('sel', +b.dataset.c === n);
    b.setAttribute('aria-pressed', +b.dataset.c === n);
  });
}
document.querySelectorAll('[data-c]').forEach(
  (b) =>
    (b.onclick = () => {
      audio();
      setWho(+b.dataset.c);
      beep(660, 0.1);
      b.blur();
    }),
);
function cheese(s) {
  const d = Math.sign(s.v);
  if (Math.random() < 0.25)
    parts.push({ x: s.x - d * 14, y: s.y + 6, vx: -d * 30, vy: 20, l: 0.35, c: '#ffd23f', g: 1 });
  g.save();
  g.translate(s.x, s.y);
  g.scale(d, 1);
  g.rotate(Math.sin(t * 16) * 0.12 + s.vy / 1600);
  g.imageSmoothingEnabled = true;
  if (chz.width) {
    const w = 36,
      h = (w * chz.height) / chz.width;
    g.globalAlpha = 0.6;
    box('#fff6c8', -32, -6, 13, 2);
    box('#fff6c8', -28, 4, 9, 2);
    g.globalAlpha = 1;
    g.drawImage(chz, -w / 2, -h / 2, w, h);
  }
  g.imageSmoothingEnabled = false;
  g.restore();
}
function bottle(x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineWidth = 2;
  g.strokeStyle = '#3d2463';
  for (const [c, X, Y, w, h] of [
    ['#fff', -6, -7, 12, 18],
    ['#ff9a2e', -5, -11, 10, 4],
    ['#ffd9a8', -2, -16, 4, 5],
  ]) {
    g.fillStyle = c;
    g.fillRect(X, Y, w, h);
    g.strokeRect(X, Y, w, h);
  }
  box('#8fd8ff', -4, 0, 8, 9);
  g.restore();
}
const chz = new Image();
chz.src = 'assets/images/characters/sandwich.png';
const thr = new Image();
thr.src = 'assets/images/characters/sandwich_throw.png';
const PN = [8, 6, 7, 7, 7, 7, 5];
let scd = 0,
  spT = 0,
  landT = 0,
  danceT = 0;
function drawPk() {
  const an = p.an,
    T = p.at;
  let r = 5,
    f = Math.floor(t * 6) % PN[5];
  if (p.roll > 0) {
    r = 3;
    f = 1 + Math.floor(((0.7 - p.roll) / 0.7) * 6);
  } else if (spT > 0) {
    r = 6;
    f = Math.floor(((0.55 - spT) / 0.55) * PN[6]);
  } else if (throwT > 0 && thr.width) {
    const e = 0.45 - throwT,
      n = [0.04, 0.08, 0.13, 0.19, 0.25, 0.31, 0.38].filter((v) => e >= v).length;
    g.save();
    g.translate(p.x, p.y + 3);
    g.scale(p.f, 1);
    g.imageSmoothingEnabled = true;
    g.drawImage(thr, n * 240, 0, 240, 190, -50, -79, 100, 79);
    g.imageSmoothingEnabled = false;
    g.restore();
    return;
  } else if (an === 'hurt') {
    r = 3;
    f = 1;
  } else if (an === 'down') {
    r = 3;
    f = 0;
  } else if (an === 'up') {
    r = 1;
    f = 1 + Math.min(2, Math.floor(T * 9));
  } else if (an === 'dbl') {
    r = 3;
    f = 3 + (Math.floor(T * 14) % 3);
  } else if (an === 'fall') {
    r = 1;
    f = 3;
  } else if (landT > 0) {
    r = 1;
    f = 5;
  } else if (an === 'walk' || an === 'run') {
    r = 0;
    f = Math.floor(T * (an === 'run' ? 16 : 9)) % PN[0];
  } else if (idle > 3) {
    r = 4;
    f = Math.floor(t * 7) % PN[4];
  }
  f = Math.max(0, Math.min(PN[r] - 1, f));
  g.save();
  g.translate(p.x, p.y + 3);
  g.scale(p.f, 1);
  if (!ready(pum)) {
    drawStill(4);
    g.restore();
    return;
  }
  g.imageSmoothingEnabled = true;
  g.drawImage(pum, f * 240, r * 190, 240, 190, -50, -79, 100, 79);
  g.imageSmoothingEnabled = false;
  g.restore();
}
function special() {
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  scd = 8;
  spT = 0.55;
  shots.push({ x: p.x + p.f * 30, y: p.y - 28, v: p.f * 430, pump: 1, l: 1.5, hits: new Set() });
  sweep(160, 900, 0.35, 0.25, 'sawtooth');
  burst(p.x, p.y - 25, 18);
}
function pumpkin(x, y, d) {
  circle('#ffb52e44', x, y, 30 + Math.sin(t * 20) * 3);
  for (let i = 1; i < 5; i++) circle('#ffa01f55', x - d * i * 13, y, 16 - i * 3);
  for (const dx of [-8, 8, 0]) circle(dx ? '#f07c0c' : '#ff9a1f', x + dx, y, 15);
  box('#2f9e44', x - 3, y - 21, 6, 8);
  g.fillStyle = '#3b1500';
  for (const q of [-7, 7]) {
    g.beginPath();
    g.moveTo(x + q - 4, y - 1);
    g.lineTo(x + q, y - 8);
    g.lineTo(x + q + 4, y - 1);
    g.fill();
  }
  box('#3b1500', x - 8, y + 5, 16, 4);
  box('#ffd94f', x - 3, y + 5, 4, 2);
}
const gim = new Image();
gim.src = 'assets/images/characters/girl.png';
const rim = new Image();
rim.src = 'assets/images/characters/rider.png';
let beamT = 0,
  beamHit = true,
  beamDir = 1;
function newFrame() {
  const an = p.an,
    T = p.at,
    o = outfit,
    at = (a, fps) => a[Math.min(a.length - 1, Math.floor(T * fps))],
    lp = (n, fps) => Math.floor(t * fps) % n;
  let r, f;
  if (an === 'hurt') return null;
  if (riding) {
    if (beamT > 0) {
      r = 5;
      f = beamT > 0.6 ? 0 : beamT > 0.45 ? 1 : 2;
    } else if (cool > 0.15) {
      r = 4;
      f = Math.min(6, 1 + Math.floor((0.35 - cool) * 30));
    } else if (an === 'up') {
      r = 0;
      f = at([2, 3, 4, 5], 12);
    } else if (an === 'dbl') {
      r = 0;
      f = at([4, 5, 6], 10);
    } else if (an === 'fall') {
      r = 1;
      f = at([0, 1, 2, 3], 9);
    } else if (an === 'down') {
      r = 2;
      f = at([4, 5, 6, 7], 14);
    } else if (landT > 0) {
      r = 0;
      f = 7;
    } else if (an === 'idle') {
      r = 3;
      f = lp(8, 6);
    } else return null;
    return [rim, f * 160, (o * 6 + r) * 160, 160, 110];
  }
  if (an === 'up') {
    r = 1;
    f = at([2, 3, 4], 11);
  } else if (an === 'dbl') {
    r = 1;
    f = at([3, 4, 5], 10);
  } else if (an === 'fall') {
    r = 2;
    f = at([0, 1, 2], 8);
  } else if (an === 'down') {
    r = 2;
    f = Math.abs(p.vx) > 20 ? 3 : at([3, 4, 5, 6, 7], 12);
  } else if (landT > 0) {
    r = 1;
    f = landT > 0.07 ? 6 : 7;
  } else if (an === 'walk' || an === 'run') {
    r = 0;
    f = Math.floor(T * (an === 'run' ? 15 : 9)) % (o === 1 || o === 2 ? 9 : 8);
  } else {
    r = 3;
    f = lp(8, 6);
  }
  return [gim, f * 140, (o * 4 + r) * 140, 140, 84];
}
function power() {
  if (lj) return ljUlt();
  if (sh) return shUlt();
  if (yz) return yzUlt();
  if (jj) return jojoBurst();
  if (pk) {
    special();
    return;
  }
  if (state !== 'play' || scd > 0 || p.hurt > 0) return;
  stopPiano();
  if (!riding) mount();
  if (!riding) return;
  scd = 8;
  beamT = 0.75;
  beamHit = false;
  beamDir = p.f;
  sweep(200, 1400, 0.3, 0.22, 'sawtooth');
  sweep(1600, 120, 0.45, 0.25, 'square', 0.3);
}
function beamStep(dt) {
  if (beamT <= 0) return;
  beamT -= dt;
  if (beamT > 0.45) return;
  const y = p.y - 52,
    ahead = (x) => (x - p.x) * beamDir > 0 && Math.abs(x - p.x) < 560;
  for (const f of foes)
    if (!f.dead && ahead(f.x) && Math.abs(f.y - y) < 70) {
      if (world === 4) {
        ringHit(f, 2, beamDir);
        continue;
      }
      if (world === 1) {
        dwarfHit(f, 2, beamDir);
        continue;
      }
      f.dead = 1;
      score += 50;
      burst(f.x, f.y, 20);
    }
  for (const s of shots) if (s.foe && ahead(s.x) && Math.abs(s.y - y) < 60) s.dead = 1;
  if (world === 4 && li === 3 && AC && ahead(AC.x)) acBossHit(2, beamDir);
  if (world === 1) haz = haz.filter((q) => !(ahead(q.x) && Math.abs(q.y - y) < 70));
  if (!beamHit && boss && boss.hp > 0 && ahead(boss.x) && Math.abs(boss.y - 45 - y) < 80) {
    beamHit = true;
    boss.hp = Math.max(0, boss.hp - 3);
    boss.inv = 0.9;
    boss.an = 'hurt';
    boss.t = 0;
    boss.cd = 0.4;
    boss.y = GY;
    score += 300;
    shake = 0.4;
    burst(boss.x, boss.y - 45, 26);
  }
}
const bim = new Image();
bim.src = 'assets/images/garden/beam.png';
function zap(x0, x1, y, amp, c, w) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y);
  const n = 14;
  for (let i = 1; i <= n; i++)
    g.lineTo(x0 + ((x1 - x0) * i) / n, y + (i < n ? Math.sin(i * 12.9 + Math.floor(t * 24) * 7.7) * amp : 0));
  g.stroke();
}
function aura(x, y, r, a) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, `rgba(255,255,255,${a})`);
  q.addColorStop(0.35, `rgba(196,110,255,${a * 0.8})`);
  q.addColorStop(1, 'rgba(92,30,220,0)');
  circle(q, x, y, r);
}
function orb(x, y, k) {
  aura(x, y, 10 + k * 26, 0.95);
  g.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = i % 2 ? '#f0ccff' : '#8a3cff';
    g.beginPath();
    g.ellipse(x, y, 8 + k * (14 + i * 5), 3 + k * (5 + i * 2), t * (9 + i * 3) * (i % 2 ? -1 : 1), 0, 4.6);
    g.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628 + t * 2,
      q = 1 - ((t * 2.6 + i * 0.17) % 1);
    star(x + Math.cos(a) * q * 42, y + Math.sin(a) * q * 30, 1 + q * 2.5);
  }
  circle('#fff', x, y, 3 + k * 6);
}
function drawBeam() {
  if (beamT <= 0) return;
  const d = beamDir,
    x = p.x + d * (outfit === 3 ? 28 : 36),
    y = p.y - muzzle();
  g.imageSmoothingEnabled = true;
  if (beamT > 0.45) {
    orb(x, y, Math.min(1, (0.75 - beamT) / 0.3));
    g.imageSmoothingEnabled = false;
    return;
  }
  const age = 0.45 - beamT,
    len = 520 * Math.min(1, age * 8),
    k = Math.min(1, age * 14, beamT * 7) * (1 + Math.sin(t * 55) * 0.08);
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  aura(len * 0.5, 0, 0, 0);
  g.save();
  g.scale(1, 0.16 * k);
  aura(len * 0.5, 0, len * 0.62, 0.55);
  g.restore();
  if (bim.width) {
    const h = 60 * k;
    g.drawImage(bim, 8, 0, 84, 82, 0, -h / 2, Math.max(1, len - 30), h);
    for (let q = (t * 640) % 110; q < len - 40; q += 110) {
      g.save();
      g.translate(q, 0);
      g.scale(1, 0.2 * k);
      aura(0, 0, 34, 0.9);
      g.restore();
    }
    const s2 = 1 + Math.sin(t * 38) * 0.09,
      hw = 132 * s2 * k,
      hh = 116 * s2 * k;
    g.drawImage(bim, 110, 0, 187, 164, len - hw * 0.7, -hh / 2, hw, hh);
  }
  zap(4, len - 20, 0, 13 * k, '#8a3cff', 3);
  zap(4, len - 20, 0, 9 * k, '#f4dcff', 1.5);
  for (let i = 0; i < 14; i++) {
    const q = (t * 1.9 + i * 0.137) % 1;
    circle(i % 2 ? '#ffffff' : '#c58cff', q * len, Math.sin(i * 5.1 + t * 9) * 30 * k, 1 + (i % 3) * 0.8);
  }
  g.restore();
  aura(x, y, 30 * k, 0.9);
  orb(x, y, k * 0.6);
  if (age < 0.07) {
    g.globalAlpha = 1 - age / 0.07;
    box('#e8ccff66', cam - 20, -H, W + 40, H * 3);
    g.globalAlpha = 1;
  }
  g.imageSmoothingEnabled = false;
}
function drawBolt(s) {
  const d = Math.sign(s.v),
    k = 1 + Math.sin(t * 50 + s.x) * 0.1;
  g.imageSmoothingEnabled = true;
  g.save();
  g.translate(s.x, s.y);
  g.scale(d, 1);
  g.save();
  g.scale(1, 0.35);
  aura(-6, 0, 34, 0.85);
  g.restore();
  if (bim.width) g.drawImage(bim, 322, 0, 101, 40, -52, -13 * k, 70, 26 * k);
  aura(16, 0, 10 * k, 1);
  for (let i = 0; i < 5; i++) {
    const q = (t * 4 + i * 0.2) % 1;
    circle(i % 2 ? '#f0ccff' : '#8a3cff', -20 - q * 40, Math.sin(i * 9 + t * 20) * 7, 2.2 * (1 - q));
  }
  g.restore();
  g.imageSmoothingEnabled = false;
}
