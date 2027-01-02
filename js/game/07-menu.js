// القوائم وتحميل المرحلة
LV.forEach((l) => (l.vine = []));
function load(i) {
  beamT = 0;
  scd = 0;
  spT = 0;
  UL = null;
  SU = SB = null;
  LU = null;
  LP = [];
  LS = [];
  piano = null;
  pcd = 0;
  cp = 0;
  cpT = 0;
  li = i;
  L = lv()[i];
  hts = (L.hts || HT[i]).slice();
  dwarfReset();
  stars = [];
  shots = [];
  if (!L.boss)
    for (const [a, b] of L.ground) for (let x = a + 140; x < b - 60; x += 130) stars.push([x, GY - 30]);
  for (const [x, y, w] of L.plat) stars.push([x + w / 2, y - 28]);
  foes = L.foe.map(([k, x, r]) => ({
    k,
    x,
    a: x,
    b: x + r,
    d: 1,
    y: GY - 24,
    hp: world === 1 || world === 4 ? 3 : DF.hp,
    cd: 1.5 / DF.s,
    at: 0,
    inv: 0,
  }));
  safe = 40;
  total = stars.length || 1;
  spawn();
  cam = 0;
  boss = null;
  if (L.boss) {
    lives = DF.lives;
    riding = !pk && !jj && !yz && !sh && !lj;
    boss = {
      x: 640,
      y: GY,
      vy: 0,
      f: -1,
      dir: -1,
      hp: world > 2 ? 20 : world > 1 ? 15 : world ? 20 : 10,
      an: 'idle',
      t: 0,
      cd: 1.5,
      inv: 0,
    };
  }
}
function spawn() {
  riding = false;
  p = {
    x: safe,
    y: GY,
    vx: 0,
    vy: 0,
    f: 1,
    on: true,
    j: 0,
    an: 'idle',
    at: 0,
    inv: 1.5,
    hurt: 0,
    crouch: false,
    coy: 0,
  };
  idle = 0;
}
let total = 1;
function result(done, win) {
  const got = total - stars.length,
    n = win
      ? Math.max(1, Math.min(3, Math.ceil((lives / DF.lives) * 3)))
      : 1 + (got / total > 0.5) + (got / total > 0.85);
  $('#rate').innerHTML = [0, 1, 2]
    .map((i) => `<i class="${i < n ? 'on' : ''}" style="animation-delay:${i * 0.25}s">${I('star')}</i>`)
    .join('');
  $('#info').innerHTML = `<span dir="ltr">${I('heart')} ${lives} ${I('star')} ${score}</span>`;
  $('#dots').innerHTML = LV.map(
    (l, i) =>
      `<b class="${i < done ? 'done' : i === done ? 'now' : ''}">${i < done ? I('check') : i === 3 ? I('crown') : i + 1}</b>`,
  ).join('');
  $('#result').hidden = false;
}
const cf = $('#confetti');
for (let i = 0; i < 40; i++) {
  const s = document.createElement('s');
  s.style.cssText = `left:${(i * 37) % 100}%;background:${['#ff5fae', '#ffd65a', '#7b5cff', '#5fd0ff', '#7ddc5a'][i % 5]};animation-delay:${-i * 0.17}s;animation-duration:${2.5 + (i % 4) * 0.5}s`;
  cf.append(s);
}
$('#note').onclick = (e) => {
  $('#snd').click();
  e.currentTarget.innerHTML = I(mute ? 'mute' : 'note');
  e.currentTarget.blur();
};
$('#gear').onclick = (e) => {
  $('#menu').classList.toggle('help');
  e.currentTarget.blur();
};
function show(msg, btn) {
  $('#chars').hidden = !(state === 'over' || state === 'menu');
  $('#result').hidden = true;
  $('#menu').dataset.mode = state;
  $('#credit').hidden = true;
  $('#again').hidden = true;
  $('#worlds').hidden = $('#diff').hidden = !(state === 'over' || state === 'menu');
  $('#restart').hidden = state !== 'pause';
  $('#home').hidden = state === 'menu';
  $('#msg').textContent = msg.replace(/([!،.])\s*و?(?=نقاطك)/, (m, c) => (c === '،' ? '!' : c) + '\n');
  $('#go').innerHTML = I('play') + ' ' + btn;
  $('#menu').classList.add('show');
  clear();
}
function pause() {
  if (state === 'play') {
    state = 'pause';
    music.pause();
    show('اللعبة متوقفة', 'أكمل');
  }
}
$('#go').onclick = () => {
  audio();
  if (state !== 'pause') {
    if (state === 'over' && lives < 1 && cp) {
      const c = cp;
      lives = DF.lives;
      load(li);
      cp = safe = c;
      spawn();
      stars = stars.filter(([x]) => x > c);
      hts = hts.filter(([x]) => x > c);
      cam = Math.max(0, c - W * 0.4);
    } else if (state === 'over' && (L.boss || (world === 4 && li === 3)) && lives < 1) {
      // الخسارة عند الزعيم تعيد مرحلة الزعيم فقط
      lives = DF.lives;
      load(3);
    }
    else if (state === 'menu' || state === 'over') {
      score = 0;
      lives = DF.lives;
      load(0);
    } else load(li);
  }
  state = 'play';
  play();
  $('#menu').classList.remove('show');
  $('#go').blur();
  rot();
};
$('#pz').onclick = pause;
$('#again').onclick = () => {
  cp = 0;
  $('#again').hidden = true;
  $('#go').click();
};
$('#snd').onclick = (e) => {
  audio();
  mute = !mute;
  music.muted = mute;
  e.currentTarget.innerHTML = I(mute ? 'mute' : 'sound');
  e.currentTarget.blur();
};
const root = document.documentElement,
  rf = root.requestFullscreen || root.webkitRequestFullscreen;
