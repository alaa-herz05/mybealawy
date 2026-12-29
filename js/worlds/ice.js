let world = 0,
  IL = null;
try {
  world = Math.min(3, +localStorage.getItem('world') || 0);
} catch {}
const IM = {};
for (const n of [
  'bg.jpg',
  'boss',
  'ball',
  'spear',
  'foes',
  'wall',
  'plats',
  'ground',
  'castle',
]) {
  IM[n.split('.')[0]] = Object.assign(new Image(), {
    src: 'assets/images/ice/ice_' + (n.includes('.') ? n : n + '.png'),
  });
}
function lv() {
  if (!world) return LV;
  if (world > 1) return ozLV();
  return (
    IL ||
    (IL = LV.map((l, i) => ({
      ...l,
      name: ['بوابة الثلج', 'غروب الجليد', 'ليلة النجوم', 'قتال الزعيم علاوي'][i],
      foe: l.foe.map(([k, x, r], j) => [(i + j) % 4, x, r]),
    })))
  );
}
function markWorld() {
  document.querySelectorAll('[data-w]').forEach((b) => {
    b.classList.toggle('sel', +b.dataset.w === world);
    b.setAttribute('aria-pressed', +b.dataset.w === world);
  });
}
document.querySelectorAll('[data-w]').forEach(
  (b) =>
    (b.onclick = () => {
      audio();
      world = +b.dataset.w;
      try {
        localStorage.setItem('world', world);
      } catch {}
      markWorld();
      goHome();
      beep(660, 0.1);
      b.blur();
    }),
);
markWorld();
const smooth = (f) => {
  g.imageSmoothingEnabled = true;
  f();
  g.imageSmoothingEnabled = false;
};
function glow(x, y, r, c) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, c);
  q.addColorStop(1, '#0000');
  circle(q, x, y, r);
}
function iceBG() {
  if (world > 1) return ozBG();
  const im = IM.bg;
  if (!im.width) return;
  const dh = 400,
    dw = (dh * im.width) / im.height,
    off = cam * 0.3;
  smooth(() => {
    for (let i = Math.floor(off / dw); i * dw - off < W; i++) {
      g.save();
      g.translate(i * dw - off, GY + 20 - (dh * 790) / 941);
      if (i & 1) {
        g.translate(dw, 0);
        g.scale(-1, 1);
      }
      g.drawImage(im, 0, 0, im.width, 790, 0, 0, dw + 1, (dh * 790) / 941);
      g.restore();
    }
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate((i * 230 + Math.sin(t * 0.4 + i) * 60) % W, 30);
      g.scale(1, 0.35);
      glow(0, 0, 130, i % 2 ? '#5fffe033' : '#9a6bff33');
      g.restore();
    }
  });
}
function iceGround() {
  if (world > 1) return ozGround();
  for (const [a, b] of L.ground) {
    g.save();
    g.beginPath();
    g.rect(a, GY - 8, b - a, 600);
    g.clip();
    box('#2d4fb0', a, GY + 30, b - a, 500);
    for (let x = a + 12; x < b; x += 38) circle('#4a78d6', x, GY + 62 + ((x * 7) % 40), 8 + (x % 6));
    const w = 520;
    if (IM.ground.width)
      smooth(() => {
        for (let x = a; x < b; x += w) g.drawImage(IM.ground, x, GY - 3, w + 1, 40);
      });
    g.restore();
  }
}
function iceCastle() {
  if (world > 1) return ozCastle();
  const im = IM.castle;
  if (!im.width) return;
  const e = L.boss ? 760 : L.end + 40,
    h = 235,
    w = (h * im.width) / im.height,
    y = GY - h + 4;
  smooth(() => {
    glow(e, GY - 110, 150 + Math.sin(t * 2) * 12, '#8fe8ff66');
    g.drawImage(im, e - w / 2, y, w, h);
    glow(e, GY - 48, 26 + Math.sin(t * 4) * 7, '#bff6ffcc');
  });
  for (let i = 0; i < 12; i++) {
    const a = t * 0.7 + i * 0.524,
      x = e + Math.cos(a) * w * 0.55,
      Y = GY - 120 + Math.sin(a * 2 + i) * 90;
    g.globalAlpha = (Math.sin(t * 4 + i * 2) + 1) / 2;
    box('#fff', x - 5, Y - 1, 10, 2);
    box('#fff', x - 1, Y - 5, 2, 10);
  }
  g.globalAlpha = 1;
}
function iceSnow() {
  if (world > 1) return ozSnow();
  for (let i = 0; i < 50; i++) {
    const y = (i * 67 + t * (30 + (i % 5) * 9)) % 360,
      x = (((i * 97 + Math.sin(t + i) * 18 - cam * 0.5) % W) + W) % W;
    circle('#ffffffbb', x, y + H - 360 - (touch ? 56 : 0), 1 + (i % 3) * 0.7);
  }
}
function iceFoe(f) {
  if (world > 1) return ozFoe(f);
  if (!IM.foes.width) return;
  const walk = [6, 5, 6, 6][f.k],
    atk = [
      [6, 7],
      [6, 7, 8],
      [6, 7],
      [6, 8],
    ][f.k],
    n = piano
      ? 0
      : f.at > 0
        ? atk[Math.min(atk.length - 1, Math.floor((f.at / 0.9) * atk.length))]
        : Math.floor(t * (f.k === 3 ? 7 : 10) + f.a) % walk;
  g.fillStyle = '#14306055';
  g.beginPath();
  g.ellipse(f.x, GY, 22, 5, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(f.x, GY + 2);
  g.scale(f.d, piano ? 1 + Math.sin(t * 2) * 0.04 : 1);
  if (f.inv > 0 && Math.floor(t * 16) % 2) g.globalAlpha = 0.4;
  smooth(() => g.drawImage(IM.foes, n * 240, f.k * 180, 240, 180, -52, -77, 103, 77));
  g.restore();
  for (let i = 0; i < DF.hp; i++)
    circle(i < f.hp ? '#ff4f6d' : '#ffffff77', f.x - (DF.hp - 1) * 6 + i * 12, GY - 72, 4);
}
function iceFoeShot(f) {
  if (world > 1) return ozFoeShot(f);
  const d = f.d,
    v = DF.s;
  shots.push({
    x: f.x + d * 30,
    y: f.k % 2 ? GY - 14 : GY - 28,
    v: d * [210, 150, 190, 170][f.k] * v,
    foe: 1,
    ic: ['pen', 'claw', 'snow', 'spike'][f.k],
    l: f.k === 1 ? 0.6 : 2,
  });
  beep(f.k === 3 ? 120 : 420, 0.12, 0.06);
}
function iceShot(s) {
  if (world > 1) return ozShot(s);
  const d = Math.sign(s.v);
  g.save();
  g.translate(s.x, s.y);
  g.scale(d, 1);
  smooth(() => {
    glow(0, 0, 24, '#9fe4ff99');
    if (s.ic === 'pen') g.drawImage(IM.foes, 8 * 240, 0, 240, 180, -52, -52, 103, 77);
    else if (s.ic === 'snow') g.drawImage(IM.foes, 8 * 240, 360, 240, 180, -52, -52, 103, 77);
    else if (s.ic === 'spike') g.drawImage(IM.foes, 7 * 240, 540, 240, 180, -36, -40, 72, 54);
    else if (s.ic === 'ball') g.drawImage(IM.ball, -55, -25, 80, 50);
    else if (s.ic === 'spear') g.drawImage(IM.spear, -80, -22, 103, 45);
    else {
      g.strokeStyle = '#eaffff';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(-8, -4, 20, -1.2, 1.2);
      g.stroke();
    }
  });
  g.restore();
}
// row, frames, fps, loop
const IB = {
  idle: [5, [0], 1, 1],
  walk: [0, 8, 11, 1],
  run: [1, 8, 16, 1],
  jump: [2, [0, 1, 2, 3, 4, 5], 9],
  slam: [2, [6, 7, 8, 9, 10], 9],
  snow: [3, 8, 11],
  spear: [4, 5, 7],
  spin: [6, 8, 12],
  hurt: [5, [1, 2, 3, 5, 6], 10],
  die: [7, 8, 5],
  sleep: [8, 8, 5, 1],
};
function iceBoss(dt) {
  if (world > 1) return ozBoss(dt);
  const B = boss;
  B.t += dt;
  B.cd -= dt;
  B.inv -= dt;
  const rage = B.hp <= 10,
    k = (rage ? 1.3 : 1) * DF.s;
  const go = (an, d) => {
      B.an = an;
      B.t = 0;
      B.cd = d;
      B.shot = 0;
    },
    shot = (ic, y, v, dx = B.f) => shots.push({ x: B.x + dx * 45, y, v: dx * v * DF.s, foe: 1, ic, l: 3 });
  if (B.hp <= 0) {
    if (B.an !== 'die') go('die', 2.4);
    if (B.cd < 0) {
      state = 'over';
      score += 500;
      music.pause();
      show('فزتي على الزعيم علاوي! نقاطك: ' + score, 'العبي من جديد');
      $('#credit').hidden = false;
      result(4, true);
      $('#menu').dataset.mode = 'win';
    }
    return;
  }
  if (['idle', 'walk', 'run'].includes(B.an)) B.f = p.x < B.x ? -1 : 1;
  if (B.an === 'walk' || B.an === 'run') B.x += B.f * (B.an === 'run' ? 185 : 85) * dt;
  if (B.an === 'jump') {
    B.x += B.vx * dt;
    B.vy += 1300 * dt;
    B.y = Math.min(GY, B.y + B.vy * dt);
    if (B.y >= GY && B.vy > 0) {
      go('slam', 0.65);
      shake = 0.45;
      sweep(160, 40, 0.4, 0.3, 'sawtooth');
      burst(B.x, GY - 8, 24);
      for (const q of [-1, 1]) shot('spike', GY - 12, 210, q);
    }
  }
  if (B.an === 'snow' && B.t > 0.35 && B.shot < (rage ? 3 : 1) && B.t > 0.35 + B.shot * 0.22) {
    shot('ball', B.shot % 2 ? GY - 55 : GY - 18, 300);
    B.shot++;
    sweep(500, 200, 0.2, 0.15);
  }
  if (B.an === 'spear' && !B.shot && B.t > 0.45) {
    B.shot = 1;
    shot('spear', Math.random() < 0.5 ? GY - 55 : GY - 18, 430);
    sweep(1500, 300, 0.25, 0.2, 'sawtooth');
  }
  if (B.an === 'spin' && B.t > 0.3 && B.t < 0.65) B.x += B.f * 330 * dt;
  if (B.cd < 0 && B.an !== 'jump') {
    const list = ['jump', 'snow', 'spear', 'spin', 'walk', 'run'].filter((a) => a !== B.last),
      a = B.an === 'idle' || B.an === 'hurt' ? list[(Math.random() * list.length) | 0] : 'idle';
    B.f = p.x < B.x ? -1 : 1;
    if (a === 'idle') go(a, 0.6 / k);
    else {
      B.last = a;
      go(a, { jump: 2, snow: 1, spear: 0.9, spin: 0.8, walk: 0.9, run: 0.7 }[a]);
      if (a === 'jump') {
        B.vy = -560;
        B.vx = (p.x - B.x) * 1.15;
      }
    }
  }
  B.x = Math.max(60, Math.min(840, B.x));
  const b = hurtBox();
  if (b.r > B.x - 22 && b.l < B.x + 22 && b.b > B.y - 85 && b.t < B.y) hurt(false);
}
function iceBossDraw() {
  if (world > 1) return ozBossDraw();
  const B = boss,
    a = piano ? 'sleep' : B.an,
    [r, fr, fps, loop] = IB[a],
    n = fr.length || fr,
    i = Math.floor((piano ? t : B.t) * fps),
    c = loop ? i % n : Math.min(i, n - 1);
  if (!IM.boss.width) return;
  g.fillStyle = '#14306066';
  g.beginPath();
  g.ellipse(B.x, GY, 34, 7, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(B.x, B.y + 3);
  g.scale(B.f, a === 'idle' ? 1 + Math.sin(t * 3) * 0.02 : 1);
  if (B.inv > 0 && Math.floor(t * 14) % 2) g.globalAlpha = 0.5;
  smooth(() => {
    if (B.hp <= 10 && B.hp > 0 && !piano) glow(0, -48, 65 + Math.sin(t * 9) * 6, '#ff5a6e55');
    g.drawImage(IM.boss, (fr.length ? fr[c] : c) * 240, r * 190, 240, 190, -108, -171, 216, 171);
  });
  g.restore();
}
function iceHud() {
  if (world > 1) return ozHud();
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  const y = H > W ? 126 : 80;
  g.textAlign = 'center';
  g.direction = 'rtl';
  g.font = 'bold 18px Tahoma,sans-serif';
  g.lineWidth = 4;
  g.strokeStyle = '#17307a';
  g.fillStyle = '#fff';
  g.strokeText('علاوي', W / 2, y - 20);
  g.fillText('علاوي', W / 2, y - 20);
  round('#17307acc', W / 2 - 108, y - 13, 216, 44);
  for (let i = 0; i < 20; i++) {
    g.globalAlpha = i < boss.hp ? 1 : 0.22;
    heart(W / 2 - 90 + (i % 10) * 20, y - 1 + ((i / 10) | 0) * 19, 6.5);
  }
  g.globalAlpha = 1;
}
function mood(oy) {
  const sunset = li === 1 && world < 2,
    night = world === 1 && li === 2;
  if (!sunset && !night) return;
  g.save();
  const q = g.createLinearGradient(0, -oy, 0, GY + 20);
  (sunset
    ? ['#4a3a96', '#b84a86', '#ff5a52', '#ff9a6a']
    : ['#14195a', '#27307e', '#4652a0', '#7480c4']
  ).forEach((c, i) => q.addColorStop(i / 3, c));
  g.globalCompositeOperation = 'multiply';
  box(q, 0, -oy, W, H);
  if (sunset) {
    g.globalCompositeOperation = 'screen';
    const h = g.createLinearGradient(0, 60, 0, GY + 20);
    h.addColorStop(0, '#0000');
    h.addColorStop(0.6, '#c01e3c66');
    h.addColorStop(1, '#ff5a3caa');
    box(h, 0, 60, W, GY - 40);
    g.save();
    g.translate(W / 2, 230);
    g.scale(1, 0.32);
    glow(0, 0, W * 0.75, `rgba(255,60,60,${0.5 + Math.sin(t * 0.8) * 0.06})`);
    g.restore();
    for (let i = 0; i < 7; i++) {
      g.save();
      g.translate(
        ((((i * 170 + t * (4 + (i % 3) * 2) - cam * 0.08) % (W + 300)) + W + 300) % (W + 300)) - 150,
        45 + ((i * 47) % 160),
      );
      g.scale(1, 0.09);
      glow(0, 0, 110 + (i % 3) * 30, i % 2 ? '#ff3d5acc' : '#ff8a5aaa');
      g.restore();
    }
  } else {
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 70; i++) {
      const x = (((i * 97.3 - cam * 0.04) % W) + W) % W,
        y = -oy + ((i * 53.7) % (oy + 190));
      g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + (i % 4) * 0.5) + i));
      if (i % 11) circle('#fff', x, y, 0.7 + (i % 3) * 0.45);
      else {
        const r = 3 + (i % 3);
        box('#fff3c4', x - r, y - 0.6, r * 2, 1.2);
        box('#fff3c4', x - 0.6, y - r, 1.2, r * 2);
      }
    }
    const k = t % 6;
    if (k < 0.8) {
      g.globalAlpha = 1 - k / 0.8;
      const x = W * 0.85 - k * 260,
        y = 25 + k * 90;
      g.strokeStyle = '#eaf6ff';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 45, y - 16);
      g.stroke();
      circle('#fff', x, y, 2);
    }
  }
  g.restore();
}
