// On-screen D-pad and A/B buttons, shown automatically on phones and tablets.
{
const MG = window.MG, G = MG.G, A = MG.audio, root = document.documentElement;
const $ = id => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches ||
  (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));

function enable() {
  if (G.touch) return;
  G.touch = true; root.classList.add('tc');
  document.querySelector('#tip span').textContent = 'A ボタンでスタート';
  MG.fit();
}
if (isTouch) enable();
addEventListener('touchstart', enable, { once: true, passive: true });

// Follow every finger on an element; calc() turns a finger position into button states.
function track(el, calc, sync) {
  const fingers = new Map();
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); A.unlock();
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    fingers.set(e.pointerId, calc(e)); sync(fingers);
  });
  el.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, calc(e)); sync(fingers); } });
  const end = e => { if (fingers.delete(e.pointerId)) sync(fingers); A.unlock(); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  el.addEventListener('contextmenu', e => e.preventDefault());
}

// D-pad: the direction comes from where the thumb sits, so it can slide between arrows and diagonals.
const dpad = $('dpad'), cell = { up: dpad.querySelector('.u'), left: dpad.querySelector('.l'), right: dpad.querySelector('.r'), down: dpad.querySelector('.d') };
track(dpad, e => {
  const r = dpad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
  const dz = r.width * 0.1, ax = Math.abs(x), ay = Math.abs(y);
  return { left: x < -dz && ax > ay * 0.45, right: x > dz && ax > ay * 0.45, up: y < -dz && ay > ax * 0.45, down: y > dz && ay > ax * 0.45 };
}, fingers => {
  const s = { up: false, left: false, right: false, down: false };
  for (const d of fingers.values()) for (const k in s) s[k] = s[k] || d[k];
  MG.setKey('left', s.left); MG.setKey('right', s.right); MG.setKey('down', s.down); MG.setKey('up', s.up);
  for (const k in s) cell[k].classList.toggle('on', s[k]);
});

// A/B: one zone, so a thumb can roll from B onto A, or press between them for both.
const bA = $('bA'), bB = $('bB');
const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
track($('ab'), e => {
  const [ax, ay, rad] = centre(bA), [bx, by] = centre(bB);
  const da = Math.hypot(e.clientX - ax, e.clientY - ay), db = Math.hypot(e.clientX - bx, e.clientY - by);
  const both = Math.abs(da - db) < rad * 0.45 && Math.max(da, db) < rad * 2;
  return { a: both || da <= db, b: both || db < da };
}, fingers => {
  let a = false, b = false;
  for (const v of fingers.values()) { a = a || v.a; b = b || v.b; }
  MG.setKey('jump', a); MG.setKey('run', b);
  bA.classList.toggle('on', a); bB.classList.toggle('on', b);
});

// START and SOUND
$('bStart').addEventListener('pointerdown', e => {
  e.preventDefault(); A.unlock(); MG.setKey('start', false); MG.setKey('start', true); setTimeout(() => MG.setKey('start', false), 80);
});
$('bSnd').addEventListener('pointerdown', e => {
  e.preventDefault(); A.unlock();
  const off = A.toggleMute();
  $('bSnd').textContent = off ? 'SOUND OFF' : 'SOUND ON';
  $('mute').textContent = 'サウンド: ' + (off ? 'OFF' : 'ON');
});
}
