// Chiptune sound effects and original music, synthesized with Web Audio.
(() => {
const MG = window.MG;
let ac = null, master, mus, sfxBus, noise, waves = {}, muted = false;
const A = MG.audio = {};

A.init = () => {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C();
  master = ac.createGain(); master.gain.value = muted ? 0 : 0.3; master.connect(ac.destination);
  mus = ac.createGain(); mus.gain.value = 0.55; mus.connect(master);
  sfxBus = ac.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
  for (const d of [0.125, 0.25, 0.5]) {
    const n = 48, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * d);
    waves[d] = ac.createPeriodicWave(re, im);
  }
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
};
// Phones only let a page start sound from a finished tap (touchend / pointerup / click / key),
// and iPhone silences web audio in silent mode unless the page asks for media playback.
let silentEl = null;
function silentWav() {
  const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b), str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
A.unlock = () => {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
  A.init(); if (!ac) return;
  if (ac.state !== 'running') {
    ac.resume().catch(() => {});
    const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0);
  }
  if (!navigator.audioSession && !silentEl && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0) {
    try { silentEl = new Audio(silentWav()); silentEl.loop = true; silentEl.setAttribute('playsinline', ''); silentEl.play().catch(() => { silentEl = null; }); } catch (e) {}
  }
};
for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!ac || ac.state !== 'running') A.unlock(); }, { capture: true, passive: true });
A.state = () => ac ? ac.state : 'none';
// Hidden tab: the game loop stops, so the sound must stop too.
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {});
});
A.toggleMute = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.3; return muted; };
A.isMuted = () => muted;

function osc(type, f0, t, dur, vol, f1, dest) {
  const o = ac.createOscillator(), g = ac.createGain();
  if (type === 'tri' || type === 'triangle') o.type = 'triangle'; else o.setPeriodicWave(waves[type] || waves[0.5]);
  o.frequency.setValueAtTime(f0, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || sfxBus); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(t, dur, vol, freq, dest) {
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; fl.type = freq > 2000 ? 'highpass' : 'bandpass'; fl.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest || sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); const semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * Math.pow(2, (12 * (+m[3] + 1) + semi - 69) / 12); };
const seq = (notes, step, type, vol, t0 = 0) => {
  let t = ac.currentTime + t0;
  for (const tok of notes.split(' ')) { const [n, d] = tok.split(':'); if (n !== '-') osc(type, hz(n), t, d * step * 0.95, vol); t += d * step; }
  return t - ac.currentTime;
};

const FX = {
  jump: t => osc(0.25, 280, t, 0.16, 0.22, 820),
  jumpBig: t => osc(0.25, 200, t, 0.18, 0.22, 620),
  coin: t => { osc(0.25, 1046, t, 0.06, 0.2); osc(0.25, 1568, t + 0.06, 0.3, 0.2); },
  stomp: t => { osc(0.5, 520, t, 0.1, 0.25, 90); hiss(t, 0.06, 0.15, 800); },
  bump: t => osc('tri', 140, t, 0.09, 0.5, 90),
  break: t => { hiss(t, 0.3, 0.5, 600); osc('tri', 110, t, 0.12, 0.4, 60); },
  sprout: t => { for (let i = 0; i < 6; i++) osc(0.5, 300 * Math.pow(1.19, i), t + i * 0.04, 0.05, 0.15); },
  power: t => { for (let i = 0; i < 10; i++) osc(0.25, [523, 659, 784, 1046, 659][i % 5] * (i > 4 ? 1.5 : 1), t + i * 0.045, 0.06, 0.18); },
  spit: t => { osc(0.125, 1400, t, 0.07, 0.18, 300); hiss(t, 0.05, 0.12, 3000); },
  kick: t => osc(0.5, 900, t, 0.05, 0.22, 400),
  oneUp: t => { [1318, 1568, 2637, 2093, 2349, 3136].forEach((f, i) => osc(0.25, f, t + i * 0.09, 0.08, 0.16)); },
  shrink: t => { for (let i = 0; i < 6; i++) osc(0.5, 700 / Math.pow(1.15, i), t + i * 0.05, 0.05, 0.18); },
  pipe: t => { for (let i = 0; i < 3; i++) osc(0.5, 160, t + i * 0.12, 0.06, 0.2, 80); },
  flag: t => osc(0.25, 220, t, 1.0, 0.18, 1760),
  tick: t => osc(0.5, 1760, t, 0.025, 0.1),
  pause: t => { osc(0.25, 988, t, 0.06, 0.2); osc(0.25, 1318, t + 0.08, 0.08, 0.2); },
  fireworks: t => { hiss(t, 0.5, 0.6, 400); osc('tri', 90, t, 0.3, 0.5, 40); }
};
A.sfx = name => { if (!ac || muted || !FX[name]) return; FX[name](ac.currentTime + 0.005); };

