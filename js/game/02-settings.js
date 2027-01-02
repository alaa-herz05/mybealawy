// الصعوبة والبيانو
const DIFF = [
  { n: 'سهل', lives: 7, hp: 1, s: 0.7 },
  { n: 'متوسط', lives: 5, hp: 2, s: 1 },
  { n: 'صعب', lives: 3, hp: 3, s: 1.35 },
];
let dn = 1;
try {
  dn = +(localStorage.getItem('diff') ?? 1);
} catch {}
if (!DIFF[dn]) dn = 1;
let DF = DIFF[dn];
function setDiff(n) {
  dn = n;
  DF = DIFF[n];
  try {
    localStorage.setItem('diff', n);
  } catch {}
  document.querySelectorAll('[data-d]').forEach((b) => {
    b.classList.toggle('sel', +b.dataset.d === n);
    b.setAttribute('aria-pressed', +b.dataset.d === n);
  });
}
document.querySelectorAll('[data-d]').forEach(
  (b) =>
    (b.onclick = () => {
      audio();
      setDiff(+b.dataset.d);
      beep(660, 0.1);
      b.blur();
    }),
);
setDiff(dn);
const tile = new Image();
tile.src = 'assets/images/garden/tile.png';
const sheet = new Image();
sheet.src = 'assets/images/garden/plats.png';
const CL = [
    [241, 190],
    [446, 217],
    [678, 161],
    [846, 155],
    [1013, 108],
    [1142, 167],
  ],
  bend = new Map();
let shake = 0,
  puff = 0;
function leaves(x, y, n, f) {
  for (let i = 0; i < n; i++)
    parts.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y - 4,
      vx: (Math.random() - 0.5) * 110 - f * 30,
      vy: -40 - Math.random() * 110,
      l: 0.7,
      c: ['#8be04e', '#4fae3a', '#ff8fd0', '#ffd65a'][i % 4],
      g: 1,
    });
}
let cp = 0,
  cpT = 0;
const CP = [[1480, 2360], [1720, 2780], [1890, 3270], []];
// أغاني العزف: تبدأ بواحدة عشوائياً، وكلما انتهت تشتغل الثانية
const SONGS = [
    ['assets/audio/maybealawyy_5.mp3', 45.01],
    ['assets/audio/maybealawyy_6.mp3', 204.76],
  ],
  pia = new Image();
let song = 0;
pia.src = 'assets/images/characters/alawy_piano.png';
let piano = null,
  pcd = 0,
  noteT = 0;
function startPiano(auto) {
  if (pk || jj || yz || sh || lj) return;
  if (state !== 'play' || piano || !p.on || p.hurt > 0 || (!auto && pcd > 0)) return;
  riding = false;
  shots = [];
  dwarfReset();
  foes.forEach((f) => (f.at = 0));
  p.vx = 0;
  p.inv = 0;
  p.an = 'idle';
  song = Math.floor(Math.random() * SONGS.length);
  const [file, length] = SONGS[song];
  piano = { auto, t: 0, left: length, src: music.src, at: music.currentTime };
  music.src = file;
  music.loop = false;
  music.muted = mute;
  music.play().catch(() => {});
  if (boss) {
    boss.y = GY;
    boss.an = 'idle';
  }
}
function nextSong() {
  song = (song + 1) % SONGS.length;
  [music.src, piano.left] = SONGS[song];
  music.play().catch(() => {});
}
function stopPiano() {
  if (!piano) return;
  music.src = piano.src;
  music.loop = true;
  music.currentTime = piano.at;
  music.play().catch(() => {});
  if (!piano.auto) pcd = 30;
  piano = null;
  idle = 0;
  if (boss) {
    boss.an = 'idle';
    boss.t = 0;
    boss.cd = 1.2;
  }
}
$('#piano').onpointerdown = (e) => {
  e.preventDefault();
  audio();
  piano ? stopPiano() : startPiano(false);
};
const spk = new Image();
spk.src = 'assets/images/garden/spike.png';
const wall = new Image();
wall.src = 'assets/images/garden/wall.png';
let hts = [];
const HT = [
  [
    [836, 192],
    [2636, 128],
  ],
  [
    [942, 202],
    [3055, 188],
  ],
  [
    [814, 188],
    [3142, 198],
  ],
  [[450, 232]],
];
