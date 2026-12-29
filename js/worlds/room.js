// تطويل أول ثلاث مراحل في غرفة الأحلام
const RMX = [
  {
    ground: [
      [3390, 4000],
      [4100, 4750],
    ],
    plat: [
      [3520, 230, 110],
      [3900, 165, 100],
      [4300, 225, 120],
    ],
    beam: [[3750, 90]],
    sp: [
      [3530, 44],
      [4350, 44],
    ],
    foe: [
      [0, 3620, 70],
      [0, 4150, 110],
      [0, 4470, 110],
    ],
    end: 4620,
  },
  {
    ground: [
      [4010, 4650],
      [4760, 5500],
    ],
    plat: [
      [4120, 230, 100],
      [4640, 180, 100],
      [5000, 225, 110],
    ],
    beam: [[4350, 100]],
    sp: [
      [4120, 44],
      [5050, 44],
    ],
    foe: [
      [0, 4480, 100],
      [0, 4850, 130],
      [0, 5180, 110],
    ],
    end: 5370,
  },
  {
    ground: [
      [4610, 5250],
      [5370, 6100],
    ],
    plat: [
      [4720, 230, 80],
      [5260, 170, 90],
      [5650, 225, 100],
    ],
    beam: [[4950, 100]],
    sp: [
      [4730, 44],
      [5640, 44],
    ],
    foe: [
      [0, 5080, 100],
      [0, 5450, 120],
      [0, 5760, 110],
    ],
    end: 5980,
  },
];
const longer = (l, i) => {
  const x = RMX[i];
  if (!x) return l;
  const o = { ...l, end: x.end };
  for (const k of ['ground', 'plat', 'beam', 'sp', 'foe']) o[k] = l[k].concat(x[k]);
  return o;
};
const RM = {};
for (const n of 'bg plats ground wall foes proj boss bproj surge moon star shelf f1 f2 f3 f4 bigf plant bear peng lamp desk bag door bed clock'.split(
  ' ',
))
  RM[n] = Object.assign(new Image(), {
    src: 'assets/images/dream-room/rm_' + n + (n === 'bg' ? '.jpg' : '.png'),
  });