// ---------------- music ----------------
// Melody tokens are NOTE:16ths. Chords drive bass and offbeat "comp" lines.
const SONGS = {
  bay: { bpm: 160, mel: 'G4:2 C5:2 E5:2 G5:4 E5:2 C5:2 D5:2 E5:4 D5:2 C5:2 A4:4 G4:4 A4:2 C5:2 F5:2 A5:4 G5:2 F5:2 E5:2 D5:6 -:2 G4:2 B4:2 D5:4 G4:2 C5:2 E5:2 G5:4 A5:2 G5:2 E5:2 F5:4 E5:2 D5:2 C5:4 A4:4 F5:2 E5:2 D5:2 C5:2 D5:2 E5:2 D5:2 G4:2 C5:8 -:4 G4:2 G4:2',
    ch: ['C3 E4 G4', 'A2 C4 E4', 'F2 F4 A4', 'G2 G4 B4', 'C3 E4 G4', 'F2 F4 A4', 'D3 F4 A4|G2 G4 B4', 'C3 E4 G4'], drums: 'k.h.s.h.k.k.s.h.' },
  chinatown: { bpm: 138, mel: 'A4:2 C5:2 D5:2 E5:4 D5:2 C5:2 D5:2 E5:2 G5:2 E5:2 D5:2 C5:4 A4:4 G4:2 A4:2 C5:2 D5:2 E5:2 G5:2 A5:4 G5:2 E5:2 D5:2 E5:2 A4:8 C5:2 D5:2 E5:4 G5:2 E5:2 D5:2 C5:2 D5:2 E5:2 D5:2 C5:2 A4:4 G4:4 A4:2 C5:2 D5:2 G5:2 E5:4 D5:2 C5:2 A4:12 -:4',
    ch: ['A2 C4 E4', 'C3 E4 G4', 'G2 D4 G4', 'A2 C4 E4', 'F2 C4 F4', 'G2 D4 G4', 'E2 E4 G4', 'A2 C4 E4'], drums: 'k...s.k.k.h.s.hh' },
  gardens: { bpm: 116, mel: 'F4:2 A4:2 C5:2 F5:2 E5:4 C5:4 D5:2 F5:2 A5:2 G5:2 F5:4 C5:4 Bb4:2 D5:2 F5:2 A5:2 G5:4 F5:2 D5:2 C5:4 E5:4 G5:8 F4:2 A4:2 C5:2 F5:2 A5:4 G5:2 F5:2 E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4 A5:2 G5:2 F5:2 D5:2 Bb4:2 D5:2 G5:4 F5:8 -:8',
    ch: ['F2 A4 C5', 'D3 A4 D5', 'Bb2 Bb4 D5', 'C3 G4 C5', 'F2 A4 C5', 'C3 G4 C5', 'Bb2 Bb4 D5|C3 G4 C5', 'F2 A4 C5'], drums: 'k.......s....h..' },
  island: { bpm: 150, mel: 'C5:2 F5:2 A5:2 F5:1 -:1 C5:2 F5:2 A5:4 D5:2 F5:2 Bb5:3 A5:1 G5:2 F5:2 D5:4 E5:2 G5:2 C6:2 Bb5:2 A5:2 G5:2 E5:4 F5:3 E5:1 F5:2 A5:2 G5:4 -:4 A5:2 F5:2 D5:2 F5:2 A5:2 C6:2 A5:4 Bb5:2 G5:2 D5:2 G5:2 Bb5:3 A5:1 G5:4 E5:2 F5:2 G5:2 A5:2 Bb5:2 G5:2 E5:2 C5:2 F5:4 A5:2 C6:2 F5:6 -:2',
    ch: ['F2 A4 C5', 'Bb2 Bb4 D5', 'C3 G4 Bb4', 'F2 A4 C5', 'D3 A4 D5', 'G2 Bb4 D5', 'C3 G4 Bb4', 'F2 A4 C5'], drums: 'k..sk.s.k..sk.sh' },
  nature: { bpm: 112, mel: 'D5:4 G5:2 B5:2 A5:4 G5:4 E5:4 G5:2 B5:2 D6:4 B5:4 C6:4 B5:2 A5:2 G5:4 E5:4 F#5:4 A5:4 D5:8 B4:2 D5:2 G5:4 F#5:2 G5:2 A5:4 B5:4 A5:2 G5:2 E5:8 E5:2 G5:2 C6:4 A5:2 F#5:2 D5:4 G5:12 -:4',
    ch: ['G2 B4 D5', 'E2 G4 B4', 'C3 E4 G4', 'D3 F#4 A4', 'G2 B4 D5', 'E2 G4 B4', 'C3 E4 G4|D3 F#4 A4', 'G2 B4 D5'], drums: 'k.......k...s...' },
  under: { bpm: 128, mel: 'D4:2 -:2 F4:2 A4:2 D5:2 -:2 C5:2 A4:2 Bb4:4 A4:2 G4:2 A4:8 D4:2 -:2 F4:2 Bb4:2 D5:2 -:2 C5:2 Bb4:2 A4:4 G4:2 E4:2 C#5:8 G4:2 -:2 Bb4:2 D5:2 G5:2 -:2 F5:2 D5:2 F5:4 E5:2 D5:2 A4:8 C#5:2 E5:2 A5:4 G5:2 E5:2 C#5:4 D5:12 -:4',
    ch: ['D3 F4 A4', 'D3 F4 A4', 'Bb2 D4 F4', 'A2 C#4 E4', 'G2 Bb4 D5', 'D3 F4 A4', 'A2 C#4 E4', 'D3 F4 A4'], drums: 'k...h...k.s.h...' },
  boss: { bpm: 176, mel: 'E5:1 E5:1 -:1 E5:1 G5:2 E5:2 B5:2 A5:2 G5:2 F#5:2 E5:1 E5:1 -:1 E5:1 G5:2 E5:2 C6:4 B5:4 D5:1 D5:1 -:1 D5:1 F#5:2 D5:2 A5:2 G5:2 F#5:2 E5:2 D#5:4 F#5:4 B5:8 G5:2 F#5:2 E5:2 B4:2 E5:2 G5:2 B5:4 A5:2 G5:2 E5:2 C5:2 E5:2 A5:2 C6:4 B5:2 A5:2 F#5:2 D#5:2 B4:4 D#5:4 E5:4 -:2 E4:2 E5:4 -:4',
    ch: ['E2 G4 B4', 'C3 G4 C5', 'D3 F#4 A4', 'B2 D#4 F#4', 'E2 G4 B4', 'A2 C4 E4', 'B2 D#4 F#4', 'E2 G4 B4'], drums: 'k.s.k.s.k.s.k.ss' },
  star: { bpm: 184, mel: 'C5:2 E5:2 G5:2 E5:2 C6:2 G5:2 E5:2 G5:2 D5:2 F5:2 A5:2 F5:2 D6:2 A5:2 F5:2 A5:2',
    ch: ['C3 E4 G4', 'D3 F4 A4'], drums: 'k.s.k.s.k.s.k.ss' }
};
const JINGLES = {
  clear: { bpm: 150, mel: 'C5:2 E5:2 G5:2 C6:2 E6:2 G6:4 E6:4 -:2 F5:2 A5:2 C6:2 F6:4 D6:2 G6:10', bass: 'C3:8 E3:8 F3:8 G3:4 C3:10' },
  death: { bpm: 140, mel: 'G5:2 F#5:2 F5:2 E5:4 -:4 C5:2 A4:2 F4:2 D4:10', bass: 'G3:8 -:4 F3:4 D3:2 G2:10' },
  over: { bpm: 110, mel: 'E5:4 D5:4 C5:4 A4:4 G4:4 E4:4 C4:12', bass: 'C3:8 A2:8 F2:8 C2:12' },
  ending: { bpm: 132, mel: 'C5:2 D5:2 E5:2 G5:4 E5:2 G5:2 A5:2 C6:4 A5:2 G5:2 E5:2 F5:2 G5:2 E5:2 D5:2 C5:8', bass: 'C3:8 A2:8 F2:8 G2:8 C3:8' }
};
function expand(song) {
  const ev = [[], [], [], []]; let t = 0;
  for (const tok of song.mel.split(' ')) { const [n, d] = tok.split(':'); if (n !== '-') ev[0].push([t, +d, hz(n)]); t += +d; }
  const len = t;
  song.ch.forEach((chord, bar) => {
    const parts = chord.split('|'), half = 16 / parts.length;
    parts.forEach((p, pi) => {
      const [root, c1, c2] = p.split(' '), rf = hz(root), s0 = bar * 16 + pi * half;
      for (let s = 0; s < half; s += 2) ev[1].push([s0 + s, 2, (s / 2) % 2 ? rf * 1.5 : rf]);
      for (let s = 2; s < half; s += 4) ev[2].push([s0 + s, 1, hz(Math.floor(s / 4) % 2 ? c2 : c1)]);
    });
  });
  for (let s = 0; s < len; s++) { const d = song.drums[s % 16]; if (d !== '.') ev[3].push([s, 1, d]); }
  return { ev, len };
}
let cur = null, timer = null;
function playEv(e, ch, t, step) {
  if (ch === 0) osc(0.25, e[2], t, e[1] * step * 0.92, 0.17, 0, mus);
  else if (ch === 1) osc('tri', e[2], t, e[1] * step * 0.85, 0.45, 0, mus);
  else if (ch === 2) osc(0.125, e[2], t, step * 0.8, 0.07, 0, mus);
  else if (e[2] === 'k') { osc('tri', 150, t, 0.08, 0.6, 50, mus); }
  else if (e[2] === 's') hiss(t, 0.09, 0.22, 1800, mus);
  else hiss(t, 0.03, 0.12, 7000, mus);
}
A.music = (name, fast) => {
  A.stopMusic(); if (!ac || !SONGS[name]) return;
  const song = SONGS[name]; if (!song.x) song.x = expand(song);
  const step = 60 / (song.bpm * (fast ? 1.3 : 1)) / 4;
  cur = { name, step, next: 0, start: ac.currentTime + 0.06, idx: [0, 0, 0, 0], loop: 0 };
  const tick = () => {
    if (!cur) return;
    const ahead = ac.currentTime + 0.15, { ev, len } = song.x;
    for (let ch = 0; ch < 4; ch++) {
      for (;;) {
        const list = ev[ch]; if (!list.length) break;
        const i = cur.idx[ch], loopN = Math.floor(i / list.length), e = list[i % list.length];
        const t = cur.start + (loopN * len + e[0]) * step;
        if (t > ahead) break;
        if (t >= ac.currentTime - 0.02 && !muted) playEv(e, ch, t, step);
        cur.idx[ch]++;
      }
    }
  };
  tick(); timer = setInterval(tick, 30);
};
A.stopMusic = () => { cur = null; if (timer) clearInterval(timer); timer = null; };
A.current = () => cur && cur.name;
A.jingle = name => {
  A.stopMusic(); if (!ac || muted) return 0; const j = JINGLES[name]; const step = 60 / j.bpm / 4;
  const d = seq(j.mel, step, 0.25, 0.18); seq(j.bass, step, 'tri', 0.4); return d;
};
})();
