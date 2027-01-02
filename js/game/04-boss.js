// الزعيم والقذائف
function goHome() {
  stopPiano();
  state = 'menu';
  score = 0;
  lives = DF.lives;
  load(0);
  music.pause();
  clear();
  show('اجمع النجوم ووصل للقصر', 'ابدأ اللعب');
}
$('#home').onclick = () => goHome();
$('#restart').onclick = () => {
  stopPiano();
  lives = DF.lives;
  load(li);
  state = 'pause';
  $('#go').click();
};
$('#back').onclick = (e) => {
  e.currentTarget.blur();
  const m = $('#menu'),
    c = $('#closet');
  if (state === 'pause') $('#go').click();
  else if (state !== 'menu') goHome();
  else if (c.classList.contains('open') || m.classList.contains('help')) {
    c.classList.remove('open');
    m.classList.remove('help');
  } else history.back();
};
$('#bk').onclick = (e) => {
  e.currentTarget.blur();
  pause();
};
const castle = new Image();
castle.src = 'assets/images/garden/castle.png';
const BA = {
  idle: [seq(0, 0, 4), 6],
  walk: [seq(0, 5, 9), 10],
  run: [seq(1, 0, 9), 16],
  jump: [seq(2, 0, 5), 9],
  shoot: [seq(3, 0, 7), 10],
  hurt: [seq(4, 0, 3), 10],
  die: [seq(4, 4, 7), 4],
};
let boss = null,
  shots = [],
  cool = 0;