// آيفون لا يدعم ملء الشاشة من المتصفح: نعرض طريقة التثبيت
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
if (!rf && standalone) $('#fs').hidden = true;
$('#fs').onclick = (e) => {
  const d = document;
  if (!rf) {
    pause();
    $('#msg').textContent = 'لملء الشاشة: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»';
    return;
  }
  if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  else rf.call(root);
  e.target.blur();
};
$('#skip').onclick = () => {
  skipRot = true;
  rot();
};
function hurt(fell) {
  if (!fell && p.inv > 0) return;
  shake = 0.3;
  sweep(520, 110, 0.3, 0.3, 'sawtooth');
  sweep(300, 70, 0.25, 0.2, 'square', 0.12);
  p.hitT = riding ? 0.45 : 0;
  if (!fell && riding && !boss) {
    riding = false;
    p.inv = 1.8;
    burst(p.x, p.y - 30, 16);
    beep(200, 0.3);
    return;
  }
  shots = [];
  haz = [];
  lives--;
  beep(150, 0.35, 0.12, 'sawtooth');
  if (lives < 1) {
    defeat();
    return;
  }
  if (fell) spawn();
  else {
    p.hurt = 0.5;
    p.inv = 1.8;
    p.vy = -250;
    p.vx = -p.f * 120;
    p.on = false;
  }
}
const hurtBox = () => ({
  l: p.x - (riding ? 18 : 11),
  r: p.x + (riding ? 18 : 11),
  t: p.y - (p.crouch ? 38 : riding && outfit !== 3 ? 70 : 58),
  b: p.y,
});

// نافذة اختيار الشخصية وأزيائها
$('#chars').onclick = (e) => {
  audio();
  $('#people').classList.add('open');
  e.currentTarget.blur();
};
$('#peopleOk').onclick = () => $('#people').classList.remove('open');
$('#people').onclick = (e) => e.target.id === 'people' && $('#people').classList.remove('open');
