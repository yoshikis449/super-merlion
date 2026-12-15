// Stage themes: sky, distant landmarks, tiles and decoration for every Singapore location.
{
const MG = window.MG, K = MG.bgk, { R, disc, line, rng } = K, mk = MG.mk;

const GROUND = {
  brick: null,
  stone: { O: '#8c8c94', T: '#d0d0d8', b: '#3c3c44' }, grass: { O: '#2c7c3c', T: '#78d878', b: '#0c2c10' },
  sand: { O: '#d8a860', T: '#fce4a0', b: '#8c5c20' }, wood: { O: '#a06830', T: '#d8a060', b: '#4c2808' },
  metal: { O: '#5c6470', T: '#a0a8b0', b: '#202428' }, dirt: { O: '#8c5020', T: '#c89058', b: '#3c1c08' },
  rock: { O: '#787068', T: '#b8b0a8', b: '#38302c' }, red: { O: '#b02818', T: '#f87858', b: '#4c0c04' }
};
const BRICK = {
  pk: null, night: { C: '#d8f0f8', y: '#fcfcfc' },
  leaf: { C: '#b8f8a0', y: '#d8f8c8', Q: '#2c7c3c', p: '#f8b800', Z: '#c84c0c' },
  gold: { C: '#fce4a0', Q: '#c84c0c', p: '#d82800', Z: '#881400' },
  grey: { C: '#c8c8d0', y: '#e8e8f0', Q: '#5c6470', p: '#a0a8b0', Z: '#38404c', G: '#7c8490' }
};
// rim, rim light, rim dark, body, lattice, body light, body dark, dots
const PIPES = {
  super: ['#b0307c', '#f878c8', '#70104c', '#8c2c6c', '#c84898', '#e068b0', '#4c0c34', '#58d854'],
  trunk: ['#3c8c38', '#78d858', '#1c5c1c', '#6c4420', '#8c5c30', '#a87040', '#3c2008', '#b8f818'],
  steel: ['#7c8490', '#c8d0d8', '#3c444c', '#5c6470', '#7c8490', '#a0a8b0', '#30383c', '#f8b800']
};

MG.tileSet = td => {
  const g = GROUND[td.ground || 'brick'], b = BRICK[td.brick || 'pk'];
  if (g) MG.SWAPS['gr_' + td.id] = g; if (b) MG.SWAPS['bk_' + td.id] = b;
  const t = {
    ground: MG.img('ground', 0, g ? 'gr_' + td.id : null), brick: MG.img('brick', 0, b ? 'bk_' + td.id : null),
    q: [MG.img('qblock'), MG.img('qblock', 0, 'q1'), MG.img('qblock', 0, 'q2')],
    coin: [MG.img('coin1'), MG.img('coin1', 0, 'c1'), MG.img('coin1', 0, 'c2')]
  };
  let c = mk(16, 16), x = c.getContext('2d');
  R(x, 0, 0, 16, 16, '#000'); R(x, 1, 1, 14, 14, '#9c6c3c'); R(x, 1, 1, 14, 1, '#c89058'); R(x, 1, 1, 1, 14, '#c89058');
  for (const [a, bb] of [[3, 3], [12, 3], [3, 12], [12, 12]]) R(x, a, bb, 1, 1, '#4c2808');
  t.used = c;
  c = mk(16, 16); x = c.getContext('2d');
  R(x, 0, 0, 16, 16, '#585868'); R(x, 0, 0, 15, 15, '#d8d8e4'); R(x, 2, 2, 12, 12, '#a0a0b0'); R(x, 2, 2, 12, 1, '#b8b8c8');
  const rr = rng(7); for (let i = 0; i < 14; i++) R(x, 3 + rr() * 10, 3 + rr() * 10, 1, 1, rr() > .5 ? '#7c7c8c' : '#c8c8d4');
  t.hard = c;
  const P = PIPES[td.pipe || 'super'];
  c = mk(32, 16); x = c.getContext('2d');
  R(x, 0, 0, 32, 16, '#000'); R(x, 1, 1, 30, 14, P[0]); R(x, 3, 1, 3, 14, P[1]); R(x, 23, 1, 6, 14, P[2]);
  for (let i = 2; i < 30; i += 3) R(x, i, 2 + (i % 2) * 2, 2, 2, i % 6 ? P[7] : '#f8f858');
  R(x, 1, 13, 30, 2, P[2]); t.pipeTop = c;
  c = mk(32, 16); x = c.getContext('2d');
  R(x, 2, 0, 28, 16, '#000'); R(x, 3, 0, 26, 16, P[3]);
  for (let yy = 0; yy < 16; yy++) for (let xx = 3; xx < 29; xx++) if ((xx + yy) % 8 === 0 || (xx - yy + 64) % 8 === 0) R(x, xx, yy, 1, 1, P[4]);
  R(x, 5, 0, 2, 16, P[5]); R(x, 24, 0, 4, 16, P[6]);
  for (const [a, bb] of [[10, 3], [17, 9], [12, 13], [20, 4]]) R(x, a, bb, 2, 2, P[7]);
  t.pipeBody = c;
  c = mk(16, 16); x = c.getContext('2d'); R(x, 7, 0, 2, 16, '#e0e4ec'); R(x, 8, 0, 1, 16, '#8890a0'); t.pole = c;
  c = mk(16, 16); x = c.getContext('2d'); R(x, 7, 8, 2, 8, '#e0e4ec'); disc(x, 8, 6, 4, '#000'); disc(x, 8, 6, 3, '#f8b800'); R(x, 6, 4, 2, 2, '#fce4a0'); t.poleTop = c;
  c = mk(16, 16); x = c.getContext('2d');                       // plank / canopy block (sky stages)
  if (td.plank === 'leaf') { R(x, 0, 0, 16, 16, '#0c4c1c'); for (let i = 0; i < 24; i++) disc(x, (i * 7) % 16, (i * 5) % 16, 2, i % 3 ? '#2c8c38' : '#58d854'); }
  else { R(x, 0, 0, 16, 16, '#3c2008'); R(x, 1, 1, 14, 14, '#a06830'); for (const yy of [5, 10]) R(x, 1, yy, 14, 1, '#6c4420'); R(x, 1, 1, 14, 1, '#d8a060'); R(x, 3, 2, 1, 1, '#3c2008'); R(x, 12, 2, 1, 1, '#3c2008'); }
  t.plank = c;
  c = mk(16, 16); x = c.getContext('2d');                       // boss gate
  R(x, 0, 0, 16, 16, '#202428'); R(x, 1, 0, 14, 16, '#7c8490');
  for (let yy = 0; yy < 16; yy++) for (let xx = 1; xx < 15; xx++) if (((xx + yy) >> 2) % 2 && yy > 5 && yy < 11) R(x, xx, yy, 1, 1, '#f8b800');
  R(x, 2, 1, 12, 1, '#c8d0d8'); t.gate = c;
  return t;
};

// ---------- landmarks: (ctx, x, baseline, palette, rand) -> width ----------
const LM = {
  cbd(c, x, B, P, r) { let w0 = 0; const m = 3 + (r() * 3 | 0); for (let i = 0; i < m; i++) { const w = 12 + (r() * 14 | 0), h = 40 + (r() * 60 | 0); K.towerBlock(c, x + w0, w, h, B, i % 2 ? P.b : P.a, P.w || '#d0e0fc'); w0 += w + 2; } return w0 + 14; },
  mbs(c, x, B, P) { const m = P.mbs || ['#d8e0f0', '#9cb0d0', '#eef2fa']; return K.mbs(c, x + 8, B, m[0], m[1], m[2]); },
  flyer(c, x, B) { return K.flyer(c, x, B, '#f0f4fc', '#c0cce4', '#fcfcfc'); },
  esp(c, x, B) { K.dome(c, x + 26, B, 22, '#d8b060', '#9c7030'); K.dome(c, x + 70, B, 15, '#d8b060', '#9c7030'); return 100; },
  hdb(c, x, B, P, r) {
    for (let i = 0; i < 3; i++) {
      const h = 58 + i * 6 + (r() * 10 | 0); K.towerBlock(c, x + i * 30, 26, h, B, P.hdb || '#c4cce8', P.w || '#e8ecfc', 4);
      for (let yy = B - h + 4; yy < B - 6; yy += 8) R(c, x + i * 30 + 26, yy, 3, 1, ['#f878f8', '#58d8f8', '#f8f858', '#fcfcfc'][(yy >> 3) % 4]);
    }
    return 100;
  },
  shop(c, x, B, P, r) { return K.shophouseRow(c, x, B, 4 + (r() * 3 | 0), P.shop || ['#f0b090', '#e8c098', '#d89878'], P.roof || '#b0482c', P.w || '#fce4a0') + 8; },
  terrace(c, x, B) { return K.shophouseRow(c, x, B, 5, ['#f8b8c8', '#a8d8f8', '#c8f0a0', '#fce4a0', '#d8b8f8'], '#c84c0c', '#fcfcfc') + 10; },
  temple(c, x, B) { return K.temple(c, x + 6, B) + 10; },
  supertrees(c, x, B, P, r) { for (let i = 0; i < 4; i++) K.supertree(c, x + 14 + i * 22, 60 + (r() * 50 | 0), B, '#3c2050', ['#f878f8', '#8858f8', '#3cbcfc', '#f8b800'][i]); line(c, x + 14, B - 30, x + 80, B - 34, '#5c3c70'); return 100; },
  gdome(c, x, B, P) { K.dome(c, x + 34, B, 30, P.a, '#4878a8'); return 84; },
  mall(c, x, B, P) {
    disc(c, x + 36, B - 60, 34, P.a); R(c, x, B - 60, 72, 60, P.a);
    for (let yy = B - 86; yy < B; yy += 5) R(c, x + 2, yy, 68, 1, P.w || '#d0e0fc');
    R(c, x + 10, B - 44, 52, 18, '#1c2850'); for (let i = 0; i < 5; i++) R(c, x + 12 + i * 10, B - 42, 8, 14, ['#f878f8', '#3cbcfc', '#f8b800', '#58d854', '#d82800'][i]);
    return 84;
  },
  hawker(c, x, B, P) {
    R(c, x + 8, B - 30, 84, 30, P.a); for (let i = 0; i < 9; i++) R(c, x + 10 + i * 10, B - 28, 2, 28, P.d || '#5c4428');
    for (let k = 0; k < 14; k++) R(c, x + 2 + k * 2, B - 30 - k, 96 - k * 4, 1, k % 3 ? P.b : '#5c1c10');
    R(c, x + 46, B - 70, 8, 26, P.a); line(c, x + 50, B - 84, x + 50, B - 70, P.d || '#5c4428', 2); disc(c, x + 50, B - 62, 3, '#fcfcfc');
    return 104;
  },
  jewel(c, x, B) {
    const cx = x + 64, cy = B;
    for (let dy = 0; dy <= 54; dy++) { const dx = Math.floor(Math.sqrt(54 * 54 - dy * dy) * 1.15); R(c, cx - dx, cy - dy, dx * 2 + 1, 1, dy % 6 ? '#b8d8f0' : '#88b0d0'); for (let g = -dx + 4; g < dx; g += 10) R(c, cx + g, cy - dy, 1, 1, '#88b0d0'); }
    for (let i = 0; i < 54; i++) R(c, cx - 5 + (i % 3), cy - 54 + i, 10 - (i % 3) * 2, 1, i % 4 ? '#e8f8fc' : '#a4e4fc');
    for (let i = 0; i < 7; i++) disc(c, cx - 50 + i * 16, cy - 6, 8, i % 2 ? '#2c8c38' : '#3cac48');
    return 136;
  },
  forest(c, x, B, P, r) { for (let i = 0; i < 6; i++) disc(c, x + i * 14 + r() * 6, B - 16 - r() * 26, 12 + (r() * 8 | 0), i % 2 ? P.a : P.b); return 84; },
  hill(c, x, B, P, r) { disc(c, x + 90, B + 46, 96, P.b); for (let i = 0; i < 9; i++) disc(c, x + 14 + i * 18, B - 40 - Math.sin(i / 8 * Math.PI) * 44 + r() * 6, 11, i % 2 ? P.a : P.b); return 182; },
  bandstand(c, x, B) {
    for (let i = 0; i < 3; i++) disc(c, x + 10 + i * 50, B - 18, 16, '#2c8c38');
    R(c, x + 22, B - 8, 40, 8, '#e8e8e8'); for (let i = 0; i < 5; i++) R(c, x + 24 + i * 9, B - 30, 2, 22, '#fcfcfc');
    for (let k = 0; k < 12; k++) R(c, x + 18 + k * 2, B - 30 - k, 48 - k * 4, 1, k % 4 ? '#fcfcfc' : '#c8c8d0');
    return 84;
  },
  treetop(c, x, B, P, r) {
    LM.forest(c, x, B, P, r); LM.forest(c, x + 90, B, P, r);
    for (let i = 0; i <= 100; i++) R(c, x + 40 + i, B - 52 + Math.sin(i / 100 * Math.PI) * 10, 1, 2, '#6c4420');
    for (let i = 0; i <= 100; i += 6) line(c, x + 40 + i, B - 52 + Math.sin(i / 100 * Math.PI) * 10, x + 40 + i, B - 62 + Math.sin(i / 100 * Math.PI) * 10, '#a07040');
    return 180;
  },
  mangrove(c, x, B, P, r) {
    for (let i = 0; i < 4; i++) {
      const tx = x + 14 + i * 26 + r() * 6;
      for (let k = -3; k <= 3; k++) for (let t = 0; t < 12; t++) R(c, tx + k * 2 + k * t * 0.4, B - 18 + t * 1.5, 1, 1, '#5c4428');
      disc(c, tx, B - 30, 13, i % 2 ? P.a : P.b);
    }
    R(c, x, B - 10, 112, 2, '#a06830'); for (let i = 0; i < 112; i += 14) R(c, x + i, B - 8, 2, 8, '#6c4420');
    return 112;
  },
  artdeco(c, x, B, P) {
    R(c, x + 6, B - 44, 78, 44, P.a); disc(c, x + 6, B - 38, 6, P.a); disc(c, x + 84, B - 38, 6, P.a); R(c, x, B - 38, 90, 38, P.a);
    for (let yy = B - 40; yy < B - 4; yy += 7) { R(c, x, yy, 90, 2, P.b); for (let i = 4; i < 88; i += 8) R(c, x + i, yy + 3, 4, 3, P.w); }
    R(c, x + 92, B - 46, 10, 46, P.d); for (let yy = B - 44; yy < B; yy += 6) line(c, x + 92, yy, x + 101, yy + 5, P.b);
    return 112;
  },
  hawpar(c, x, B, P, r) {
    R(c, x + 4, B - 40, 6, 40, '#d82800'); R(c, x + 40, B - 40, 6, 40, '#d82800');
    for (let k = 0; k < 8; k++) R(c, x + k, B - 40 - k, 50 - k * 2, 1, k % 2 ? '#2c8c38' : '#00a800');
    for (let i = 0; i < 5; i++) {
      const fx = x + 58 + i * 16, h = 14 + (r() * 14 | 0), col = ['#f87858', '#58d8f8', '#f8f858', '#78f878', '#f878f8'][i];
      R(c, fx - 2, B - 6, 12, 6, '#a0a0a8'); R(c, fx, B - 6 - h, 8, h, col); disc(c, fx + 4, B - 10 - h, 5, col); R(c, fx + 2, B - 12 - h, 1, 1, '#000'); R(c, fx + 6, B - 12 - h, 1, 1, '#000');
    }
    return 140;
  },
  ships(c, x, B, P, r) {
    R(c, x, B - 8, 74, 8, '#883018'); R(c, x + 4, B - 3, 66, 3, '#4c1c0c');
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) R(c, x + 4 + i * 9, B - 14 - row * 6, 8, 5, ['#d82800', '#0058f8', '#00a800', '#f8b800', '#a0a8b0', '#f878f8'][(i + row * 2 + (r() * 3 | 0)) % 6]);
    R(c, x + 60, B - 26, 10, 18, '#fcfcfc'); R(c, x + 63, B - 32, 4, 6, '#d82800');
    return 112;
  },
  cablecar(c, x, B) {
    line(c, x, B - 96, x + 150, B - 40, '#404850'); line(c, x + 60, B - 74, x + 60, B, '#808890', 2);
    for (let i = 20; i < 150; i += 40) { const yy = B - 96 + (i / 150) * 56; R(c, x + i, yy, 1, 6, '#404850'); R(c, x + i - 4, yy + 6, 9, 7, ['#d82800', '#f8b800', '#0058f8'][(i / 40 | 0) % 3]); R(c, x + i - 3, yy + 7, 7, 2, '#d0e8fc'); }
    return 156;
  },
  casuarina(c, x, B, P, r) {
    for (let i = 0; i < 5; i++) { const tx = x + 8 + i * 16, h = 50 + (r() * 30 | 0); R(c, tx, B - h, 2, h, '#5c4428'); for (let k = 0; k < h - 10; k += 3) R(c, tx - (h - k) / 8, B - h + k, (h - k) / 4 + 2, 2, i % 2 ? P.a : P.b); }
    return 92;
  },
  kampong(c, x, B, P, r) {
    for (let i = 0; i < 6; i++) R(c, x + 6 + i * 12, B - 12, 2, 12, '#4c2808');
    R(c, x + 4, B - 36, 72, 24, '#a06830'); for (let yy = B - 34; yy < B - 12; yy += 4) R(c, x + 4, yy, 72, 1, '#7c4c20');
    R(c, x + 14, B - 30, 10, 10, '#3c1c08'); R(c, x + 50, B - 30, 10, 10, '#3c1c08');
    for (let k = 0; k < 14; k++) R(c, x - 2 + k * 2, B - 36 - k, 84 - k * 4, 1, k % 3 ? '#a0a8b0' : '#787c84');
    R(c, x + 92, B - 60, 3, 60, '#7c5c30'); for (const a of [-2.6, -1.9, -1.2, -0.5]) for (let t = 0; t < 18; t++) R(c, x + 93 + Math.cos(a) * t, B - 60 + Math.sin(a) * t + t * t * 0.04, 2, 1, '#2c8c38');
    return 116;
  },
  farm(c, x, B, P) {
    for (let i = 0; i < 3; i++) { for (let dy = 0; dy < 16; dy++) { const dx = Math.floor(Math.sqrt(256 - dy * dy) * 1.2); R(c, x + 20 + i * 40 - dx, B - 8 - dy, dx * 2, 1, dy % 4 ? '#e8f0f0' : '#b8c8c8'); } R(c, x + i * 40, B - 8, 40, 8, P.b); }
    for (let i = 0; i < 120; i += 6) R(c, x + i, B - 6, 3, 2, P.a);
    return 126;
  },
  dragon(c, x, B) {
    const tile = (px, py) => ['#f8b800', '#d82800', '#f87858', '#fce4a0'][((px >> 1) + (py >> 1)) % 4];
    const fill = (x0, y0, w, h) => { for (let yy = 0; yy < h; yy += 2) for (let xx = 0; xx < w; xx += 2) R(c, x0 + xx, y0 + yy, 2, 2, tile(x0 + xx, y0 + yy)); };
    R(c, x, B - 4, 150, 4, '#e8c890');
    fill(x + 8, B - 44, 30, 40); fill(x + 2, B - 36, 10, 10); R(c, x + 18, B - 38, 4, 4, '#000'); R(c, x + 24, B - 52, 3, 10, '#5c4428'); R(c, x + 32, B - 52, 3, 10, '#5c4428');
    for (let a = 0; a < 3; a++) { const ax = x + 50 + a * 32; for (let t = 0; t <= 180; t += 6) { const rad = t * Math.PI / 180; fill(ax + 12 - Math.cos(rad) * 12, B - 4 - Math.sin(rad) * 22, 4, 4); } }
    return 156;
  },
  refinery(c, x, B, P, r) {
    for (let i = 0; i < 3; i++) { const h = 50 + (r() * 40 | 0); R(c, x + i * 22, B - h, 8, h, P.a); for (let yy = B - h + 6; yy < B; yy += 12) { R(c, x + i * 22 - 3, yy, 14, 1, P.b); R(c, x + i * 22 + 2, yy - 2, 1, 1, P.w); } }
    disc(c, x + 84, B - 14, 14, P.b); disc(c, x + 112, B - 12, 12, P.a);
    R(c, x + 130, B - 96, 3, 96, P.a); disc(c, x + 131, B - 100, 4, '#f87858'); disc(c, x + 131, B - 102, 2, '#f8f858');
    return 146;
  },
  waves(c, x, B) {
    for (let i = 0; i < 90; i++) { const h = 6 + Math.abs(Math.sin(i / 14)) * 16; R(c, x + i * 2, B - 44 - h, 1, h, '#c08850'); }
    R(c, x, B - 44, 180, 3, '#5c3818'); for (let i = 20; i < 180; i += 50) R(c, x + i, B - 41, 3, 41, '#787c84');
    return 192;
  },
  truss(c, x, B) {
    R(c, x, B - 50, 150, 3, '#404850'); R(c, x, B - 30, 150, 3, '#404850');
    for (let i = 0; i < 150; i += 15) { line(c, x + i, B - 30, x + i + 15, B - 50, '#404850'); line(c, x + i, B - 50, x + i + 15, B - 30, '#404850'); }
    R(c, x + 20, B - 30, 6, 30, '#787c84'); R(c, x + 124, B - 30, 6, 30, '#787c84');
    return 156;
  },
  rocks(c, x, B, P, r) {
    for (let i = 0; i < 5; i++) { const h = 30 + (r() * 40 | 0), w = 20 + (r() * 10 | 0), rx = x + i * 22; R(c, rx, B - h, w, h, i % 2 ? P.a : P.b); R(c, rx + 3, B - h, 2, h, '#a0a0a8'); disc(c, rx + w / 2, B - h - 4, 7, '#2c7c3c'); }
    return 120;
  },
  barrage(c, x, B, P, r) {
    R(c, x, B - 16, 140, 16, '#d8dce4'); for (let k = 0; k < 8; k++) R(c, x + k * 3, B - 16 - k, 140 - k * 6, 1, '#3cac48');
    for (let i = 0; i < 140; i += 20) R(c, x + i, B - 14, 4, 14, '#a0a8b0');
    for (let i = 0; i < 3; i++) { const kx = x + 20 + i * 44, ky = 40 + r() * 40, col = ['#d82800', '#f8b800', '#0058f8'][i]; for (let d = 0; d < 6; d++) R(c, kx - d, ky + d, d * 2 + 1, 1, col); for (let d = 6; d < 12; d++) R(c, kx - 11 + d, ky + d, 23 - d * 2, 1, col); line(c, kx, ky + 12, kx + 8, ky + 30, '#404850'); }
    return 160;
  },
  lighthouse(c, x, B) {
    disc(c, x + 46, B + 10, 30, '#585048'); R(c, x + 24, B - 14, 44, 14, '#fcfcfc'); R(c, x + 26, B - 18, 40, 4, '#c8c8d0');
    for (let k = 0; k < 64; k++) R(c, x + 40 - (64 - k) / 32, B - 14 - k, 12 + (64 - k) / 16, 1, (k >> 3) % 2 ? '#202020' : '#fcfcfc');
    R(c, x + 38, B - 88, 16, 10, '#f8f878'); R(c, x + 36, B - 78, 20, 2, '#202020'); R(c, x + 40, B - 92, 12, 4, '#202020');
    for (let t = 0; t < 60; t += 2) R(c, x + 56 + t, B - 84 - t * 0.3, 2, 1, '#f8f8a0');
    return 140;
  },
  river(c, x, B, P, r) {
    const w = K.shophouseRow(c, x, B, 5, P.shop, P.roof, P.w);
    for (let i = 0; i < 4; i++) { const ux = x + 12 + i * 28; R(c, ux, B - 50, 2, 16, '#fcfcfc'); for (let k = 0; k < 6; k++) R(c, ux - 10 + k, B - 54 + k, 22 - k * 2, 1, '#f0f0f8'); }
    return w + 14;
  },
  merlion(c, x, B) {
    R(c, x, B - 18, 60, 18, '#a0a8b8'); R(c, x, B - 18, 60, 2, '#d8dce4');
    c.drawImage(MG.img('heroB_stand', 0, 'stone'), x + 6, B - 18 - 96, 48, 96);
    for (let t = 0; t < 40; t++) { const px = x + 52 + t * 1.8, py = B - 86 - t + t * t * 0.06; R(c, px, py, 3, 3, t % 3 ? '#a4e4fc' : '#fcfcfc'); }
    return 140;
  },
  train(c, x, B) {
    R(c, x + 10, B - 44, 150, 30, '#e8ecf0'); R(c, x + 10, B - 22, 150, 3, '#d82800'); R(c, x + 10, B - 26, 150, 2, '#0058f8');
    for (let i = 16; i < 156; i += 12) R(c, x + i, B - 40, 8, 10, '#3c4c68');
    R(c, x + 10, B - 14, 150, 2, '#404850'); return 230;
  }
};

