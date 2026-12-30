let uni1 = 0;
try {
  uni1 = +localStorage.getItem('uni') === 1 ? 1 : 0;
} catch {}
const NI = [0, 1, 2, 3].map((i) => Object.assign(new Image(), { src: `assets/images/night/night${i}.png` })),
  NP = Object.assign(new Image(), { src: 'assets/images/night/night_plate.png' });
function markUni() {
  document.querySelectorAll('[data-u]').forEach((b) => {
    b.classList.toggle('sel', +b.dataset.u === uni1);
    b.setAttribute('aria-pressed', +b.dataset.u === uni1);
  });
}
document.querySelectorAll('[data-u]').forEach(
  (b) =>
    (b.onclick = () => {
      if (state === 'play') return;
      audio();
      uni1 = +b.dataset.u;
      try {
        localStorage.setItem('uni', uni1);
      } catch {}
      markUni();
      beep(880, 0.15, 0.07, 'triangle');
      b.blur();
    }),
);
markUni();
const charging = () => uni1 === 1 && riding && !pk && Math.abs(p.vx) > 250 && !(p.hurt > 0);
const NR = [0, 1, 2, 3].map((i) =>
  Object.assign(new Image(), { src: `assets/images/characters/gallop${i}.png` }),
);
let dieAt = 0;
function defeat() {
  state = 'dying';
  dieAt = performance.now();
  music.pause();
  shots = [];
  beamT = 0;
  cool = 0;
  sweep(400, 70, 0.9, 0.25, 'sawtooth');
  setTimeout(() => {
    if (state !== 'dying') return;
    state = 'over';
    show('خلصت المحاولات. نقاطك: ' + score, cp ? 'كمّلي من نقطة الحفظ' : 'من جديد');
    $('#again').hidden = !cp;
  }, 1900);
}
function slideStep(dt, h) {
  p.slc = (p.slc || 0) - dt;
  if (p.on && !h && (K.down || K.tdown) && Math.abs(p.vx) > 60 && !(p.sl > 0) && p.slc <= 0) {
    p.sl = 0.6;
    p.slc = 1;
    sweep(220, 520, 0.25, 0.15);
  }
  if (p.sl > 0) {
    p.sl -= dt;
    p.vx = p.f * 360;
    p.crouch = true;
    if (Math.random() < 0.5)
      parts.push({
        x: p.x - p.f * 24,
        y: p.y - 4,
        vx: -p.f * 60,
        vy: -25,
        l: 0.35,
        c: uni1 && riding ? '#c77dff' : '#ffffff',
        g: 0,
      });
  }
}
function nightStep(dt) {
  p.mt = (p.mt || 0) - dt;
  p.hitT = (p.hitT || 0) - dt;
  if (!charging()) return;
  if (Math.random() < 0.6)
    parts.push({
      x: p.x - p.f * 40,
      y: p.y - 15 - Math.random() * 40,
      vx: -p.f * 120,
      vy: 0,
      l: 0.3,
      c: '#b45cff',
      g: 0,
    });
  if (boss && boss.hp > 0 && boss.inv <= 0 && Math.abs(boss.x - p.x) < 55 && p.y > boss.y - 80) {
    boss.hp--;
    boss.inv = 0.9;
    boss.an = 'hurt';
    boss.t = 0;
    boss.cd = 0.4;
    boss.y = GY;
    p.inv = 0.8;
    p.vx = -p.f * 200;
    score += 100;
    shake = 0.3;
    burst(boss.x, boss.y - 45, 18);
    beep(320, 0.2, 0.1);
  }
}
function nightDraw() {
  const dying = state === 'dying',
    e = (performance.now() - dieAt) / 1000,
    off = L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d || 0;
  if (!uni1 || pk || (!riding && !(p.hitT > 0))) {
    if (!dying) return false;
    g.save();
    g.translate(p.x, p.y - 14);
    g.rotate(-p.f * Math.min(1, e * 1.6) * 1.5);
    g.translate(-p.x, -p.y + 14);
    if (pk) drawPk();
    else {
      g.translate(p.x, p.y + 3);
      g.scale(p.f, 1);
      const [fr] = (outfit ? BN : AN).hurt,
        [r, c] = fr[0];
      g.imageSmoothingEnabled = true;
      const sh = SH[outfit];
      if (sh.width) g.drawImage(sh, c * 140, r * 140, 140, 140, -42, -84, 84, 84);
      g.imageSmoothingEnabled = false;
    }
    g.restore();
    for (let i = 0; i < 3; i++) {
      const a = e * 5 + i * 2.1;
      circle('#ffd94f', p.x + Math.cos(a) * 16, p.y - 50 + Math.sin(a) * 5, 3);
    }
    return true;
  }
  const im = NI[outfit] || NI[0];
  if (!im.width) return false;
  const loop = (n, fps) => Math.floor(t * fps) % n,
    v = Math.abs(p.vx);
  let r = 0,
    c = 0,
    dy = 0,
    bob = 0,
    run = false;
  if (dying) {
    r = 6;
    c = Math.min(3, Math.floor(e * 2.8));
  } else if (p.hitT > 0 || p.hurt > 0) {
    r = 6;
    c = p.hitT > 0.22 ? 0 : 1;
  } else if (beamT > 0) {
    r = 5;
    c = beamT > 0.45 ? 0 : 1;
  } else if (cool > 0.12) {
    r = 4;
    c = Math.min(3, Math.floor(((0.35 - cool) / 0.23) * 4));
  } else if (p.mt > 0) {
    r = 2;
    c = Math.min(3, Math.floor((0.4 - p.mt) * 10));
    dy = -p.mt * 60;
  } else if (p.sl > 0) {
    r = 7;
    c = Math.min(2, Math.floor((0.6 - p.sl) * 10));
  } else if (p.crouch) {
    r = 7;
    c = v > 20 ? loop(2, 8) : 0;
  } else if (!p.on) {
    r = 2;
    c = p.vy < -200 ? 1 : p.vy < 120 ? 2 : 3;
  } else if (v > 250) {
    r = 0;
    c = loop(4, 13);
    bob = -Math.abs(Math.sin(t * 3.25 * Math.PI)) * 6;
    run = true;
  } else if (v > 25) {
    r = 0;
    c = loop(4, 10);
  } else {
    bob = Math.sin(t * 3) * 1.5;
  }
  g.save();
  g.translate(p.x, p.y + 3 + off + dy);
  g.scale(p.f, 1);
  g.imageSmoothingEnabled = true;
  if ((beamT > 0 || cool > 0.12) && NP.width) {
    const x = beamT > 0 ? -42 : 36;
    g.globalCompositeOperation = 'screen';
    g.drawImage(NP, x, -78, 78, 77);
    g.globalCompositeOperation = 'source-over';
  }
  if (run) {
    nightTrail();
    if (p.on)
      for (let i = 0; i < 5; i++) {
        const k = (t * 3 + i / 5) % 1;
        g.globalAlpha = (1 - k) * 0.7;
        circle('#efe3ff', -28 - k * 55, -4 - k * 14 - (i % 2) * 4, 3 + k * 7);
      }
    g.globalAlpha = 1;
    const k = Math.sin(t * 6.5 * Math.PI);
    g.rotate(0.04 + k * 0.07);
    g.scale(1 + k * 0.05, 1 - k * 0.04);
  }
  if (p.on) {
    g.fillStyle = '#2a105040';
    g.beginPath();
    g.ellipse(0, -2, 36, 5, 0, 0, 7);
    g.fill();
  }
  g.drawImage(
    run && NR[outfit]?.width ? NR[outfit] : im,
    c * 240,
    r * 200,
    240,
    200,
    -67,
    -112 + bob,
    137,
    114,
  );
  if (beamT > 0 || cool > 0.12) glow(38, -52, 20 + Math.sin(t * 40) * 5, '#d99bffcc');
  g.imageSmoothingEnabled = false;
  g.restore();
  return true;
}
function nightTrail() {
  g.save();
  for (let i = 0; i < 7; i++) {
    const k = (t * 2.6 + i * 0.37) % 1,
      y = -58 + i * 7.5 + Math.sin(t * 9 + i) * 3,
      x = -48 - k * 55,
      len = 55 + (i % 3) * 18 + Math.sin(t * 13 + i * 2) * 8,
      q = g.createLinearGradient(x - len, 0, x, 0);
    q.addColorStop(0, '#6a10e000');
    q.addColorStop(1, i % 3 ? '#8a22ffff' : '#f2d8ffff');
    g.globalAlpha = 1 - k * 0.6;
    g.strokeStyle = q;
    g.lineCap = 'round';
    g.lineWidth = 3.5 + (i % 3) * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x - len / 2, y + Math.sin(t * 16 + i) * 5, x - len, y + Math.sin(t * 11 + i) * 4);
    g.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const k = (t * 1.8 + i / 9) % 1;
    g.globalAlpha = 1 - k;
    circle('#d9a6ff', -30 - k * 80, -30 + Math.sin(i * 2.4 + t * 5) * 24, 2.4 * (1 - k) + 0.6);
  }
  g.globalAlpha = 1;
  glow(-70, -36, 52 + Math.sin(t * 18) * 7, '#7a14ffaa');
  g.restore();
}
