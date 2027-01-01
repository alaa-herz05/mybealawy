// التحكم والصوت
let W = 640,
  H = 360,
  S = 1,
  dpr = 1,
  L,
  li = 0,
  p,
  stars,
  foes,
  cam = 0,
  score = 0,
  lives = 5,
  state = 'menu',
  t = 0,
  parts = [],
  idle = 0,
  safe = 40;
function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  const w = cv.clientWidth || innerWidth,
    h = cv.clientHeight || innerHeight;
  cv.width = w * dpr;
  cv.height = h * dpr;
  // تكبير بسيط على الموبايل
  S = Math.min(h / (touch && h < 520 ? 342 : 360), w / 480);
  W = w / S;
  H = h / S;
  rot();
}
let skipRot = false;
window.visualViewport?.addEventListener('resize', size);
addEventListener('orientationchange', () => setTimeout(size, 300));
function rot() {
  const r = touch && innerHeight > innerWidth;
  $('#rot').classList.toggle('show', r);
  if (r) clear();
}
const K = {},
  ptr = new Map();
let jq = 0;
function clear() {
  ptr.clear();
  for (const k in K) K[k] = 0;
  sync();
}
function sync() {
  const held = new Set(ptr.values());
  document.querySelectorAll('[data-k]').forEach((b) => {
    const k = b.dataset.k,
      on = held.has(k);
    if (on && !K['t' + k] && k === 'jump') jq = 0.12;
    if (on && !K['t' + k] && k === 'ride') mount();
    if (on && !K['t' + k] && k === 'power') power();
    if (on && !K['t' + k] && k === 'fire') fire();
    K['t' + k] = on;
    b.classList.toggle('on', on);
  });
}
const hit = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]')?.dataset.k || '';
$('#pad').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio();
  ptr.set(e.pointerId, hit(e));
  sync();
});
addEventListener('pointermove', (e) => {
  if (ptr.has(e.pointerId)) {
    ptr.set(e.pointerId, hit(e));
    sync();
  }
});
['pointerup', 'pointercancel'].forEach((n) =>
  addEventListener(n, (e) => {
    ptr.delete(e.pointerId);
    sync();
  }),
);
const MAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ShiftLeft: 'run',
  ShiftRight: 'run',
  KeyE: 'ride',
  KeyR: 'power',
  KeyF: 'fire',
  KeyJ: 'fire',
};
addEventListener('keydown', (e) => {
  const k = MAP[e.code];
  if (k) {
    if (state === 'play') e.preventDefault();
    if (k === 'jump' && !e.repeat) jq = 0.12;
    if (k === 'ride' && !e.repeat) mount();
    if (k === 'fire') fire();
    if (k === 'power' && !e.repeat) power();
    K[k] = 1;
  }
  if (e.code === 'KeyQ' && !e.repeat && state === 'play') piano ? stopPiano() : startPiano(false);
  if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', (e) => {
  const k = MAP[e.code];
  if (k) K[k] = 0;
});
['touchmove', 'gesturestart', 'contextmenu', 'dblclick'].forEach((n) =>
  document.addEventListener(
    n,
    (e) => {
      if (n !== 'touchmove' || !e.target.closest?.('.card')) e.preventDefault();
    },
    { passive: false },
  ),
);
try {
  navigator.audioSession.type = 'playback';
} catch {}
['touchend', 'click', 'keydown'].forEach((n) =>
  document.addEventListener(n, () => audio(), { passive: true }),
);
let ac,
  mute = false,
  note = 0;
// iOS: زر الصامت يكتم Web Audio إلا إذا كانت جلسة الصوت من نوع playback
const IOS =
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let quiet = null,
  unlocked = false;
function silence() {
  const n = 800,
    b = new DataView(new ArrayBuffer(44 + n)),
    w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  b.setUint32(4, 36 + n, true);
  w(8, 'WAVEfmt ');
  b.setUint32(16, 16, true);
  b.setUint16(20, 1, true);
  b.setUint16(22, 1, true);
  b.setUint32(24, 8000, true);
  b.setUint32(28, 8000, true);
  b.setUint16(32, 1, true);
  b.setUint16(34, 8, true);
  w(36, 'data');
  b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  const a = new Audio(URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })));
  a.loop = true;
  return a;
}
function audio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    else if (IOS) {
      quiet = quiet || silence();
      if (quiet.paused) quiet.play().catch(() => {});
    }
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (!unlocked) {
      const s = ac.createBufferSource();
      s.buffer = ac.createBuffer(1, 1, 22050);
      s.connect(ac.destination);
      s.start(0);
      s.onended = () => (unlocked = true);
    }
  } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && quiet) quiet.pause();
});
function beep(f, d = 0.1, v = 0.08, type = 'square') {
  if (!ac || mute) return;
  const o = ac.createOscillator(),
    a = ac.createGain();
  o.type = type;
  o.frequency.value = f;
  a.gain.setValueAtTime(v, ac.currentTime);
  a.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  o.connect(a).connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + d);
}
