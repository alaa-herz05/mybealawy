// تحديث اللعبة
function step(dt) {
  t += dt;
  p.inv -= dt;
  p.hurt -= dt;
  jq -= dt;
  p.coy -= dt;
  const h = p.hurt > 0,
    l = !h && (K.left || K.tleft),
    r = !h && (K.right || K.tright),
    run = K.run || K.trun;
  pcd = Math.max(0, pcd - dt);
  if (piano) {
    piano.t += dt;
    piano.left -= dt;
    noteT -= dt;
    if (l || r || K.jump || K.tjump || K.down || K.tdown || jq > 0) stopPiano();
    else {
      if (noteT < 0) {
        noteT = 0.22;
        parts.push({
          x: p.x + Math.random() * 30 - 10,
          y: p.y - 62,
          vx: Math.random() * 60 - 20,
          vy: -35 - Math.random() * 30,
          l: 1.8,
          n: 1,
          c: ['#ff4fb0', '#7b5cff', '#2aa8ff', '#ffd65a'][(Math.random() * 4) | 0],
        });
      }
      return;
    }
  }
  // المسافة المقطوعة تحدد فريم المشي فلا تنزلق القدمان
  p.dist = (p.dist || 0) + Math.abs(p.vx) * dt;
  const under = L.beam.some(
    ([x, w]) => p.x + (riding ? 18 : 11) > x && p.x - (riding ? 18 : 11) < x + w && p.y > GY - 46,
  );
  p.crouch = !p.climb && p.on && !h && (!!(K.down || K.tdown) || under);
  const dir = (r ? 1 : 0) - (l ? 1 : 0),
    sp = (p.crouch ? 70 : riding ? (run ? 310 : 210) : run ? 250 : 150) * (world === 1 && p.sleepy > 0 ? 0.5 : 1);
  if (!h) {
    p.vx += (dir * sp - p.vx) * Math.min(1, dt * 14);
    if (dir) p.f = dir;
  }
  if (!pk) slideStep(dt, h);
  if (pk) {
    if (p.on && !h && (K.down || K.tdown) && Math.abs(p.vx) > 100 && !(p.roll > 0) && p.rcd <= 0) {
      p.roll = 0.7;
      p.rcd = 1.3;
      sweep(200, 500, 0.25, 0.15);
    }
    if (p.roll > 0) {
      p.roll -= dt;
      p.vx = p.f * 340;
      p.crouch = true;
      if (puff < 0.05) leaves(p.x - p.f * 14, p.y, 3, p.f);
    }
  }
  if (jq > 0 && !h && !under) {
    if (p.on || p.coy > 0) {
      p.vy = riding ? -590 : -530;
      p.on = false;
      p.coy = 0;
      p.j = 1;
      jq = 0;
      sweep(260, 720, 0.18);
    } else if (p.j < 2) {
      p.vy = -470;
      p.j = 2;
      p.at = 0;
      jq = 0;
      sweep(480, 1100, 0.16), sweep(1320, 1760, 0.12, 0.16, 'triangle', 0.08);
    }
  }
  if (p.j && !(K.jump || K.tjump) && p.vy < -220) p.vy = -220;
  const jh = K.jump || K.tjump,
    dh = K.down || K.tdown,
    v = !riding && !h && L.vine.find(([x, y]) => Math.abs(p.x - x) < 20 && p.y >= y - 2);
  if (v && !dir && ((jh && p.y > v[1]) || (dh && p.y < GY))) p.climb = 1;
  if (!v || dir) p.climb = 0;
  const oy = p.y,
    ox = p.x;
  p.vy = Math.min(p.vy + 1500 * dt, 700);
  p.x = Math.max(14, p.x + p.vx * dt);
  p.y += p.vy * dt;
  if (p.climb) {
    const m = jh ? -105 : dh ? 105 : 0;
    p.x = v[0];
    p.vx = 0;
    p.vy = 0;
    p.j = 0;
    jq = 0;
    p.f = 1;
    p.y = Math.max(v[1], Math.min(GY, oy + m * dt));
    if (m) p.ct = (p.ct || 0) + dt * 8;
    if ((m < 0 && p.y <= v[1]) || (m > 0 && p.y >= GY)) p.climb = 0;
  }
  for (const [x, w] of L.beam) {
    const b = hurtBox();
    if (b.r > x && b.l < x + w && b.t < GY - 46) {
      p.x = ox;
      p.vx = 0;
    }
  }
  const was = p.on,
    fall = p.vy;
  p.on = false;
  for (const [a, b] of L.ground)
    if (p.x > a - 6 && p.x < b + 6 && oy <= GY && p.y >= GY) {
      p.y = GY;
      p.vy = 0;
      p.on = true;
      if (
        p.x > a + 40 &&
        p.x < b - 40 &&
        !L.sp.some(([x, w]) => p.x > x - 60 && p.x < x + w + 60) &&
        !foes.some((f) => Math.abs(f.x - p.x) < 200)
      )
        safe = p.x;
    }
  for (const [x, y, w] of L.plat)
    if (p.x > x - 8 && p.x < x + w + 8 && p.vy >= 0 && oy <= y && p.y >= y) {
      p.y = y;
      p.vy = 0;
      p.on = true;
    }
  for (const [x, w] of L.sp)
    if (!p.climb && p.x + 9 > x && p.x - 9 < x + w && p.y > GY - 16) {
      hurt(false);
      if (state !== 'play') return;
      p.vy = -330;
      p.on = false;
    }
  if (p.on && !was && fall > 220) {
    sweep(180, 60, 0.1, 0.2, 'sine');
    leaves(p.x, p.y, 12, 0);
    landT = 0.14;
  }
  cpT -= dt;
  for (const c of L.cp || CP[li])
    if (c > cp && p.x >= c && p.on) {
      cp = c;
      cpT = 2;
      burst(c, GY - 55, 18);
      sweep(520, 1040, 0.18, 0.18, 'triangle');
      sweep(780, 1560, 0.22, 0.16, 'triangle', 0.14);
    }
  hts = hts.filter(([x, y]) => {
    const b = hurtBox();
    if (b.r > x - 13 && b.l < x + 13 && b.b > y - 13 && b.t < y + 13) {
      if (lives < DF.lives + 3) lives++;
      else score += 50;
      sweep(660, 1320, 0.2, 0.2, 'triangle');
      sweep(990, 1980, 0.2, 0.15, 'sine', 0.1);
      burst(x, y, 12);
      return false;
    }
    return true;
  });
  scd = Math.max(0, scd - dt);
  spT -= dt;
  landT -= dt;
  p.rcd = (p.rcd || 0) - dt;
  if (pk && idle > 3 && p.on) {
    danceT -= dt;
    if (danceT < 0) {
      danceT = 0.5;
      parts.push({
        x: p.x + Math.random() * 30 - 15,
        y: p.y - 66,
        vx: Math.random() * 40 - 20,
        vy: -35,
        l: 1.2,
        n: 1,
        c: ['#ff4fb0', '#ffd94f', '#7b5cff'][(Math.random() * 3) | 0],
      });
    }
  }
  beamStep(dt);
  nightStep(dt);
  puff -= dt;
  if (world === 2 || world === 3) ozShots(dt);
  throwT -= dt;
  if (p.tq && p.hurt > 0) p.tq = 0;
  if (jj) jojoStep(dt);
  if (lj) ljStep(dt);
  if (lj && p.tq && throwT <= 0.22) {
    p.tq = 0;
    ljThrow();
  }
  if (sh) shStep(dt);
  if (sh && p.tq && throwT <= 0.22) {
    p.tq = 0;
    shFlash();
  }
  if (yz) yzStep(dt);
  if (yz && p.tq && throwT <= 0.22) {
    p.tq = 0;
    yzThrow();
  }
  if (jj && p.tq && throwT <= 0.22) {
    p.tq = 0;
    jojoThrow();
  } else if (!jj && !yz && !sh && !lj && p.tq && throwT <= 0.32) {
    p.tq = 0;
    shots.push({ x: p.x + p.f * 28, y: p.y - (p.crouch ? 22 : 36), v: p.f * 400, vy: -90, milk: 1, l: 1.4 });
    sweep(300, 620, 0.14, 0.2, 'triangle');
  }
  if (p.on && Math.abs(p.vx) > 110 && puff < 0) {
    puff = 0.13;
    leaves(p.x - p.f * 10, p.y, 2, p.f);
  }
  if (p.on) p.j = 0;
  else if (was && p.vy >= 0) {
    p.coy = 0.1;
    p.j = 1;
  }
  if (boss) {
    p.x = Math.min(p.x, 880);
    bossStep(dt);
  }
  shotStep(dt);
  if (state !== 'play') return;
  if (p.y > GY + 140) return hurt(true);
  if (world === 1) hazardStep(dt);
  if (world === 4) ringStep(dt);
  if (state !== 'play') return;
  for (const f of foes) {
    if (world === 4) continue;
    if (world === 1) {
      dwarfStep(f, dt);
      if (state !== 'play') return;
      continue;
    }
    if (f.dead) continue;
    f.cd -= dt;
    f.inv -= dt;
    const fly = !world && (f.k < 2 || f.k === 6),
      near = Math.abs(p.x - f.x) < 330;
    if (f.at > 0) {
      if (world === 2) ozMove(f, dt);
      f.at += dt;
      if (f.at > 0.55 && !f.shot) {
        f.shot = 1;
        if (world) iceFoeShot(f);
        else
          shots.push({
            x: f.x + f.d * 28,
            y: fly ? GY - 52 : GY - 20,
            v: f.d * 190 * DF.s,
            foe: 1,
            k: f.k,
            l: 2.2,
          });
      }
      if (f.at > 0.9) f.at = 0;
    } else {
      f.x += f.d * (fly ? 65 : 45) * DF.s * dt;
      if (f.x > f.b) f.d = -1;
      if (f.x < f.a) f.d = 1;
      if (near && f.cd < 0) {
        f.d = p.x < f.x ? -1 : 1;
        f.at = 0.01;
        f.shot = 0;
        f.cd = (2.6 + Math.random()) / DF.s;
      }
    }
    f.y = fly
      ? GY - 46 + Math.sin(t * 3 + f.a) * 14
      : !world && f.k === 2
        ? GY - 24 - Math.abs(Math.sin(t * 3 + f.a)) * 26
        : GY - 24;
    const b = hurtBox();
    if (b.r > f.x - 18 && b.l < f.x + 18 && b.b > f.y - 18 && b.t < f.y + 20) {
      const ch = charging();
      if (p.vy > 80 || p.roll > 0 || ch) {
        f.dead = 1;
        if (!(p.roll > 0) && !ch) {
          p.vy = -360;
          p.j = 1;
        }
        score += 50;
        beep(220, 0.15);
        burst(f.x, f.y, 12);
      } else hurt(false);
      if (state !== 'play') return;
    }
  }
  const b = hurtBox();
  stars = stars.filter(([x, y]) => {
    if (b.r > x - 12 && b.l < x + 12 && b.b > y - 12 && b.t < y + 12) {
      score += 10;
      beep(988, 0.09);
      for (let i = 0; i < 8; i++)
        parts.push({ x, y, vx: Math.cos(i * 0.785) * 90, vy: Math.sin(i * 0.785) * 90, l: 0.4 });
      return false;
    }
    return true;
  });
  if (!L.boss && p.x > L.end && p.on) {
    score += 100;
    const last = li === LV.length - 1;
    beep(784, 0.4);
    if (last) {
      state = 'over';
      show('فزت! وصلت القصر، ونقاطك: ' + score, 'العب من جديد');
    } else {
      li++;
      state = 'next';
      show('المرحلة التالية: ' + lv()[li].name, 'يلا نكمّل');
      result(li, false);
    }
    p.an = 'win';
  }
  idle = dir || !p.on || K.jump || K.tjump || K.down || K.tdown ? 0 : idle + dt;
  if (idle > 10 && !boss) startPiano(true);
  const an = h
    ? 'hurt'
    : p.climb
      ? 'climb'
      : !p.on
        ? p.vy < 0
          ? p.j === 2
            ? 'dbl'
            : 'up'
          : 'fall'
        : p.crouch
          ? 'down'
          : Math.abs(p.vx) > 190
            ? 'run'
            : Math.abs(p.vx) > 25
              ? 'walk'
              : 'idle';
  if (an !== p.an) {
    p.an = an;
    p.at = 0;
  }
  p.at += dt;
}