const CL = { day: ['#fcfcfc', '#b4d8fc', '#1c2850'], sunset: ['#fce0c0', '#f8b880', '#a04020'], grey: ['#e8ecf0', '#b0b8c8', '#404858'], pink: ['#fce8f0', '#f8c0d8', '#a04878'], purple: ['#f8d8f8', '#e0a8f0', '#5c2c7c'] };
const day = { a: '#a8c0ec', b: '#94b0e0', w: '#d0e0fc' }, green = { a: '#3c9c48', b: '#2c7c3c' };
const T = MG.TH = {
  bay: { sky: '#5c94fc', sea: 1, far: ['esp', 'cbd', 'mbs', 'cbd', 'flyer', 'cbd', 'hdb'], fp: day, clouds: CL.day, decor: ['palm', 'bush'], statue: 1, music: 'bay', wall: '#f8b8c8' },
  chinatown: { sky: '#fca044', far: ['hdb', 'temple', 'shop', 'shop'], fp: { hdb: '#e8805c', w: '#fcd8a0', shop: ['#f0b090', '#e8c098', '#d89878'] }, sun: [60, 150, 26, '#f87858'], clouds: CL.sunset, lanterns: ['#e83020'], decor: ['rainTree', 'bush'], ground: 'stone', music: 'chinatown', wall: '#a8e0c8', water: ['#5c2c18', '#a05c38'] },
  gardens: { sky: '#000000', stars: 1, moon: 1, far: ['supertrees', 'mbs', 'gdome'], fp: { a: '#14203c', mbs: ['#1c2448', '#f8d878', '#2c3868'] }, nearSuper: 1, decor: ['nightBush'], ground: 'grass', brick: 'night', music: 'gardens', wall: '#c8b8f8', water: ['#0c1c48', '#3c5ca8'] },
  merlionpark: { sky: '#3c2c8c', stars: 1, moon: 1, sea: 1, far: ['merlion', 'cbd', 'mbs', 'esp'], fp: { a: '#5c4ca8', b: '#4c3c98', w: '#f8d878', mbs: ['#6c5cb8', '#f8d878', '#8c7cd8'] }, decor: ['palm', 'bush'], music: 'bay', wall: '#f8b8c8', water: ['#2c3c9c', '#6c7cdc'] },
  sentosa: { sky: '#3cbcfc', sea: 1, far: ['ships', 'cablecar', 'casuarina', 'ships', 'cablecar'], fp: { a: '#4c9c58', b: '#3c8c48' }, clouds: CL.day, decor: ['palm', 'palm', 'bush'], ground: 'sand', music: 'island', wall: '#a8e0f8' },
  orchard: { sky: '#5c94fc', far: ['mall', 'cbd', 'mall', 'cbd'], fp: day, clouds: CL.day, decor: ['rainTree', 'bush'], ground: 'stone', music: 'bay', wall: '#fce4a0' },
  littleindia: { sky: '#f8a8c8', far: ['shop', 'shop', 'hdb', 'shop'], fp: { hdb: '#e898b8', w: '#fce4a0', shop: ['#f8f858', '#58d8f8', '#f878f8', '#78f878', '#f8a858'], roof: '#a83c78' }, bunting: 1, clouds: CL.pink, decor: ['bush', 'flower'], ground: 'red', music: 'chinatown', wall: '#f8f858' },
  clarkequay: { sky: '#1c1040', stars: 1, moon: 1, sea: 1, far: ['river', 'river'], fp: { w: '#f8d878', shop: ['#f878f8', '#58d8f8', '#f8f858', '#f8a858'], roof: '#583878' }, lanterns: ['#f878f8', '#58d8f8', '#f8f858'], decor: ['nightBush'], ground: 'wood', music: 'gardens', wall: '#f8b8c8', water: ['#1c2c68', '#5868b8'] },
  hawker: { sky: '#a4e4fc', far: ['hawker', 'hdb', 'hawker', 'cbd'], fp: { a: '#e8d8c0', b: '#b04830', w: '#fce4a0', d: '#5c4428', hdb: '#c8d0e8' }, clouds: CL.day, decor: ['bush'], ground: 'stone', music: 'chinatown', wall: '#fce4a0' },
  hdb: { sky: '#5c94fc', far: ['hdb', 'hdb', 'hdb', 'cbd'], fp: { a: '#c8d0e8', b: '#b0c0e0', w: '#fcfcfc', hdb: '#e8c8a8' }, clouds: CL.day, decor: ['rainTree', 'bush'], ground: 'stone', music: 'bay', wall: '#a8e0c8' },
  tunnel: { sky: '#101018', tunnel: 1, far: ['train'], fp: {}, decor: [], ground: 'metal', brick: 'grey', pipe: 'steel', music: 'under', wall: '#d0d0d8', water: ['#101018', '#303040'] },
  jewel: { sky: '#a4e4fc', far: ['jewel', 'forest', 'jewel'], fp: green, decor: ['bush', 'flower'], ground: 'grass', brick: 'leaf', music: 'nature', wall: '#d8f0f8' },
  botanic: { sky: '#5cb8fc', far: ['forest', 'bandstand', 'forest', 'forest'], fp: green, clouds: CL.day, decor: ['rainTree', 'bush', 'flower'], ground: 'grass', brick: 'leaf', pipe: 'trunk', music: 'nature', wall: '#fcfcfc' },
  macritchie: { sky: '#88d8f8', sea: 1, far: ['forest', 'treetop', 'forest'], fp: { a: '#2c8c48', b: '#1c6c38' }, clouds: CL.day, decor: ['rainTree'], ground: 'dirt', brick: 'leaf', pipe: 'trunk', plank: 'leaf', music: 'nature', water: ['#3c8cb8', '#88c8e8'] },
  bukittimah: { sky: '#58a8e8', far: ['hill', 'forest'], fp: { a: '#2c7c3c', b: '#1c5c2c' }, clouds: CL.day, decor: ['rainTree', 'bush'], ground: 'dirt', brick: 'leaf', pipe: 'trunk', music: 'nature' },
  sungeibuloh: { sky: '#f8b878', sun: [190, 120, 18, '#f87858'], sea: 1, far: ['mangrove', 'mangrove'], fp: { a: '#3c6c28', b: '#2c5c20' }, clouds: CL.sunset, decor: ['bush'], ground: 'wood', brick: 'leaf', pipe: 'trunk', music: 'nature', water: ['#5c7c48', '#9cb878'] },
  tiongbahru: { sky: '#a4e4fc', far: ['artdeco', 'artdeco', 'forest'], fp: { a: '#f0ece0', b: '#c8c0b0', w: '#5c6c7c', d: '#a09888' }, clouds: CL.day, decor: ['rainTree', 'bush'], ground: 'stone', music: 'bay', wall: '#f0ece0' },
  katong: { sky: '#fcc4d8', far: ['terrace', 'terrace', 'hdb'], fp: { hdb: '#f0b8c8', w: '#fcfcfc' }, clouds: CL.pink, decor: ['bush', 'flower'], ground: 'red', brick: 'gold', music: 'chinatown', wall: '#a8d8f8' },
  hawpar: { sky: '#d878f8', far: ['hawpar', 'forest', 'hawpar'], fp: { a: '#7c3c9c', b: '#5c2c7c' }, clouds: CL.purple, decor: ['bush'], ground: 'red', music: 'under', wall: '#f8f858' },
  eastcoast: { sky: '#fca044', sun: [70, 130, 22, '#f87858'], sea: 1, far: ['ships', 'casuarina', 'ships', 'hdb'], fp: { a: '#c86848', b: '#b05838', w: '#fce4a0', hdb: '#d88868' }, clouds: CL.sunset, decor: ['palm', 'bush'], ground: 'sand', music: 'island', water: ['#c86838', '#f8a868'] },
  ubin: { sky: '#3cbcfc', sea: 1, far: ['kampong', 'forest', 'rocks', 'kampong'], fp: green, clouds: CL.day, decor: ['palm', 'bush'], ground: 'dirt', brick: 'leaf', pipe: 'trunk', music: 'island', wall: '#c8a070' },
  kranji: { sky: '#fce4a0', far: ['farm', 'forest', 'farm'], fp: { a: '#5c9c38', b: '#3c7c28' }, clouds: ['#fcfcf0', '#f0e0b0', '#8c7040'], decor: ['bush', 'flower'], ground: 'dirt', brick: 'leaf', pipe: 'trunk', music: 'island', wall: '#f0e0c8' },
  dragon: { sky: '#5c94fc', far: ['hdb', 'dragon', 'hdb'], fp: { hdb: '#d0c0e0', w: '#fcfcfc' }, clouds: CL.day, decor: ['rainTree', 'bush'], ground: 'sand', music: 'bay', wall: '#f8d878' },
  jurong: { sky: '#1c0c20', stars: 1, far: ['refinery', 'refinery', 'refinery'], fp: { a: '#3c2c48', b: '#2c1c38', w: '#f8b800' }, decor: [], ground: 'metal', brick: 'grey', pipe: 'steel', music: 'under', wall: '#a0a8b0', water: ['#1c1c2c', '#3c3c5c'] },
  henderson: { sky: '#f87858', sun: [200, 150, 24, '#fca044'], far: ['hill', 'waves', 'forest'], fp: { a: '#3c6c38', b: '#2c5c28' }, clouds: CL.sunset, decor: ['rainTree'], ground: 'wood', brick: 'leaf', pipe: 'trunk', plank: 'wood', music: 'nature', water: ['#2c4c28', '#4c7c48'] },
  rail: { sky: '#4890d8', far: ['forest', 'truss', 'forest'], fp: { a: '#2c7c3c', b: '#1c5c2c' }, clouds: CL.grey, decor: ['rainTree', 'bush'], ground: 'dirt', brick: 'leaf', pipe: 'trunk', music: 'island', wall: '#c8c8d0' },
  guilin: { sky: '#78a8c8', sea: 1, far: ['rocks', 'hdb', 'rocks'], fp: { a: '#8c8c94', b: '#6c6c74', hdb: '#b0b8c8', w: '#e8ecf0' }, clouds: CL.grey, decor: ['bush'], ground: 'rock', brick: 'grey', music: 'nature', water: ['#3c6c7c', '#7cacbc'] },
  barrage: { sky: '#5cc8fc', sea: 1, far: ['barrage', 'cbd', 'mbs', 'barrage'], fp: day, clouds: CL.day, decor: ['bush'], ground: 'grass', music: 'bay' },
  buangkok: { sky: '#5c94fc', far: ['hdb', 'kampong', 'hdb', 'kampong'], fp: { a: '#3c9c48', b: '#2c7c3c', hdb: '#c8d0e8', w: '#fcfcfc' }, clouds: CL.day, decor: ['palm', 'bush'], ground: 'dirt', brick: 'leaf', pipe: 'trunk', music: 'island', wall: '#c8a070' },
  coney: { sky: '#3cbcfc', sea: 1, far: ['casuarina', 'casuarina', 'ships'], fp: { a: '#2c6c38', b: '#1c5c2c' }, clouds: CL.day, decor: ['palm', 'bush'], ground: 'sand', brick: 'leaf', pipe: 'trunk', music: 'island' },
  semakau: { sky: '#7cc4fc', sea: 1, far: ['mangrove', 'ships', 'mangrove'], fp: { a: '#3c6c28', b: '#2c5c20' }, clouds: CL.day, decor: ['bush'], ground: 'sand', plank: 'wood', music: 'island' },
  lighthouse: { sky: '#202848', stars: 1, moon: 1, sea: 1, far: ['lighthouse', 'ships', 'lighthouse'], fp: { a: '#384068', b: '#283058' }, decor: [], ground: 'rock', brick: 'grey', pipe: 'steel', music: 'under', water: ['#283868', '#5868a8'] }
};
for (const id in T) { T[id].id = id; T[id].water = T[id].water || ['#3cbcfc', '#a4e4fc']; }

