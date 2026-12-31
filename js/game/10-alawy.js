// الزي الرابع: نفس فريمات الصور، بترتيب أوضح للخطوات، ورأس ثابت، وسرعة مربوطة بالمسافة
const AF = {"walk":[[13,0,-2.7,139],[14,0,0.9,140],[12,6,-0.5,140],[12,7,-1.7,140],[12,5,0.5,140],[12,0,2.9,139]],"run":[[12,7,-1.0,140],[12,0,3.6,139],[12,5,1.1,140],[12,6,0.2,140],[13,0,-2.0,139],[12,3,-0.2,139]],"idle":[[15,0,2.2,140],[15,1,-1.4,140],[15,2,1.4,140],[15,3,-1.4,140],[15,4,-1.0,140],[15,5,2.5,140],[15,6,-2.1,140],[15,7,1.0,140]],"rwalk":[[0,0,1.1,140],[0,1,0.0,140],[0,2,0.5,140],[0,3,-2.0,140],[0,4,-1.0,140],[0,5,-3.4,140],[0,6,-3.3,140],[0,8,1.1,140],[0,9,0.0,140],[0,10,0.5,140]],"rrun":[[3,0,-1.4,140],[3,1,0.3,140],[3,2,1.7,140],[3,3,-0.3,140],[3,4,0.7,140],[3,5,0.0,140],[3,6,-0.3,140]],"ridle":[[0,0,0.9,140],[0,1,-0.2,140],[0,2,0.2,140],[0,1,-0.2,140]],"nwalk":[[0,0,-1.2,198],[0,1,0.0,198],[0,2,5.7,198],[0,1,0.0,198]],"nrun":[[2,0,0.9,198],[2,1,-0.8,198],[2,2,-0.3,198],[0,1,0.3,198]],"nidle":[[0,0,0.0,198]]};
const ride3 = RS[3],
  night3 = NI[3];
// دورة الحركة بوحدات اللعبة (المسافة المقطوعة في دورة كاملة)
const CYCLE = { walk: 64, run: 92, rwalk: 135, rrun: 150, nwalk: 84, nrun: 112 };
// يرجع true إذا رسم الشخصية، وإلا تُرسم بالطريقة الأصلية
function drawAlawy() {
  if (outfit !== 3 || pk || piano || state === 'dying') return false;
  const v = Math.abs(p.vx),
    night = riding && uni1,
    busy = beamT > 0 || cool > 0.15,
    special = p.hurt > 0 || p.hitT > 0;
  if (night && (busy || special || p.mt > 0 || p.sl > 0 || p.crouch || !p.on)) return false;
  if (!riding && (!p.on || p.crouch || special || busy || p.climb || p.an === 'win' || landT > 0)) return false;
  const run = v > (riding ? 250 : 190),
    move = v > 20;
  let set = (night ? 'n' : riding ? 'r' : '') + (move ? (run ? 'run' : 'walk') : 'idle'),
    im = night ? night3 : riding ? ride3 : gim,
    cw = night ? 240 : 140,
    ch = night ? 200 : 140,
    // حجم موحّد: رأس الشخصية راكبة = رأسها وهي ماشية
    k = night ? 137 / 240 : riding ? 0.48 : 0.6,
    f;
  if (riding && !night && (busy || !p.on || p.crouch || special)) {
    let r, c;
    if (busy) {
      // إطارا الإطلاق النظيفان فقط، والشعاع يرسمه المحرك
      [im, cw, ch] = [rim, 160, 160];
      [r, c] = [18 + (beamT > 0 ? 5 : 4), beamT > 0.45 || cool > 0.25 ? 0 : 1];
    } else if (!p.on) [r, c] = [3, p.vy < -220 ? 2 : p.vy < 0 ? 3 : p.vy < 220 ? 4 : 5];
    else if (p.crouch) [r, c] = [1, 4 + (move ? Math.floor(t * 8) % 3 : 0)];
    else [r, c] = [0, 0];
    f = [r, c, 0, ch === 160 ? 158 : 138];
  } else if (move) {
    const a = AF[set];
    f = a[Math.floor(((p.dist || 0) / CYCLE[set]) * a.length) % a.length];
  } else {
    const a = AF[set];
    f = a[Math.floor(t * (riding ? 4 : 5)) % a.length];
  }
  if (!ready(im)) return false;
  const [r, c, dx, base] = f,
    off = L.plat.find(([x, y, w]) => p.on && p.x > x - 8 && p.x < x + w + 8 && Math.abs(p.y - y) < 2)?.d || 0,
    squash = landT > 0 && riding ? 1 - landT * 0.4 : 1,
    pop = riding && p.mt > 0 ? 1 - p.mt * 0.4 : 1;
  g.save();
  g.translate(p.x, p.y + off);
  if (p.on) {
    g.fillStyle = '#10235f44';
    g.beginPath();
    g.ellipse(0, 0, riding ? 24 : 13, 3.5, 0, 0, 7);
    g.fill();
  }
  g.scale(p.f * pop, pop * squash);
  if (night && run) nightTrail();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, c * cw, r * ch, cw, ch, (dx - cw / 2) * k, -base * k, cw * k, ch * k);
  g.imageSmoothingEnabled = false;
  g.restore();
  return true;
}
// ارتفاع فوهة الليزر: أخفض مع اليونيكورن الأصغر
const muzzle = () => (p.crouch ? 26 : outfit === 3 && riding ? 34 : 52);
