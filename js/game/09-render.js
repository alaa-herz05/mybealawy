// الرسم والتشغيل
// صورة محمّلة وصالحة للرسم (الصورة الفاشلة تكسر drawImage)
const ready = (im) => !!im && im.complete && im.naturalWidth > 0;
const STILL = ['hero', 'hero1', 'hero2', 'hero_sw', 'hero3'].map((n) =>
  Object.assign(new Image(), { src: `assets/images/characters/${n}.png` }),
);
function drawStill(i) {
  const im = ready(STILL[i]) ? STILL[i] : STILL.find(ready);
  if (!im) return;
  const h = 66,
    w = (h * im.naturalWidth) / im.naturalHeight;
  g.imageSmoothingEnabled = true;
  g.drawImage(im, -w / 2, -h, w, h);
  g.imageSmoothingEnabled = false;
}
// الزي المتحرك، وإذا لم يتحمّل فالصفحة البديلة، ثم صورة ثابتة لنفس الزي
function drawHero(cf, d) {
  const nf = newFrame(),
    sheet = riding ? RS[outfit] : SH[outfit];
  if (nf && ready(nf[0])) {
    const [im, sx, sy, sw, dd] = nf;
    g.imageSmoothingEnabled = true;
    g.drawImage(im, sx, sy, sw, sw, -dd / 2, -dd, dd, dd);
    g.imageSmoothingEnabled = false;
  } else if (ready(sheet)) g.drawImage(sheet, cf[1] * 140, cf[0] * 140, 140, 140, -d / 2, -d, d, d);
  else drawStill(outfit);
}
// إعادة محاولة تحميل صور الشخصيات إذا انقطع الاتصال
for (const im of [...SH, ...RS, ...STILL, gim, rim, pum, pia, thr]) {
  let n = 0;
  const retry = () => {
    if (n++ < 5) {
      const src = im.src.split('?')[0];
      setTimeout(() => (im.src = src + '?retry=' + n), n * 1500);
    }
  };
  im.addEventListener('error', retry);
  if (im.complete && !im.naturalWidth && im.src) retry();
}
function box(c, x, y, w, h) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function star(x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      q = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fillStyle = '#ffd65a';
  g.fill();
  g.strokeStyle = '#3d2463';
  g.lineWidth = 2;
  g.stroke();
}
function circle(c, x, y, r) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}
function round(c, x, y, w, h) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect ? g.roundRect(x, y, w, h, h / 2) : g.rect(x, y, w, h);
  g.fill();
}
function draw() {
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  g.imageSmoothingEnabled = false;
  const oy = H - 360 - (touch ? (H > W ? H * 0.2 : 56) : 0),
    gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, L.sky[0]);
  gr.addColorStop(1, L.sky[1]);
  box(gr, 0, 0, W, H);
  cam += (Math.max(0, Math.min(p.x - W * 0.4, L.end + 140 - W)) - cam) * 0.12;
  g.translate(0, oy);
  box('#4a47c8', 0, -oy, W, oy + 10);
  if (world) iceBG();
  else if (bg.complete && bg.width) {
    const dh = 400,
      dw = (dh * bg.width) / bg.height,
      off = cam * 0.3 + t * 4,
      n = Math.floor(off / dw);
    g.imageSmoothingEnabled = true;
    for (let i = n; i * dw - off < W; i++) {
      g.save();
      g.translate(i * dw - off, GY + 20 - (dh * 790) / 941);
      if (i & 1) {
        g.translate(dw, 0);
        g.scale(-1, 1);
      }
      g.drawImage(bg, 0, 0, bg.width, 790, 0, 0, dw + 1, (dh * 790) / 941);
      const k = dh / 941;
      for (const [x, y, w, h] of [
        [392, 638, 126, 170],
        [1314, 630, 104, 178],
      ]) {
        g.save();
        g.beginPath();
        g.rect(x * k, y * k, w * k, h * k);
        g.clip();
        for (let j = 0; j < 22; j++) {
          const yy = y + ((j * 53 + t * (150 + (j % 4) * 40)) % h);
          box(j % 3 ? '#ffffffaa' : '#8fd8ff99', (x + ((j * 37) % w)) * k, yy * k, 1.5, 9);
        }
        g.restore();
        for (let j = 0; j < 7; j++) {
          const a = (t * 1.6 + j / 7) % 1;
          circle(
            `rgba(255,255,255,${0.8 * (1 - a)})`,
            (x + (w * j) / 6) * k,
            (y + h - 6 - Math.sin(a * 3.14) * 22) * k,
            1 + a * 4,
          );
        }
      }
      [
        [408, 495],
        [490, 527],
        [575, 537],
        [862, 380],
        [969, 322],
        [1626, 550],
        [243, 548],
        [1608, 668],
      ].forEach(([x, y], j) => {
        const a = (Math.sin(t * 2.5 + j * 2) + 1) / 2;
        g.globalAlpha = a;
        const r = 3 + a * 5;
        box('#fff', x * k - r, y * k - 0.7, r * 2, 1.4);
        box('#fff', x * k - 0.7, y * k - r, 1.4, r * 2);
        g.globalAlpha = 1;
      });
      g.restore();
    }
    g.imageSmoothingEnabled = false;
  }
  g.save();
  if (world === 2 || world === 3) {
    g.beginPath();
    L.ground.forEach(([a, b], i) => {
      const n = L.ground[i + 1];
      if (n) g.rect(b - cam, GY - 2, n[0] - b, H);
    });
    g.rect(-20, GY - 2, L.ground[0][0] - cam + 20, H);
    g.rect(L.ground[L.ground.length - 1][1] - cam, GY - 2, W + L.end, H);
    g.clip();
    box('#2a130acc', 0, GY - 2, W, 23);
  }
  // الحلبة بلا مياه
  if (world === 4) box('#0d0918', 0, GY + 20, W, H);
  const wg = g.createLinearGradient(0, GY + 20, 0, GY + 110);
  wg.addColorStop(0, '#7fd4ff');
  wg.addColorStop(1, '#1d1650');
  if (world !== 4) box(wg, 0, GY + 20, W, H);
  for (let i = 0; i < (world === 4 ? 0 : 24); i++)
    box(
      '#ffffff99',
      (((i * 83 - cam + t * 30) % W) + W) % W,
      GY + 26 + (i % 5) * 9 + Math.sin(t * 3 + i) * 2,
      18,
      2,
    );
  if (world === 2) ozCoffee();
  if (world === 3) box('#1c0a52', 0, GY + 12, W, H);
  g.restore();
  mood(oy);
  if (!world) box(['#2a1c6a2e', '#0000', '#14104c70', '#3a0a5a50'][li], 0, -oy, W, H);
  for (let i = 0; i < (world ? 0 : 5); i++) {
    const x = ((((i * 260 + t * (22 + i * 4) - cam * 0.4) % (W + 80)) + W + 80) % (W + 80)) - 40,
      y = 60 + ((i * 37) % 150) + Math.sin(t * 2 + i) * 14,
      a = Math.abs(Math.sin(t * 9 + i));
    for (const q of [-1, 1]) {
      g.fillStyle = ['#ff8fd0', '#ffd65a', '#9be7ff'][i % 3];
      g.beginPath();
      g.ellipse(x + q * 4 * a, y, 5 * a + 1, 6, q * 0.5, 0, 7);
      g.fill();
    }
    box('#3d2463', x - 1, y - 5, 2, 10);
  }
  for (let i = 0; i < 28; i++) {
    const x = (((i * 139 - cam * 0.6 - t * 12) % W) + W) % W,
      y = (i * 53 + t * (12 + (i % 5) * 4)) % GY;
    g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i);
    circle(i % 3 ? '#fff' : world ? '#aee4ff' : '#ffb3e6', x, y, i % 3 ? 1.5 : 3);
  }
  g.globalAlpha = 1;
  shake = Math.max(0, shake - 1 / 60);
  g.translate(-cam + (Math.random() - 0.5) * shake * 16, (Math.random() - 0.5) * shake * 12);
  g.imageSmoothingEnabled = true;
  const K = 0.46,
    TW = 1360 * K,
    near = (x, y) => Math.abs(p.x - x) < 34 && Math.abs(p.y - y) < 12;
  if (world) iceGround();
  else if (tile.width)
    for (const [a, b] of L.ground) {
      g.save();
      g.beginPath();
      g.rect(a, GY - 60, b - a, 600);
      g.clip();
      box('#5d3a8a', a, GY + 40, b - a, 500);
      for (let x = a + 14; x < b; x += 41) {
        circle('#7650a8', x, GY + 58 + ((x * 7) % 37), 6 + (x % 5));
        circle('#6b479c', x + 19, GY + 92 + ((x * 3) % 23), 4);
      }
      for (let i = Math.floor((a - cam * 0) / TW); i * TW < b; i++) {
        const X = i * TW;
        if (X + TW < cam - 20 || X > cam + W + 20) continue;
        g.save();
        g.translate(X, 0);
        if (i & 1) {
          g.translate(TW, 0);
          g.scale(-1, 1);
        }
        g.drawImage(tile, 70, 67, 1360, 104, 0, GY - 1, TW + 1, 104 * K);
        g.restore();
        CL.forEach(([sx, sw], n) => {
          const x = X + (sx + sw / 2 - 70) * K;
          if (x < a + 12 || x > b - 12 || x < cam - 60 || x > cam + W + 60) return;
          const key = i * 20 + n;
          let v = bend.get(key) || 0;
          const hit = near(x, GY),
            tg = hit ? Math.max(-0.55, Math.min(0.55, p.vx / 380)) : 0;
          v += (tg - v) * 0.16;
          bend.set(key, v);
          g.save();
          g.translate(x, GY + 1);
          g.transform(1, 0, -(v + Math.sin(t * 2 + x * 0.05) * 0.05), 1 - Math.abs(v) * 0.25, 0, 0);
          g.drawImage(tile, sx, 0, sw, 69, (-sw * K) / 2, -69 * K, sw * K, 69 * K);
          g.restore();
        });
      }
      g.restore();
      box('#2c1650', a - 1, GY + 2, 3, 500);
      box('#2c1650', b - 2, GY + 2, 3, 500);
    }
  if (sheet.width)
    L.plat.forEach((q, n) => {
      const [x, y, w] = q,
        on = p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2;
      q.d = (q.d || 0) + ((on ? 4 : 0) - (q.d || 0)) * 0.18;
      const m = Math.max(1, Math.round(w / 70)),
        uw = w / m,
        f = Math.floor(t * 7 + n * 3) % 10;
      if (world === 2 && li !== 1 && !L.boss) {
        const table = q[3] === 'table',
          im = OZ[(li ? 'r_' : 'd_') + (table ? 'table' : 'isle' + (n % 3))];
        if (im.width)
          smooth(() =>
            table
              ? g.drawImage(im, x - 6, y - 8 + q.d, w + 12, GY - y + 10 - q.d)
              : g.drawImage(im, x - 5, y - 4 + q.d, w + 10, Math.min(66, ((w + 10) * im.height) / im.width)),
          );
        return;
      }
      if (world === 4) ringPlat(x, y + q.d, w);
      for (let i = 0; world !== 4 && i < m; i++)
        g.drawImage(
          world ? (world > 2 ? RM.plats : world > 1 ? OZ.plats : IM.plats) : sheet,
          ((f + i * 3) % 10) * 150,
          0,
          150,
          160,
          x + i * uw - 4,
          y + q.d - 25,
          uw + 8,
          64,
        );
      if (world === 2) ozLamp(x + w / 2, y + q.d + 21);
    });
  g.imageSmoothingEnabled = false;
  for (const [x, y] of L.vine) {
    const X = x + 16;
    box('#4a2c18', X - 4, y - 8, 8, GY - y + 8);
    box('#b98252', X - 2, y - 8, 3, GY - y + 8);
    for (let v = y + 6; v < GY; v += 18) {
      circle('#4fae3a', X + (v % 36 < 18 ? -7 : 7), v, 4);
    }
    g.fillStyle = '#fff';
    g.font = 'bold 14px sans-serif';
    g.textAlign = 'center';
  }
  if (spk.width)
    for (const [x, w] of L.sp) {
      const dw = w + 12,
        dh = (dw * spk.height) / spk.width;
      g.imageSmoothingEnabled = true;
      g.drawImage(spk, x - 6, GY - dh + 4, dw, dh);
      g.imageSmoothingEnabled = false;
    }
  if (wall.width)
    for (const [x, w] of L.beam) {
      const sx = 0,
        dw = w + 16,
        k = dw / 180,
        X = x - 8,
        top = -oy,
        bot = GY - 44,
        th = 95 * k,
        bh = 115 * k;
      g.imageSmoothingEnabled = true;
      if (world === 4) {
        ringWall(X, bot);
        g.imageSmoothingEnabled = false;
        continue;
      }
      if (world > 2) {
        pianoWall(RM.wall, X, top, dw, bot);
        g.imageSmoothingEnabled = false;
        continue;
      }
      g.drawImage(
        world ? (world > 2 ? RM.wall : world > 1 ? OZ.wall : IM.wall) : wall,
        sx,
        0,
        180,
        95,
        X,
        top,
        dw,
        th,
      );
      g.drawImage(
        world ? (world > 2 ? RM.wall : world > 1 ? OZ.wall : IM.wall) : wall,
        sx,
        95,
        180,
        360,
        X,
        top + th - 1,
        dw,
        bot - bh - top - th + 2,
      );
      g.drawImage(
        world ? (world > 2 ? RM.wall : world > 1 ? OZ.wall : IM.wall) : wall,
        sx,
        455,
        180,
        115,
        X,
        bot - bh,
        dw,
        bh,
      );
      g.imageSmoothingEnabled = false;
    }
  for (const [x, y] of hts) {
    const Y = y + Math.sin(t * 4 + x) * 3;
    circle('#ff9bb855', x, Y, 17);
    heart(x, Y, 9 + Math.sin(t * 6));
  }
  for (const c of L.cp || CP[li]) {
    const ok = cp >= c;
    box('#2c1650', c - 3, GY - 64, 6, 64);
    box('#ffd65a', c - 1, GY - 63, 2, 62);
    circle('#ffd65a', c, GY - 66, 5);
    g.fillStyle = ok ? '#ff4fb0' : '#b9b3c9';
    g.strokeStyle = '#2c1650';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(c + 3, GY - 62);
    for (let i = 1; i <= 4; i++) g.lineTo(c + 3 + i * 8, GY - 62 + i * 2.5 + Math.sin(t * 6 - i) * 2);
    for (let i = 3; i >= 0; i--) g.lineTo(c + 3 + i * 8, GY - 40 - i * 1.5 + Math.sin(t * 6 - i) * 2);
    g.closePath();
    g.fill();
    g.stroke();
    if (ok && cpT > 0 && c === cp) {
      g.font = 'bold 16px sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 4;
      g.strokeText('CHECKPOINT', c, GY - 84);
      g.fillStyle = '#fff';
      g.fillText('CHECKPOINT', c, GY - 84);
    }
  }
  for (const f of foes) {
    if (f.dead || !fimg.complete) continue;
    if (world) {
      iceFoe(f);
      continue;
    }
    const fr = piano ? 0 : f.at > 0 ? 6 + Math.min(2, Math.floor(f.at * 5)) : Math.floor(t * 9 + f.a) % 6;
    g.fillStyle = '#0005';
    g.beginPath();
    g.ellipse(f.x, GY, 18, 4, 0, 0, 7);
    g.fill();
    g.save();
    g.translate(f.x, f.y);
    g.scale(f.d, 1);
    if (f.inv > 0 && Math.floor(t * 16) % 2) g.globalAlpha = 0.4;
    g.drawImage(fimg, fr * 130, f.k * 130, 130, 130, -36, -48, 72, 72);
    g.restore();
    for (let i = 0; i < DF.hp; i++)
      circle(i < f.hp ? '#ff4f6d' : '#ffffff77', f.x - (DF.hp - 1) * 6 + i * 12, f.y - 50, 4);
  }
  if (world === 1) dwarfFx();
  if (world === 4) ringFx();
  for (const [x, y] of stars) {
    const Y = y + Math.sin(t * 4 + x) * 3;
    circle('#fff7a855', x, Y, 16);
    star(x, Y, 11);
  }
  if (world) iceCastle();
  else if (!L.boss && castle.width) {
    const e = L.end + 40,
      ch = 225,
      cw = (ch * castle.width) / castle.height;
    g.fillStyle = '#fff3a033';
    g.beginPath();
    g.ellipse(e, GY - 90, cw * 0.7, 120, 0, 0, 7);
    g.fill();
    g.imageSmoothingEnabled = false;
    g.drawImage(castle, e - cw / 2, GY - ch + 3, cw, ch);
    for (let i = 0; i < 8; i++) {
      g.globalAlpha = (Math.sin(t * 3 + i * 1.7) + 1) / 2;
      star(e + Math.sin(i * 2.4) * cw * 0.6, GY - 60 - i * 22, 4);
    }
    g.globalAlpha = 1;
  }

  if (world && boss) iceBossDraw();
  else if (boss && bimg.complete) {
    const B = boss,
      [fr, fps] = BA[B.an],
      i = Math.floor(B.t * fps),
      once = ['shoot', 'hurt', 'die', 'jump'].includes(B.an),
      [r, c] = piano ? BA.die[0][3] : fr[once ? Math.min(i, fr.length - 1) : i % fr.length];
    g.save();
    g.translate(B.x, B.y + 3);
    g.scale(B.f, 1);
    if (B.inv > 0 && Math.floor(t * 14) % 2) g.globalAlpha = 0.5;
    g.drawImage(bimg, c * 280, r * 200, 280, 200, -49.5, -110, 154, 110);
    g.restore();
    if (B.an === 'shoot' && !B.shot) circle('#c04cff66', B.x + B.f * 45, B.y - 42, 6 + B.t * 16);
  }
  if (piano)
    for (const [x, y] of [
      ...foes.filter((f) => !f.dead).map((f) => [f.x, f.y - 52]),
      ...(boss ? [[boss.x, boss.y - 80]] : []),
    ]) {
      g.font = 'bold 16px sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 3;
      g.strokeStyle = '#2c1650';
      g.strokeText('Zzz', x + Math.sin(t * 3) * 4, y);
      g.fillStyle = '#fff';
      g.fillText('Zzz', x + Math.sin(t * 3) * 4, y);
    }
  if (jj) jojoFall();
  if (yz) yzFx();
  if (sh) shFx();
  if (lj) ljFx();
  for (const s of shots) {
    if (s.chess !== undefined) {
      yzShot(s);
      continue;
    }
    if (s.rose !== undefined) {
      jojoShot(s);
      continue;
    }
    if (s.ic) {
      iceShot(s);
      continue;
    }
    if (!s.foe && !s.milk && !s.pump && s.k === undefined) {
      drawBolt(s);
      continue;
    }
    if (s.pump) {
      pumpkin(s.x, s.y, Math.sign(s.v));
      continue;
    }
    if (s.milk) {
      cheese(s);
      continue;
    }
    if (s.k !== undefined) {
      g.save();
      g.translate(s.x, s.y);
      g.scale(Math.sign(s.v), 1);
      g.drawImage(fimg, s.k * 130, 910, 130, 130, -18, -18, 52, 52);
      g.restore();
      continue;
    }
    const c = s.foe ? '#a51cff' : '#ff4fd8',
      d = Math.sign(s.v);
    round(c + '66', s.x - 22, s.y - 8, 44, 16);
    round(c, s.x - 17, s.y - 5, 34, 10);
    round('#fff', s.x - 9 + d * 5, s.y - 2, 18, 4);
  }
  if (!pk) drawBeam();
  for (const q of parts) {
    if (q.n) {
      const x = q.x + Math.sin(q.l * 6) * 5,
        y = q.y;
      for (const [c, o] of [
        ['#fff', 2],
        [q.c, 0],
      ]) {
        circle(c, x, y, 4 + o);
        box(c, x + 2 - o, y - 15 - o, 2 + o * 2, 15 + o);
        box(c, x + 2 - o, y - 15 - o, 8 + o * 2, 3 + o * 2);
      }
    } else if (q.c) {
      g.fillStyle = q.c;
      g.beginPath();
      g.ellipse(q.x, q.y, 4, 2, q.x * 0.2 + t * 6, 0, 7);
      g.fill();
    } else star(q.x, q.y, 4);
  }
  const [fr, fps] = (riding ? RO[outfit] || RA : outfit ? BN : AN)[p.an === 'climb' ? 'idle' : p.an],
    i = Math.floor(p.at * fps),
    loop = !['up', 'fall', 'hurt'].includes(p.an),
    [row, col] = fr[loop ? i % fr.length : Math.min(i, fr.length - 1)];
  if (
    state === 'dying' ||
    p.hitT > 0 ||
    (!(p.inv > 0 && !SU && !UL && !LU && p.hurt <= 0 && Math.floor(t * 12) % 2) && img.complete)
  ) {
    const d = riding ? 96 : 84;
    if (lj) {
      drawLujy();
    } else if (sh) {
      drawShdshod();
    } else if (yz) {
      drawYazeed();
    } else if (jj) {
      drawJojo();
    } else if (drawAlawy()) {
    } else if (nightDraw()) {
    } else if (pk) {
      drawPk();
    } else if (piano && pia.width) {
      g.imageSmoothingEnabled = true;
      // 20 فريم لكل زي، ومثبتة على الأورغ حتى لا تهتز
      const k = 0.26;
      g.drawImage(pia, (Math.floor(piano.t * 9) % 20) * 260, outfit * 260, 260, 260, p.x - 146 * k, p.y + 3 - 256 * k, 260 * k, 260 * k);
      g.imageSmoothingEnabled = false;
    } else {
      g.save();
      g.translate(
        p.x,
        p.y +
          3 +
          (L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d ||
            0),
      );
      g.scale(p.f, 1);
      const cf =
        p.an === 'climb' ? [outfit ? 5 : 7, (outfit ? 6 : 8) + (Math.floor(p.ct || 0) % 4)] : [row, col];
      drawHero(cf, d);
      g.restore();
    }
  }
  {
    const b = $('#piano'),
      v = piano ? 0 : Math.ceil(pcd), // بدون عداد أثناء العزف
      txt = v ? String(v) : I('piano');
    if (b.dataset.v !== String(v)) {
      b.dataset.v = v;
      b.innerHTML = txt;
      b.style.background = piano
        ? '#ff8be0'
        : pcd > 0
          ? `conic-gradient(#ffd65a ${(1 - pcd / 30) * 360}deg,#b9b3c9 0)`
          : '#fff';
    }
  }
  if (pk) {
    const b = $('#pad .ride'),
      v = Math.ceil(scd);
    if (b.dataset.v !== String(v)) {
      b.dataset.v = v;
      b.innerHTML = v ? String(v) : I('pumpkin') + '<br>يقطينة';
    }
  }
  if (!pk) {
    const b = $('#pad .power'),
      v = Math.ceil(scd);
    if (b.dataset.v !== String(v)) {
      b.dataset.v = v;
      b.innerHTML = v
        ? String(v)
        : lj
          ? LJ_STORM
          : sh
          ? SH_YARN
          : yz
          ? YZ_KING
          : jj
          ? '<img class="ic" src="assets/images/characters/burst.png" alt="" style="object-fit:contain;width:1.9em;height:1.9em"><br>انفجار'
          : I('beam') + '<br>الشعاع';
    }
  }
  {
    const u = $('#hud'),
      v = `${lives}|${score}|${li}`;
    if (u.dataset.v !== v) {
      u.dataset.v = v;
      u.innerHTML = `${I('heart')} ${lives} ${I('star')} ${score} <b>${li + 1}/4</b>`;
    }
  }
  if (world === 1 && p.sleepy > 0) {
    g.font = 'bold 16px sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#d8f0ff';
    g.fillText('Zz', p.x + Math.sin(t * 4) * 6, p.y - 74);
  }
  if (world) iceSnow();
  if (boss && world) iceHud();
  if (world === 4 && li === 3) acBossHud();
  else if (boss && !world) {
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    const y = H > W ? 126 : 86;
    g.textAlign = 'center';
    g.direction = 'rtl';
    g.font = 'bold 18px Tahoma,sans-serif';
    g.lineWidth = 4;
    g.strokeStyle = '#3d2463';
    g.fillStyle = '#ffd65a';
    g.strokeText('عبد الفتاح السوسي', W / 2, y - 22);
    g.fillText('عبد الفتاح السوسي', W / 2, y - 22);
    round('#3d2463dd', W / 2 - 118, y - 14, 236, 28);
    g.font = '18px sans-serif';
    g.textAlign = 'center';
    for (let i = 0; i < 10; i++) {
      g.globalAlpha = i < boss.hp ? 1 : 0.25;
      heart(W / 2 - 99 + i * 22, y, 7);
      g.globalAlpha = 1;
    }
  }
}
let last = 0,
  acc = 0;
