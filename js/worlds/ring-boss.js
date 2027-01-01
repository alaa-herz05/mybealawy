// زعيم الحلبة: كوتش عطاء
const BI = Object.assign(new Image(), { src: 'assets/images/ring/boss.png' });
// كل فريم: [س، ص، عرض، ارتفاع، مرساة، رفع عن الأرض، الورقة]
const A = {};
for (const [n, l] of Object.entries({"stand":[[627,213,117,191,58,0,0],[746,213,126,191,62,0,0],[874,213,116,191,58,0,0],[992,213,120,191,60,0,0]],"pose":[[515,213,110,194,55,0,0],[0,213,144,196,72,0,0],[146,213,120,196,60,0,0],[268,213,133,196,66,0,0]],"walk":[[1428,411,118,162,59,0,0],[1318,411,108,171,54,0,0],[486,411,110,174,55,0,0],[598,411,106,174,53,0,0],[706,411,110,174,55,0,0],[818,411,118,174,60,0,0]],"run":[[0,600,154,162,68,0,0],[1184,411,132,172,46,0,0],[299,600,134,158,37,14,0],[156,600,141,160,31,12,0],[796,600,138,155,51,17,0]],"guard":[[252,411,110,179,55,3,0],[1240,213,124,187,62,1,0],[1366,213,117,187,58,1,0],[0,411,118,187,60,1,0]],"happy":[[1114,213,124,188,63,11,0],[0,0,125,211,63,7,0],[423,0,113,207,52,0,0]],"angry":[[364,411,120,177,60,0,0],[938,411,125,174,62,0,0],[1065,411,117,174,58,0,0],[120,411,130,180,67,0,0]],"ko":[[657,600,137,157,66,3,0],[1353,764,169,146,82,3,0],[342,1065,153,117,76,3,0],[497,1065,182,102,90,3,0],[803,1065,198,68,100,1,0]],"sleep":[[936,600,146,153,73,2,0],[153,1065,187,126,94,1,0],[1029,918,180,135,90,2,0]],"jab":[[813,764,116,149,58,0,1],[1191,764,160,147,57,0,1],[0,918,137,145,63,0,1],[1084,600,224,153,72,0,1],[1310,600,112,153,59,0,1]],"hook":[[937,918,90,138,47,0,1],[931,764,109,148,57,0,1],[0,764,156,152,72,0,1],[158,764,267,152,102,0,1]],"upper":[[427,764,90,152,47,2,1],[554,918,95,142,50,2,1],[1424,600,92,153,43,2,1],[1292,0,165,200,71,0,1],[403,213,110,195,58,2,1]],"combo":[[1421,918,94,128,45,0,1],[0,1065,151,128,45,0,1],[315,918,138,143,47,0,1],[651,918,148,142,50,0,1],[801,918,134,141,46,0,1],[139,918,174,145,52,0,1],[689,764,122,151,51,0,1],[519,764,168,152,58,0,1],[455,918,97,143,45,0,1],[435,600,220,158,72,0,1]],"wind":[[1042,764,147,148,74,0,1]],"glove":[[681,1065,120,91,60,29,1]],"big":[[1211,918,208,129,104,1,1]],"burst":[[845,0,137,202,68,1,1]],"demp":[[127,0,294,208,107,0,2],[984,0,306,201,78,0,2],[538,0,305,203,84,0,2]]}))
  A[n] = l.map(([x, y, w, h, c, dy, s]) => ({ x, y, w, h, c, dy, s }));