function bunting(c, x0, x1, y) {
  for (let x = x0; x < x1; x++) R(c, x, y + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 10, 1, 1, '#4c2808');
  for (let x = x0 + 6, i = 0; x < x1 - 6; x += 10, i++) { const yy = y + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 10; for (let k = 0; k < 6; k++) R(c, x - 3 + k / 2, yy + k, 7 - k, 1, ['#f8b800', '#d82800', '#00a800', '#f878f8', '#0058f8'][i % 5]); }
}

MG.buildBG = lv => {
  const td = T[lv.theme], W = lv.w * 16, fw = Math.ceil((W - 256) * 0.5) + 272;
  const far = mk(fw, 240), f = far.getContext('2d'), near = mk(W, 240), n = near.getContext('2d');
  f.imageSmoothingEnabled = n.imageSmoothingEnabled = false;
  const rand = rng(lv.seed || 3), B = td.sea ? 182 : td.tunnel ? 200 : 208;
  const ground = tx => lv.t[13 * lv.w + tx] === 1;
  const okGround = (px, w) => { for (let a = Math.floor(px / 16); a <= Math.floor((px + w) / 16); a++) if (!ground(a)) return false; return true; };
  if (td.stars) for (let i = 0; i < fw / 5; i++) R(f, rand() * fw, rand() * 150, 1, 1, rand() > .8 ? '#f8d878' : '#fcfcfc');
  if (td.tunnel) {
    R(f, 0, 48, fw, 160, '#1c1c26'); R(f, 0, 60, fw, 2, '#2c2c38'); R(f, 0, 150, fw, 2, '#2c2c38');
    for (let x = 0; x < fw; x += 48) { R(f, x, 64, 8, 3, '#f8d878'); R(f, x + 2, 67, 4, 1, '#a08840'); }
    for (let x = 0; x < fw; x += 3) R(f, x, 100 + Math.sin(x / 30) * 3, 1, 1, '#404050');
  }
  if (td.sea) { R(f, 0, B + 4, fw, 240, td.water[0]); R(f, 0, B, fw, 4, '#58789c'); for (let i = 0; i < fw / 6; i++) R(f, rand() * fw, B + 8 + rand() * 18, 3 + rand() * 6, 1, td.water[1]); }
  let x = 8, k = 0;
  while (x < fw) x += LM[td.far[k++ % td.far.length]](f, x, B, td.fp, rand) + (td.tunnel ? 160 : 0);
  if (td.clouds) for (let x2 = 40; x2 < W; x2 += 130 + rand() * 120) K.cloud(n, x2, 26 + rand() * 50, rand() > .6 ? 1.4 : 1, ...td.clouds);
  if (td.lanterns) for (let x2 = 120; x2 < W - 300; x2 += 220 + rand() * 120) K.lanterns(n, x2, x2 + 110, 36 + rand() * 16);
  if (td.bunting) for (let x2 = 100; x2 < W - 300; x2 += 200 + rand() * 120) bunting(n, x2, x2 + 120, 40 + rand() * 16);
  if (td.nearSuper) for (let x2 = 80; x2 < W - 200; x2 += 220 + rand() * 160) K.supertree(n, x2, 110 + (rand() * 40 | 0), 208, '#5c2c74', '#f878f8', '#fcfcfc');
  if (td.statue) K.statue(n, 2);
  const decor = td.decor || [];
  if (decor.length) for (let x2 = 60; x2 < lv.goalX * 16 - 64; x2 += 70 + rand() * 90) {
    const w = 24 + (rand() * 30 | 0); if (!okGround(x2, w)) continue;
    const d = decor[(rand() * decor.length) | 0];
    if (d === 'palm') K.palm(n, x2, 54 + (rand() * 20 | 0), rand);
    else if (d === 'rainTree') K.rainTree(n, x2 + 10, 34, '#58a838', '#1c4c10');
    else if (d === 'nightBush') K.bush(n, x2, w, '#0c6c3c', '#f878f8', '#002810');
    else if (d === 'flower') { for (let i = 0; i < w; i += 4) { R(n, x2 + i, 202, 1, 6, '#2c8c38'); R(n, x2 + i - 1, 200, 3, 3, ['#f878f8', '#f8b800', '#d82800', '#fcfcfc'][(i / 4) % 4]); } }
    else K.bush(n, x2, w, '#00a800', '#88e858', '#003800');
  }
  lv.doorX = K.shophouse(n, lv.houseX * 16, 208, td.wall || '#f8b8c8');
  return { far, near, sky: td.sky, td };
};
}
