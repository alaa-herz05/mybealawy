// الإعداد والشخصية
const I = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`,
  $ = (s) => document.querySelector(s),
  cv = $('#c'),
  g = cv.getContext('2d');
const img = new Image();
img.src = 'assets/images/characters/sprites.png';
const uni = new Image();
uni.src = 'assets/images/characters/ride.png';
const seq = (r, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [r, a + i]);
const RA = {
  idle: [seq(0, 0, 11), 6],
  walk: [seq(1, 0, 11), 12],
  run: [seq(2, 0, 11), 16],
  up: [seq(3, 0, 6), 14],
  dbl: [seq(3, 0, 6), 18],
  fall: [seq(3, 7, 11), 8],
  down: [[[6, 0]], 1],
  hurt: [seq(7, 0, 3), 8],
  sleep: [seq(6, 6, 11), 3],
  win: [seq(4, 0, 11), 10],
};
let riding = false;
function mount() {
  if (lj) return ljUlt();
  if (sh) return shUlt();
  if (yz) return yzUlt();
  if (jj) return jojoBurst();
  if (pk) {
    special();
    return;
  }
  stopPiano();
  if (state !== 'play' || p.hurt > 0) return;
  if (!riding && L.beam.some(([x, w]) => p.x + 18 > x && p.x - 18 < x + w)) return;
  riding = !riding;
  p.mt = riding ? 0.4 : 0;
  burst(p.x, p.y - 30, 16);
  beep(riding ? 880 : 330, 0.25, 0.08, 'triangle');
}
function burst(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = (i * 6.283) / n;
    parts.push({ x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, l: 0.5 });
  }
}
const music = new Audio();
music.loop = true;
music.volume = 0.6;
// احتياط لبعض المتصفحات: إذا انتهت الأغنية تبدأ من جديد
music.addEventListener('ended', () => {
  if (piano) return nextSong();
  music.currentTime = 0;
  music.play().catch(() => {});
});
const TR = [
  'assets/audio/maybealawyy_1.mp3',
  'assets/audio/maybealawyy_2.mp3',
  'assets/audio/maybealawyy_3.mp3',
  'assets/audio/maybealawyy_4.mp4',
];
function play() {
  if (piano) {
    music.play().catch(() => {});
    return;
  }
  music.loop = true;
  // مملكة الثلج وغرفة الأحلام تستخدمان نفس الأغاني
  const s = world === 3 || world === 1 ? `assets/audio/room_${li + 1}.mp3` : TR[li];
  if (!music.src.endsWith(s)) music.src = s;
  music.muted = mute;
  music.play().catch(() => {});
}
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
document.body.classList.toggle('touch', touch);
const AN = {
  idle: [seq(0, 0, 6), 6],
  walk: [seq(0, 9, 15), 10],
  run: [seq(1, 0, 12), 18],
  up: [
    [
      [2, 2],
      [2, 4],
      [2, 5],
    ],
    9,
  ],
  dbl: [seq(2, 9, 10), 8],
  fall: [seq(2, 6, 8), 7],
  down: [[[2, 15]], 1],
  hurt: [seq(7, 4, 7), 8],
  sleep: [seq(4, 8, 15), 4],
  win: [seq(2, 9, 10), 4],
};
const GY = 310;
const bg = new Image();
bg.src = 'assets/images/garden/bg.jpg';
const bimg = new Image();
bimg.src = 'assets/images/garden/boss.png';
const SH = [img, new Image(), new Image(), new Image()];
SH[3].src = 'assets/images/characters/sprites3.png';
SH[1].src = 'assets/images/characters/sprites1.png';
SH[2].src = 'assets/images/characters/sprites2.png';
const BN = {
  idle: [seq(0, 0, 5), 6],
  walk: [seq(0, 6, 11), 10],
  run: [seq(1, 0, 9), 16],
  up: [seq(2, 4, 6), 9],
  dbl: [seq(5, 3, 5), 10],
  fall: [seq(2, 0, 2), 7],
  down: [[[3, 7]], 1],
  hurt: [seq(5, 3, 5), 8],
  sleep: [seq(3, 8, 11), 3],
  win: [seq(4, 7, 10), 6],
};
let outfit = 0;
try {
  outfit = +localStorage.getItem('outfit') || 0;
} catch {}
if (!SH[outfit]) outfit = 0;
function wear(n) {
  if (state === 'play' && n !== outfit) {
    burst(p.x, p.y - 35, 12);
    beep(780, 0.15, 0.07, 'triangle');
  }
  outfit = n;
  try {
    localStorage.setItem('outfit', n);
  } catch {}
  $('#heroimg').src = [
    'assets/images/characters/hero.png',
    'assets/images/characters/hero1.png',
    'assets/images/characters/hero2.png',
    'assets/images/characters/hero_sw.png',
  ][n];
  document.querySelectorAll('[data-o]').forEach((b) => {
    b.classList.toggle('sel', +b.dataset.o === n);
    b.setAttribute('aria-pressed', +b.dataset.o === n);
  });
}
document.querySelectorAll('[data-o]').forEach(
  (b) =>
    (b.onclick = () => {
      audio();
      setWho(0);
      wear(+b.dataset.o);
      b.blur();
    }),
);

const fimg = new Image();
fimg.src = 'assets/images/garden/foes.png';
const RS = [uni, new Image(), new Image(), new Image()];
RS[3].src = 'assets/images/characters/ride3.png';
RS[1].src = 'assets/images/characters/ride1.png';
RS[2].src = 'assets/images/characters/ride2.png';
const rb = (dn, sl) => ({
  idle: [seq(0, 0, 10), 6],
  walk: [seq(1, 0, 10), 12],
  run: [seq(2, 0, 10), 16],
  up: [seq(3, 0, 5), 14],
  dbl: [seq(3, 0, 5), 18],
  fall: [seq(3, 0, 5), 8],
  down: [[dn], 1],
  hurt: [seq(4, 8, 10), 8],
  sleep: [sl, 3],
  win: [seq(4, 0, 6), 10],
});
const RO = [null, rb([4, 0], seq(4, 8, 10)), rb([3, 6], seq(3, 7, 10)), rb([4, 8], seq(4, 6, 10))];
function sweep(a, b, d, v = 0.22, type = 'square', at = 0) {
  if (!ac || mute) return;
  const o = ac.createOscillator(),
    n = ac.createGain(),
    T = ac.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(a, T);
  o.frequency.exponentialRampToValueAtTime(b, T + d);
  n.gain.setValueAtTime(v, T);
  n.gain.exponentialRampToValueAtTime(0.001, T + d);
  o.connect(n).connect(ac.destination);
  o.start(T);
  o.stop(T + d);
}