// [تحضير، مدة كاملة]
const BT = [[0.45, 1.5], [0.6, 1.4], [0.75, 1.5], [0.25, 1.75], [0.5, 2.1]];
const BOSSN = ['JAB & CROSS', 'HOOK', 'UPPER CUT', 'COMBO', 'DEMPSEY ROLL'];
let AC = null;
function boxer(b, x, y, d, k) {
  g.save();
  g.translate(x, y);
  g.scale(d, 1);
  g.drawImage(BI, b.x, b.y, b.w, b.h, -b.c * k, -(b.h + b.dy) * k, b.w * k, b.h * k);
  g.restore();
}
// مقياس كل ورقة حتى يبقى حجم الكوتش ثابتاً
const kof = (b) => [0.5, 0.66, 0.5][b.s];
function acBossInit() {
  if (AC && AC.key === foes) return;
  AC = { key: foes, x: 520, d: -1, hp: 20, inv: 0, st: 'intro', t: 0, cd: 1.6, next: 0, fx: 0, mood: 0, gate: 0, block: 0 };
  if (li === 3) {
    stars = [];
    L.end = 99999;
  }
}
const acBossSet = (st) => Object.assign(AC, { st, t: 0, fx: 0, hit: 0 });
function acBossHit(n, dir) {
  const q = AC;
  // أثناء المراوغة لا يتأذى
  if (li !== 3 || q.hp <= 0 || q.inv > 0 || (q.st === 'a4' && q.t < BT[4][0])) return false;
  const free = q.st === 'idle' || q.st === 'walk' || q.st === 'guard';
  if (free && Math.random() < (q.st === 'guard' ? 0.75 : 0.2)) {
    acBossSet('guard');
    q.inv = 0.6;
    q.block = 0.5;
    dfx.push({ type: 'bam', x: q.x + q.d * 26, y: GY - 58, l: 0.18, max: 0.18 });
    beep(900, 0.08, 0.12, 'square');
    return true;
  }
  q.hp = Math.max(0, q.hp - n);
  q.inv = 0.8;
  score += 30;
  burst(q.x, GY - 55, 12);
  beep(200, 0.2, 0.12);
  if (!q.hp) {
    acBossSet('ko');
    haz = [];
    score += 500;
    shake = 0.4;
  } else if (free && q.mood <= 0 && Math.random() < 0.4) {
    q.mood = 6;
    acBossSet('angry');
  }
  return true;
}
function acBossHurt() {
  const before = lives + (riding ? 1 : 0);
  hurt(false);
  if (AC && state === 'play' && lives + (riding ? 1 : 0) < before && AC.mood <= 0 && Math.random() < 0.35) {
    AC.happy = 1;
    AC.mood = 7;
  }
}
function acBossStep(dt) {
  acBossInit();
  if (li !== 3) return;
  const q = AC;
  p.x = Math.max(30, Math.min(900, p.x));
  q.mood -= dt;
  q.block -= dt;
  q.t += dt;
  q.inv -= dt;
  // لا يبقى واقفاً أبداً بعد نفاد قلوبه
  if (q.hp <= 0 && q.st !== 'ko') acBossSet('ko');
  if (q.st === 'ko') {
    if (q.t > 2.8) {
      state = 'over';
      music.pause();
      show('فزتي على كوتش عطاء! نقاطك: ' + score, 'العبي من جديد');
      result(4, true);
      $('#menu').dataset.mode = 'win';
    }
    return;
  }
  for (const s of shots)
    if (!s.foe && !s.dead && Math.abs(s.x - q.x) < 30 && s.y > GY - 100 && s.y < GY && acBossHit(s.pump ? 2 : 1, 0) && !s.pump) s.dead = 1;
  if (q.st === 'ko') return;
  const dist = Math.abs(p.x - q.x),
    near = (r, h = 80) => rTouch(q.x + q.d * r * 0.5, GY, r, h);
  if (q.st[0] !== 'a' || q.st === 'angry') q.d = p.x < q.x ? -1 : 1;
  if (q.st === 'intro' || q.st === 'angry' || q.st === 'happy') {
    if (q.t > (q.st === 'intro' ? 1.4 : q.st === 'happy' ? 1.1 : 0.55)) acBossSet('idle');
  } else if (q.st === 'guard') {
    if (q.t > 1.1) acBossSet('idle');
  } else if (q.happy) {
    q.happy = 0;
    acBossSet('happy');
  } else if (q.st[0] !== 'a') {
    q.cd -= dt;
    const st = dist > 240 ? 'run' : dist > 75 ? 'walk' : 'idle';
    if (st !== q.st) acBossSet(st);
    // يرفع الدرع من وقت لآخر
    if (st !== 'run' && Math.random() < dt * 0.35) acBossSet('guard');
    q.x += q.d * (st === 'run' ? 180 : st === 'walk' ? 95 : 0) * DF.s * dt;
    if (q.cd < 0 && dist < 420) {
      // القدرات بالترتيب، وتتسارع عند نصف القلوب
      acBossSet('a' + (q.next++ % 5));
      q.cd = (q.hp > 10 ? 1.7 : 1) / DF.s;
    }
  } else {
    const k = +q.st[1],
      [wind, total] = BT[k],
      t0 = q.t;
    const once = (n, at) => t0 >= at && q.fx < n && (q.fx = n);
    const glove = (type, y, v) => haz.push({ type, x: q.x + q.d * 50, y, vx: q.d * v * DF.s, d: q.d, t: 0, life: 2.2 });
    if (k === 0) {
      if (once(1, wind)) glove('glove', GY - 48, 330);
      if (once(2, wind + 0.55)) glove('big', GY - 16, 300);
    } else if (k === 1) {
      if (once(1, wind)) glove('wind', GY, 310);
      if (t0 > wind && t0 < wind + 0.25 && near(90)) acBossHurt();
    } else if (k === 2) {
      if (once(1, 0.02)) haz.push({ type: 'upper', x: p.x, t: 0, life: 1.35 });
    } else if (k === 3) {
      if (dist > 55) q.x += q.d * 115 * dt;
      [0.45, 0.95, 1.5].forEach((at, i) => {
        if (once(i + 1, at)) {
          sweep(500, 120, 0.12, 0.2, 'sawtooth');
          shake = 0.15;
          if (near(85)) acBossHurt();
        }
      });
    } else {
      q.x += q.d * (t0 < wind ? 130 : 230) * DF.s * dt;
      if (t0 > wind && near(70, 55)) acBossHurt();
    }
    if (q.t > total && q.st[0] === 'a') acBossSet('idle');
  }
  if (state !== 'play') return;
  q.x = Math.max(60, Math.min(860, q.x));
  for (const h of haz) {
    h.t += dt;
    h.x += (h.vx || 0) * dt;
    if (h.t > h.life) h.dead = 1;
    if (h.type === 'upper') {
      if (h.t > 0.85 && !h.go) {
        h.go = 1;
        shake = 0.35;
        sweep(150, 900, 0.3, 0.25, 'sawtooth');
      }
      if (h.go && h.t < 1.1 && rTouch(h.x, GY, 44, 120)) acBossHurt();
    } else if (rTouch(h.x, h.type === 'wind' ? GY : h.y + 14, h.type === 'glove' ? 22 : 34, h.type === 'wind' ? 34 : 26)) {
      h.dead = 1;
      dfx.push({ type: 'bam', x: h.x, y: h.y - (h.type === 'wind' ? 24 : 0), l: 0.3, max: 0.3 });
      acBossHurt();
    }
    if (state !== 'play') return;
  }
  haz = haz.filter((h) => !h.dead);
  // القفز على رأسه أو الاصطدام به
  if (q.st !== 'ko' && rTouch(q.x, GY, 36, 80)) {
    if (p.vy > 80 && p.y < GY - 40) {
      acBossHit(1, 0);
      p.vy = -430;
      p.j = 1;
    } else if (q.inv <= 0 && q.st !== 'intro' && q.st !== 'happy') acBossHurt();
  }
}
function acBossFrame() {
  const q = AC,
    at = (a, fps) => a[Math.floor(t * fps) % a.length],
    seq = (a, u) => a[Math.max(0, Math.min(a.length - 1, Math.floor(u * a.length)))];
  if (piano && q.hp > 0) return at(A.sleep, 2);
  if (q.st === 'ko') return seq(A.ko, q.t / 1.1);
  if (q.st === 'happy') return at(A.happy, 8);
  if (q.st === 'angry') return at(A.angry, 10);
  if (q.st === 'walk') return at(A.walk, 9);
  if (q.st === 'run') return at(A.run, 12);
  if (q.st === 'guard') return at(A.guard, 7);
  if (q.st === 'intro') return at(A.pose, 3);
  if (q.st === 'idle') return at(Math.floor(t / 3) % 3 ? A.stand : A.pose, 5);
  const k = +q.st[1],
    u = q.t / BT[k][1];
  if (k === 0) return A.jab[q.t < 0.45 ? Math.floor(q.t / 0.15) : q.t < 0.75 ? 3 : q.t < 1 ? 1 : q.t < 1.25 ? 3 : 4];
  if (k === 1) return q.t < 0.6 ? A.hook[Math.floor(q.t / 0.2)] : A.hook[3];
  if (k === 2) return q.t < 0.75 ? A.upper[Math.floor(q.t / 0.25)] : q.t < 1.2 ? A.upper[3] : A.upper[4];
  if (k === 3) return seq(A.combo, u);
  return q.t < 0.5 ? A.demp[0] : A.demp[Math.floor((q.t - 0.5) * 7.5) % 3];
}
function acBossFx() {
  acBossInit();
  if (li !== 3 || !BI.naturalWidth) return;
  const q = AC,
    b = acBossFrame();
  g.save();
  g.imageSmoothingEnabled = true;
  // ظلال متتابعة أثناء ديمسي رول
  if (q.st === 'a4' && !piano)
    for (let i = 3; i > 0; i--) {
      g.globalAlpha = 0.28 - i * 0.06;
      boxer(b, q.x - q.d * i * 16, GY + 2, q.d, kof(b));
    }
  g.globalAlpha = q.inv > 0.4 && q.st !== 'ko' && Math.floor(t * 20) % 2 ? 0.45 : 1;
  const still = q.st === 'idle' || q.st === 'guard',
    hitK = q.block > 0 ? 0 : Math.max(0, q.inv - 0.6) / 0.2;
  const roll = q.st === 'a4' && !piano ? q.t * 11.8 : 0;
  g.save();
  g.translate(q.x - q.d * hitK * 5 + (roll ? Math.sin(roll) * 7 : 0), GY + 3 - (roll ? Math.abs(Math.sin(roll * 2)) * 4 : 0));
  if (roll) g.rotate(Math.sin(roll) * 0.06);
  g.rotate(q.st === 'run' ? q.d * 0.05 : -q.d * hitK * 0.09);
  g.scale(1 + hitK * 0.06, 1 - hitK * 0.06 + (still ? Math.sin(t * 4) * 0.012 : 0));
  boxer(b, 0, q.st === 'walk' ? -Math.abs(Math.sin(t * 9)) * 2 : 0, q.d, kof(b));
  if (roll && q.t > 0.5) {
    const u = ((q.t - 0.5) * 7.5) % 1;
    if (u < 0.35) {
      g.globalAlpha = 0.45 * (1 - u / 0.35);
      const prev = A.demp[(Math.floor((q.t - 0.5) * 7.5) + 2) % 3];
      boxer(prev, 0, 0, q.d, kof(prev));
      g.globalAlpha = 1;
    }
  }
  g.restore();
  // حلقة شحن توضّح أن قدرة قادمة
  if (/^a\d/.test(q.st) && q.t < BT[+q.st[1]][0] && !piano) {
    const u = q.t / BT[+q.st[1]][0];
    g.strokeStyle = '#ff4d6d';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(q.x, GY + 1, 34, 9, 0, t * 9, t * 9 + u * 6.28);
    g.stroke();
    glow(q.x, GY - 45, 20 + u * 35, 'rgba(255,60,100,0.28)');
  }
  if (q.block > 0) {
    g.strokeStyle = '#9fd4ff';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(q.x, GY - 48, 46, q.d > 0 ? -1.1 : Math.PI - 1.1, q.d > 0 ? 1.1 : Math.PI + 1.1);
    g.stroke();
  }
  g.globalAlpha = 1;
  for (const h of haz) {
    if (h.type === 'upper') {
      if (!h.go) {
        g.strokeStyle = '#ff3355';
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse(h.x, GY, 26 + Math.sin(t * 20) * 4, 7, 0, 0, 7);
        g.stroke();
      } else {
        const u = Math.min(1, (h.t - 0.85) / 0.18);
        g.globalAlpha = Math.max(0, (h.life - h.t) * 2.5);
        for (const [c, w] of [['#ff1f4b88', 44], ['#ff8a9e', 24], ['#fff', 9]]) {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(h.x - w / 2, GY);
          g.lineTo(h.x, GY - 130 * u);
          g.lineTo(h.x + w / 2, GY);
          g.fill();
        }
        // القفاز الصاعد من الأسفل
        g.translate(h.x, GY - 100 * u);
        g.rotate(-Math.PI / 2);
        boxer(A.glove[0], 0, 32, 1, 0.5);
        g.rotate(Math.PI / 2);
        g.translate(-h.x, -(GY - 100 * u));
        g.globalAlpha = 1;
      }
    } else if (h.type === 'wind') {
      for (let i = 2; i >= 0; i--) {
        g.globalAlpha = 1 - i * 0.3;
        boxer(A.wind[0], h.x - h.d * i * 20, GY + 2, h.d, 0.34);
      }
      g.globalAlpha = 1;
    } else {
      const c = h.type === 'big' ? A.big[0] : A.glove[0],
        k = h.type === 'big' ? 0.45 : 0.42;
      boxer(c, h.x, h.y + c.h * k * 0.5, h.d, k);
    }
  }
  for (const f of dfx)
    if (f.type === 'bam') boxer(A.burst[0], f.x, f.y + 45, 1, 0.45);
  g.restore();
}
function acBossHud() {
  if (!AC || AC.hp <= 0) return;
  g.save();
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  const y = H > W ? 126 : 80;
  g.textAlign = 'center';
  g.direction = 'rtl';
  g.font = 'bold 18px Tahoma,sans-serif';
  g.lineWidth = 4;
  g.strokeStyle = '#5a0c18';
  g.fillStyle = '#fff';
  g.strokeText('كوتش عطاء', W / 2, y - 20);
  g.fillText('كوتش عطاء', W / 2, y - 20);
  round('#2a0a14d8', W / 2 - 108, y - 13, 216, 44);
  for (let i = 0; i < 20; i++) {
    g.globalAlpha = i < AC.hp ? 1 : 0.22;
    heart(W / 2 - 90 + (i % 10) * 20, y - 1 + ((i / 10) | 0) * 19, 6.5);
  }
  g.restore();
}