(() => {
  let RL = null,
    picked = false;
  const dr = (n, x, y, h) => {
    const i = RM[n];
    if (i.width) pic(i, x - (h * i.width) / i.height / 2, y, (h * i.width) / i.height, h);
  };
  const R = {
    lv() {
      return (
        RL ||
        (RL = LV.map(longer).map((l, i) => ({
          ...l,
          name: ['باب الأحلام', 'حائط الذكريات', 'ليلة البيانو', 'قتال أبو الحرز'][i],
          foe: l.foe.map(([k, x, r]) => [(Math.random() * 4) | 0, x + ((Math.random() * 120 - 60) | 0), r]),
        })))
      );
    },
    iceBG() {
      const im = RM.bg;
      if (!im.width) return;
      const m = g.getTransform(),
        gy = m.d * (GY - 1) + m.f;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      const w = g.canvas.width,
        h = g.canvas.height,
        dw = Math.max(w, ((gy * 1672) / 755) * 0.75);
      pic(im, 0, 0, 1672, 755, (w - dw) / 2, 0, dw, gy);
      pic(im, 0, 780, 1672, 161, 0, gy, w, Math.max(1, h - gy));
      g.restore();
    },
    iceGround() {
      for (const [a, b] of L.ground) {
        g.save();
        g.beginPath();
        g.rect(a, GY - 8, b - a, 600);
        g.clip();
        box('#2a1178', a, GY + 20, b - a, 600);
        const im = RM.ground;
        if (im.width)
          for (let r = 2; r >= 0; r--)
            for (let x = a - (r % 2) * 75; x < b; x += 150) pic(im, x, GY - 3 + r * 30, 152, 40);
        g.restore();
      }
      // wall decorations, repeating every 340px
      for (let x = 150, i = 0; x < L.end + 200; x += 340, i++) {
        const s = Math.sin(t * 2 + i);
        if (i % 4 === 0) {
          for (const [n, dx, dy] of [
            ['f1', -58, 4],
            ['f2', 0, -8],
            ['f3', 58, 8],
          ]) {
            box('#d9c2ff99', x + dx, GY - 205 + dy, 1, 14);
            dr(n, x + dx, GY - 192 + dy, 50);
          }
        } else if (i % 4 === 1) {
          glow(x, GY - 190, 55 + s * 5, '#ff8ae866');
          dr('moon', x, GY - 222, 62);
          dr('star', x + 62, GY - 170 + s * 3, 32);
        } else if (i % 4 === 2) {
          dr('shelf', x, GY - 185, 60);
          dr('plant', x + 70, GY - 180, 72);
        } else {
          dr('bigf', x - 25, GY - 215, 86);
          dr('f4', x + 35, GY - 195, 48);
          dr('clock', x + 85, GY - 190, 34);
        }
        const q = x + 170;
        if (L.ground.some(([a, b]) => q > a + 60 && q < b - 60))
          [
            () => dr('bear', q, GY - 46, 48),
            () => {
              glow(q, GY - 64, 40 + s * 4, '#ffd9a066');
              dr('lamp', q, GY - 86, 88);
            },
            () => dr('desk', q, GY - 66, 68),
            () => dr('peng', q, GY - 40, 42),
            () => dr('bag', q, GY - 40, 42),
          ][i % 5]();
      }
    },
    iceCastle() {
      const e = L.boss ? 760 : L.end + 50;
      if (L.boss) {
        dr('bed', e, GY - 70, 72);
        return;
      }
      glow(e, GY - 70, 95 + Math.sin(t * 3) * 8, '#d79bffaa');
      dr('door', e, GY - 132, 134);
    },
    iceSnow() {
      for (let i = 0; i < 26; i++) {
        const x = (((i * 131 + Math.sin(t * 0.6 + i) * 30 - cam * 0.3) % W) + W) % W;
        g.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.7 + i));
        circle(i % 3 ? '#d9b8ff' : '#ffe9a0', x, GY - 10 - ((i * 43 + t * 10) % 240), 1.4 + (i % 3) * 0.5);
      }
      g.globalAlpha = 1;
    },
    iceFoe(f) {
      if (!RM.foes.width) return;
      const atk = f.at > 0,
        n = piano ? 0 : atk ? 4 + (f.at > 0.45) : Math.floor(t * 8 + f.a) % 4,
        bob = piano ? 0 : Math.abs(Math.sin(t * 8 + f.a)) * 3;
      g.fillStyle = '#10063055';
      g.beginPath();
      g.ellipse(f.x, GY, 20, 5, 0, 0, 7);
      g.fill();
      g.save();
      g.translate(f.x, GY + 2 - bob);
      g.scale(f.d, piano ? 1 + Math.sin(t * 2) * 0.04 : 1);
      if (f.inv > 0 && Math.floor(t * 16) % 2) g.globalAlpha = 0.4;
      pic(RM.foes, n * 240, f.k * 180, 240, 180, -55, -81, 110, 82);
      g.restore();
      for (let i = 0; i < DF.hp; i++)
        circle(
          i < f.hp ? '#ff4f6d' : '#ffffff77',
          f.x - (DF.hp - 1) * 6 + i * 12,
          GY - (f.k === 3 ? 84 : 66),
          4,
        );
    },
    iceFoeShot(f) {
      const d = f.d,
        x = f.x + d * 26,
        k = f.k;
      if (k === 0) {
        f.x += d * 30;
        oshot(x, GY - 22, d, 260, 'r0', { l: 0.7 });
      } else if (k === 1)
        for (let i = 0; i < 3; i++) oshot(x, GY - 30, d, 170 + i * 40, 'r1', { vy: -90 - i * 55, g: 380 });
      else if (k === 2)
        for (let i = 0; i < 2; i++) oshot(x - d * i * 22, GY - 30, d, 180, 'r2', { wave: i * 3 + 1 });
      else oshot(x, GY - 46, d, 160, 'r3', { wave: 0.5 });
      beep(k === 3 ? 520 : 300, 0.12, 0.06);
    },
    iceShot(s) {
      const o = s.oz,
        d = (s.v0 || s.v) < 0 ? -1 : 1,
        a = s.age || 0;
      g.save();
      g.translate(s.x, s.y);
      g.scale(d, 1);
      if (o[0] === 'r') {
        const k = +o[1],
          z = [50, 26, 30, 32][k];
        glow(0, 0, 18, '#ff9ad477');
        if (!k) g.rotate(a * 12);
        pic(RM.proj, k * 120, 0, 120, 120, -z / 2, -z / 2, z, z);
      } else {
        const i = { bk: 0, roll: 1, paint: 2, splash: 3, wave: 4, block: 5 }[o],
          z = [46, 48, 58, 80, 76, 44][i],
          h = (z * 4) / 3;
        if (i === 1 || i === 5) g.rotate(a * 9);
        if (i === 4) {
          g.translate(0, -14);
          g.scale(1, 1 + Math.sin(a * 20) * 0.12);
        }
        pic(RM.bproj, i * 120, 0, 120, 160, -z / 2, -h / 2, z, h);
      }
      g.restore();
    },
    iceBoss(dt) {
      const B = boss;
      B.t += dt;
      B.cd -= dt;
      B.inv -= dt;
      B.zz = 0;
      B.lc = (B.lc || 0) - dt;
      B.ac = (B.ac || 0) - dt;
      const rage = B.hp <= 8,
        k = (rage ? 1.3 : 1) * DF.s;
      const u = B.surge;
      if (u) {
        if (u.len < u.max) {
          u.len = Math.min(u.max, u.len + 400 * DF.s * dt);
          shake = Math.max(shake, 0.1);
          if (Math.random() < 0.6)
            parts.push({
              x: u.x + u.d * u.len,
              y: GY - 10,
              vx: Math.random() * 120 - 60,
              vy: -60 - Math.random() * 120,
              l: 0.4,
              c: '#cfc4d8',
              g: 1,
            });
        } else u.end += dt;
        const h = u.x + u.d * u.len,
          b = hurtBox();
        if (
          u.end < 0.25 &&
          B.hp > 0 &&
          b.b > GY - 20 &&
          b.r > Math.min(h, h - u.d * 55) &&
          b.l < Math.max(h, h - u.d * 55)
        )
          hurt(false);
        if (u.end > 1 || B.hp <= 0) B.surge = null;
      }
      const go = (an, d) => {
          B.an = an;
          B.t = 0;
          B.cd = d;
          B.shot = 0;
        },
        shot = (oz, y, v, o, q = B.f) => oshot(B.x + q * 40, y, q, v, oz, o);
      if (B.hp <= 0) {
        if (B.an !== 'die') go('die', 2.6);
        if (B.cd < 0) {
          state = 'over';
          score += 500;
          music.pause();
          show('فزتي على أبو الحرز! نقاطك: ' + score, 'العبي من جديد');
          $('#credit').hidden = false;
          result(4, true);
          $('#menu').dataset.mode = 'win';
        }
        return;
      }
      if (lives < B.lv && B.lc < 0 && Math.random() < 0.6 && B.an !== 'jump') {
        go('laugh', 1.2);
        B.lc = 7;
        for (let i = 0; i < 4; i++) beep(420 - i * 40, 0.09, 0.1);
      }
      B.lv = lives;
      if (B.an === 'hurt' && B.ac < 0 && Math.random() < 0.4) {
        go('angry', 0.9);
        B.ac = 6;
        shake = 0.2;
      }
      if (['idle', 'walk', 'run'].includes(B.an)) B.f = p.x < B.x ? -1 : 1;
      if (B.an === 'walk' || B.an === 'run')
        B.x += B.f * (B.an === 'run' ? 190 : 80) * Math.min(1, B.t * 4) * dt;
      if (B.an === 'jump') {
        B.x += B.vx * dt;
        B.vy += 1300 * dt;
        B.y = Math.min(GY, B.y + B.vy * dt);
        if (B.y >= GY && B.vy > 0) {
          shake = 0.45;
          sweep(160, 40, 0.4, 0.3, 'sawtooth');
          burst(B.x, GY - 8, 22);
          for (const q of [-1, 1]) shot('wave', GY - 6, 190, { l: 1 }, q);
          go('idle', 0.6);
        }
      }
      const due = (a) => B.an === a && !B.shot && B.t > 0.45 && (B.shot = 1);
      if (due('epoxy')) {
        shot('bk', GY - 55, 230, { vy: -120, g: 330 });
        sweep(700, 200, 0.2, 0.15);
      }
      if (due('roll')) {
        shot('roll', GY - 20, 300);
        sweep(300, 600, 0.2, 0.15);
      }
      if (due('paint')) {
        shot('paint', GY - 55, 260, { vy: -60, g: 230 });
        if (rage) shot('paint', GY - 55, 180, { vy: -190, g: 330 });
        sweep(900, 300, 0.2, 0.15);
      }
      if (due('cement')) {
        shake = 0.35;
        const x = B.x + B.f * 45;
        B.surge = { x, d: B.f, len: 0, end: 0, max: Math.max(90, (p.x - x) * B.f + 15) };
        sweep(120, 50, 0.5, 0.3, 'sawtooth');
      }
      if (due('block')) {
        shot('block', Math.random() < 0.5 ? GY - 55 : GY - 18, 320);
        sweep(250, 90, 0.3, 0.2, 'sawtooth');
      }
      if (B.cd < 0 && B.an !== 'jump') {
        const list = ['jump', 'epoxy', 'roll', 'paint', 'cement', 'block', 'walk', 'run'].filter(
            (a) => a !== B.last,
          ),
          a = ['idle', 'hurt', 'laugh', 'angry'].includes(B.an)
            ? list[(Math.random() * list.length) | 0]
            : 'idle';
        B.f = p.x < B.x ? -1 : 1;
        if (a === 'idle') go(a, 0.55 / k);
        else {
          B.last = a;
          go(a, { jump: 2, walk: 0.9, run: 0.7, cement: 1.7 }[a] || 1);
          if (a === 'jump') {
            B.vy = -560;
            B.vx = (p.x - B.x) * 1.15;
          }
        }
      }
      B.x = Math.max(60, Math.min(840, B.x));
      const b = hurtBox();
      if (b.r > B.x - 22 && b.l < B.x + 22 && b.b > B.y - 85 && b.t < B.y) hurt(false);
    },
    iceBossDraw() {
      const B = boss,
        lost = state === 'dying' || (state === 'over' && B.hp > 0),
        a = lost ? 'scold' : piano ? 'sleep' : B.an;
      // row, frames, fps, loop
      const [r, fr, fps, loop] = {
        idle: [5, [0], 1],
        walk: [0, [0, 1, 2, 3], 8, 1],
        run: [1, [0, 1, 2, 3], 13, 1],
        jump: [2, [0, 1, 2, 3], 4],
        angry: [3, [0, 1, 2], 5],
        hurt: [3, [2], 1],
        laugh: [4, [0, 1], 7, 1],
        scold: [5, [0, 1, 2, 1, 2, 3], 3, 1],
        sleep: [6, [0, 1, 2, 3, 4], 3],
        die: [7, [0, 1, 2, 3], 3],
        epoxy: [8, [0, 1, 2, 3, 4], 8],
        roll: [9, [0, 1, 2, 3, 4], 8],
        paint: [10, [0, 1, 2, 3, 4], 8],
        cement: [11, [0, 1, 2, 3], 7],
        block: [12, [0, 1, 2, 3, 4, 5], 9],
      }[a];
      if (piano || lost) B.zz = B.zz || t;
      else B.zz = 0;
      const i = Math.floor((B.zz ? t - B.zz : B.t) * fps),
        c =
          a === 'jump'
            ? B.y >= GY
              ? B.t < 0.15
                ? 0
                : 3
              : B.vy < 0
                ? 1
                : 2
            : fr[loop ? i % fr.length : Math.min(i, fr.length - 1)];
      if (!RM.boss.width) return;
      const u = B.surge,
        S = RM.surge;
      if (u && S.width) {
        g.save();
        g.globalAlpha = Math.min(1, (1 - u.end) * 2);
        for (let o = 0; o < u.len; o += 44) {
          const w = Math.min(52, u.len - o + 8),
            near = u.len - o,
            h = (near < 70 ? 58 : 40) * Math.min(1, 0.3 + near / 45) * (1 - Math.max(0, u.end - 0.4));
          g.drawImage(
            S,
            (o * 3.1) % (S.width - 150),
            0,
            150,
            S.height,
            u.x + u.d * o - (u.d < 0 ? w : 0),
            GY + 4 - h,
            w,
            h,
          );
        }
        g.restore();
      }
      const air = a === 'jump',
        moving = a === 'walk' || a === 'run',
        bob = moving ? Math.abs(Math.sin((B.t * fps * Math.PI) / 2)) * 2.5 : 0,
        sq =
          air && B.y < GY
            ? 1 + Math.min(0.07, Math.abs(B.vy) / 8000)
            : 1 + Math.sin(t * 3) * (a === 'idle' ? 0.02 : 0);
      g.fillStyle = '#10063066';
      g.beginPath();
      g.ellipse(B.x, GY, 32, 7, 0, 0, 7);
      g.fill();
      g.save();
      g.translate(B.x, B.y + 3 - bob - (a === 'laugh' ? Math.abs(Math.sin(t * 13)) * 4 : 0));
      g.scale(B.f * (2 - sq), sq);
      if (B.inv > 0 && Math.floor(t * 14) % 2) g.globalAlpha = 0.5;
      if (B.hp <= 8 && B.hp > 0 && !piano) glow(0, -48, 62 + Math.sin(t * 9) * 6, '#ff5a8e55');
      pic(RM.boss, c * 260, r * 180, 260, 180, -104, -142, 208, 144);
      g.restore();
      if (a === 'sleep' && i > 2) {
        g.fillStyle = '#fff';
        g.font = 'bold 18px Tahoma';
        for (let j = 0; j < 3; j++)
          g.fillText('z', B.x + 18 + j * 12, B.y - 48 - j * 14 - Math.sin(t * 3 + j) * 3);
      }
    },
    iceHud() {
      g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
      const y = H > W ? 126 : 80;
      g.textAlign = 'center';
      g.direction = 'rtl';
      g.font = 'bold 18px Tahoma,sans-serif';
      g.lineWidth = 4;
      g.strokeStyle = '#22095e';
      g.fillStyle = '#fff';
      g.strokeText('أبو الحرز', W / 2, y - 20);
      g.fillText('أبو الحرز', W / 2, y - 20);
      round('#22095ecc', W / 2 - 108, y - 13, 216, 44);
      for (let i = 0; i < 20; i++) {
        g.globalAlpha = i < boss.hp ? 1 : 0.22;
        heart(W / 2 - 90 + (i % 10) * 20, y - 1 + ((i / 10) | 0) * 19, 6.5);
      }
      g.globalAlpha = 1;
    },
  };
  for (const n in R) {
    const o = window[n];
    window[n] = (...a) => (world === 3 ? R[n](...a) : o(...a));
  }
  // forced map picker
  const box_ = document.createElement('div');
  box_.id = 'maps';
  box_.dir = 'rtl';
  box_.innerHTML = '<h2>اختاري خريطتك</h2>';
  const w = document.querySelector('#worlds');
  box_.append(w);
  box_.insertAdjacentHTML('beforeend', '<button id="close">رجوع</button>');
  document.body.append(box_);
  const pick = document.querySelector('#pick'),
    open = () => box_.classList.add('open'),
    shut = () => box_.classList.remove('open');
  pick.onclick = open;
  box_.querySelector('#close').onclick = shut;
  w.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    picked = true;
    pick.textContent = '🗺️ ' + b.textContent;
    shut();
  });
  document.querySelector('#go').addEventListener(
    'click',
    (e) => {
      if (!picked && state === 'menu') {
        e.stopImmediatePropagation();
        open();
      }
    },
    true,
  );
})();