function loop(ms) {
  const d = Math.min((ms - last) / 1000 || 0, 0.1);
  last = ms;
  if (state === 'play' && !$('#rot').classList.contains('show')) {
    acc += d;
    while (acc >= 1 / 60 && state === 'play') {
      step(1 / 60);
      dfx = dfx.filter((q) => (q.l -= 1 / 60) > 0);
      parts = parts.filter((q) => (q.l -= 1 / 60) > 0);
      for (const q of parts) {
        q.x += q.vx / 60;
        q.y += q.vy / 60;
        if (q.g) q.vy += 6;
      }
      acc -= 1 / 60;
    }
  }
  if (!document.hidden) draw();
  requestAnimationFrame(loop);
}
addEventListener('resize', size);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clear();
    pause();
  }
});
addEventListener('blur', clear);
load(0);
size();
wear(outfit);
$('#menu').classList.add('show');
setWho(who);
requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js');

// إجبار العرض: شاشة تنبيه بالطول، وقفل الاتجاه حيث يدعمه المتصفح
rot();
addEventListener('resize', rot);
addEventListener('orientationchange', () => setTimeout(rot, 250));
addEventListener('pointerup', async (e) => {
  if (e.pointerType !== 'touch' || document.fullscreenElement) return;
  try {
    await document.documentElement.requestFullscreen();
    await screen.orientation.lock('landscape');
  } catch {}
});