function fire() {
  stopPiano();
  if (state !== 'play' || cool > 0 || p.hurt > 0) return;
  if (jj || yz || sh || lj) {
    cool = 0.4;
    throwT = 0.4;
    p.tq = 1;
    return;
  }
  if (pk) {
    cool = 0.45;
    throwT = 0.45;
    p.tq = 1;
    return;
  }
  if (!riding) mount();
  if (!riding) return;
  cool = 0.35;
  for (let i = 0; i < 8; i++)
    parts.push({
      x: p.x + p.f * 34,
      y: p.y - muzzle(),
      vx: p.f * (40 + Math.random() * 90),
      vy: Math.random() * 90 - 45,
      l: 0.25,
      c: i % 2 ? '#f0ccff' : '#8a3cff',
    });
  shots.push({ x: p.x + p.f * 34, y: p.y - muzzle(), v: p.f * 520 });
  sweep(1900, 240, 0.17, 0.18, 'sawtooth'), sweep(2600, 700, 0.1, 0.1);
}
function pianoWall(im, x, y, w, bot) {
  const W0 = im.width,
    k = w / W0;
  if (!W0) return;
  const cap = 170,
    h = cap * k,
    mid = im.height - cap * 2;
  g.drawImage(im, 0, 0, W0, cap, x, y, w, h);
  for (let yy = y + h; yy < bot - h; yy += mid * k) {
    const d = Math.min(mid * k, bot - h - yy);
    g.drawImage(im, 0, cap, W0, d / k, x, yy, w, d + 1);
  }
  g.drawImage(im, 0, im.height - cap, W0, cap, x, bot - h, w, h);
}
function bossStep(dt) {
  if (world) return iceBoss(dt);
  const B = boss;
  B.t += dt;
  B.cd -= dt;
  B.inv -= dt;
  const rage = B.hp <= 5;
  const go = (an, d) => {
    B.an = an;
    B.t = 0;
    B.cd = d;
    B.shot = false;
  };
  if (B.hp <= 0) {
    if (B.an !== 'die') go('die', 2);
    if (B.cd < 0) {
      state = 'over';
      score += 500;
      music.pause();
      show('فزت على الزعيم عبد الفتاح السوسي! نقاطك: ' + score, 'العب من جديد');
      $('#credit').hidden = false;
      result(4, true);
      $('#menu').dataset.mode = 'win';
    }
  } else {
    if (B.an !== 'shoot' && B.an !== 'hurt' && B.an !== 'jump') B.f = p.x < B.x ? -1 : 1;
    if (B.an === 'walk' || B.an === 'run') {
      B.x += B.dir * (B.an === 'run' ? 190 : 90) * dt;
    }
    if (B.an === 'jump') {
      B.x += B.dir * 140 * dt;
      B.vy += 1200 * dt;
      B.y = Math.min(GY, B.y + B.vy * dt);
    }
    if (B.an === 'shoot' && !B.shot && B.t > 0.6) {
      B.shot = true;
      shots.push({
        x: B.x + B.f * 55,
        y: GY - (Math.random() < 0.5 ? 20 : 60),
        v: B.f * (rage ? 390 : 300) * DF.s,
        foe: 1,
      });
      beep(180, 0.3, 0.1, 'sawtooth');
    }
    if (B.cd < 0 && (B.an !== 'jump' || B.y >= GY)) {
      B.dir = Math.abs(p.x - B.x) < 220 ? (B.x < 450 ? 1 : -1) : p.x < B.x ? -1 : 1;
      if (B.an !== 'shoot' && Math.random() < (rage ? 0.65 : 0.5)) {
        B.f = p.x < B.x ? -1 : 1;
        go('shoot', Math.max(0.8, 1 / DF.s));
      } else {
        const r = Math.random();
        if (r < 0.25) {
          go('jump', 0.3);
          B.vy = -520;
        } else if (r < 0.75) go(rage ? 'run' : 'walk', 0.8);
        else go('idle', rage ? 0.3 : 0.8);
      }
    }
  }
  B.x = Math.max(60, Math.min(840, B.x));
  const b = hurtBox();
  if (B.hp > 0 && b.r > B.x - 20 && b.l < B.x + 20 && b.b > B.y - 85 && b.t < B.y) hurt(false);
}
function shotStep(dt) {
  cool -= dt;
  const b = hurtBox();
  for (const s of shots) {
    s.x += s.v * dt;
    if (s.pump) {
      for (const f of world === 1 || world === 4 ? [] : foes)
        if (!f.dead && !s.hits.has(f) && Math.abs(f.x - s.x) < 36 && Math.abs(s.y - f.y) < 55) {
          s.hits.add(f);
          f.hp = 0;
          f.inv = 0.5;
          burst(f.x, f.y, 16);
          if (f.hp < 1) {
            f.dead = 1;
            score += 50;
          }
        }
      for (const o of shots) if (o.foe && Math.abs(o.x - s.x) < 30 && Math.abs(o.y - s.y) < 36) o.dead = 1;
      if (
        boss &&
        boss.hp > 0 &&
        !s.hits.has(boss) &&
        boss.inv <= 0 &&
        Math.abs(boss.x - s.x) < 34 &&
        s.y > boss.y - 100 &&
        s.y < boss.y + 10
      ) {
        s.hits.add(boss);
        boss.hp = Math.max(0, boss.hp - 3);
        boss.inv = 0.9;
        boss.an = 'hurt';
        boss.t = 0;
        boss.cd = 0.4;
        boss.y = GY;
        score += 200;
        shake = 0.3;
        burst(s.x, s.y, 22);
        beep(320, 0.3, 0.15);
      }
      continue;
    }
    if (s.foe) {
      if (b.r > s.x - 14 && b.l < s.x + 14 && b.b > s.y - 8 && b.t < s.y + 8) {
        s.dead = 1;
        if (!(p.roll > 0)) hurt(false);
      }
    } else {
      for (const f of world === 1 || world === 4 ? [] : foes)
        if (!s.dead && !f.dead && Math.abs(f.x - s.x) < 24 && Math.abs(s.y - f.y) < 42) {
          s.dead = 1;
          f.hp--;
          f.inv = 0.5;
          burst(s.x, s.y, 14);
          beep(320, 0.2, 0.1);
          score += 20;
          if (f.hp < 1) {
            f.dead = 1;
            score += 50;
            burst(f.x, f.y, 20);
          }
        }
      for (const o of shots)
        if (o.foe && !o.dead && Math.abs(o.x - s.x) < 24 && Math.abs(o.y - s.y) < 16) {
          o.dead = s.dead = 1;
          burst(s.x, s.y, 10);
        }
      if (
        boss &&
        !s.dead &&
        boss.hp > 0 &&
        boss.inv <= 0 &&
        Math.abs(boss.x - s.x) < 24 &&
        s.y > boss.y - 95 &&
        s.y < boss.y
      ) {
        s.dead = 1;
        boss.hp--;
        shake = 0.22;
        boss.inv = 0.9;
        boss.an = 'hurt';
        boss.t = 0;
        boss.cd = 0.4;
        boss.y = GY;
        score += 100;
        burst(s.x, s.y, 14);
        beep(320, 0.2, 0.1);
      }
    }
  }
  for (const s of shots)
    if (s.milk) {
      s.vy += 360 * dt;
      s.y += s.vy * dt;
      if (s.y > GY) s.dead = 1;
      if (s.dead) {
        for (let i = 0; i < 12; i++)
          parts.push({
            x: s.x,
            y: s.y,
            vx: Math.random() * 180 - 90,
            vy: -Math.random() * 140,
            l: 0.5,
            c: i % 3 ? '#ffd23f' : '#e8942a',
            g: 1,
          });
        sweep(220, 90, 0.12, 0.15, 'sine');
      }
    }
  shots = shots.filter((s) => !s.dead && (!s.l || (s.l -= dt) > 0) && Math.abs(s.x - p.x) < 900);
}

// ground: [x,end] | plat: [x,y,w] | beam: [x,w] | foe: [x,range]
