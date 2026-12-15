// Graphics: palette, sprite cache, bitmap font, tiles and Singapore backdrops.
(() => {
const MG = window.MG;
const PAL = MG.PAL = {
  K: '#000000', D: '#1c2850', W: '#fcfcfc', h: '#bcc4d4', H: '#7c7c7c',
  R: '#d82800', r: '#881400', O: '#c84c0c', T: '#fcbcb0', Y: '#f8b800', y: '#fce4a0',
  B: '#8c5020', b: '#4c2808', C: '#f0d8a8', G: '#00a800', g: '#58d854', v: '#005800',
  L: '#3cbcfc', N: '#0058f8', P: '#8858f8', p: '#f878f8', Z: '#d80078', Q: '#00a8a8', o: '#b8c060',
  m: '#a08060', n: '#5c4428', f: '#f0a890'
};
MG.SWAPS = {
  fire: { L: 'R', h: 'Y' },
  star0: { W: 'y', h: 'O', L: 'R' }, star1: { W: 'g', h: 'G', L: 'Y' }, star2: { W: 'p', h: 'P', L: 'W' }, star3: { W: 'L', h: 'N', L: 'W' },
  q1: { Y: 'O', r: 'b' }, q2: { Y: 'B', r: 'b' }, c1: { Y: 'O', y: 'Y' }, c2: { Y: 'B', y: 'O' },
  stone: { W: '#d8dce4', h: '#a0a8b8', L: '#b8c0cc', D: '#505868', R: '#7c8494', K: '#303440' },
  gr_chinatown: { O: '#8c8c94', T: '#d0d0d8', b: '#3c3c44' },
  gr_gardens: { O: '#2c7c3c', T: '#78d878', b: '#0c2c10' },
  br_gardens: { C: '#d8f0f8', y: '#fcfcfc' },
  kingEx: { B: '#a82060', C: '#f8a8c8', o: '#d86020', y: '#f8f858', m: '#8c8c94', f: '#f8d8b8', H: '#d82800', W: '#f8b800' }
};

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
MG.mk = mk;
const cache = {};
function build(rows, swap) {
  const c = mk(rows[0].length, rows.length), x = c.getContext('2d');
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    let ch = rows[j][i];
    if (ch === '.') continue;
    if (swap && swap[ch]) ch = swap[ch];
    x.fillStyle = PAL[ch] || ch; x.fillRect(i, j, 1, 1);
  }
  return c;
}
// MG.img('otter1', flip, swapName, vflip)
MG.img = (name, flip, swap, vflip) => {
  const key = name + '|' + (flip ? 1 : 0) + '|' + (swap || '') + '|' + (vflip ? 1 : 0);
  if (cache[key]) return cache[key];
  let c = build(MG.SPR[name], swap && MG.SWAPS[swap]);
  if (flip || vflip) {
    const f = mk(c.width, c.height), x = f.getContext('2d');
    x.translate(flip ? c.width : 0, vflip ? c.height : 0); x.scale(flip ? -1 : 1, vflip ? -1 : 1); x.drawImage(c, 0, 0);
    c = f;
  }
  return (cache[key] = c);
};

// ---------- 5x7 bitmap font, drawn bold in an 8px cell ----------
const F = {
  '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110',
  '2': '01110100010000100010001000100011111', '3': '11111000100010000010000011000101110',
  '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110',
  '6': '00110010001000011110100011000101110', '7': '11111000010001000100010000100001000',
  '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010001001100',
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110',
  C: '01110100011000010000100001000101110', D: '11100100101000110001100011001011100',
  E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
  G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001',
  I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100',
  K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
  M: '10001110111010110101100011000110001', N: '10001100011100110101100111000110001',
  O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000',
  Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
  U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100',
  W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001',
  Y: '10001100011000101010001000010000100', Z: '11111000010001000100010001000011111',
  '-': '00000000000000011111000000000000000', 'x': '00000100010101000100010101000100000',
  '!': '00100001000010000100001000000000100', '.': '00000000000000000000000000110001100',
  ':': '00000011000110000000011000110000000', '?': '01110100010000100010001000000000100',
  '/': '00001000010001000100010001000010000', "'": '00100001000100000000000000000000000',
  '$': '00100011111010001110001011111000100', ',': '00000000000000000000011000010001000',
  '@': '01110100011011110101101111000001110', '*': '00000101010111011111011101010100000'
};
const glyphs = {};
function glyph(ch, col) {
  const k = ch + col; if (glyphs[k]) return glyphs[k];
  const bits = F[ch]; const c = mk(8, 8), x = c.getContext('2d'); x.fillStyle = col;
  if (bits) for (let i = 0; i < 35; i++) if (bits[i] === '1') x.fillRect(i % 5, Math.floor(i / 5), 2, 1);
  return (glyphs[k] = c);
}
MG.text = (ctx, str, x, y, col = '#fcfcfc', s = 1) => {
  str = String(str).toUpperCase().replace(/×/g, 'x');
  for (let i = 0; i < str.length; i++) {
    let ch = str[i]; if (ch === 'X' && str[i] === 'x') ch = 'x';
    if (ch !== ' ') ctx.drawImage(glyph(ch, col), x + i * 8 * s, y, 8 * s, 8 * s);
  }
};
MG.textC = (ctx, str, cx, y, col, s = 1) => MG.text(ctx, str, Math.round(cx - String(str).length * 4 * s), y, col, s);

// ---------- drawing helpers ----------
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const disc = (c, cx, cy, r, col) => {
  c.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.6)); c.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1); }
};
const line = (c, x0, y0, x1, y1, col, t = 1) => {
  c.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
};
MG.R = R; MG.disc = disc; MG.line = line;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- backdrop pieces ----------
function cloud(c, x, y, s, fill, shade, out) {
  const P = [[8, 10, 7], [19, 6, 9], [30, 9, 8], [39, 12, 6]].map(([a, b, r]) => [x + a * s, y + b * s, Math.round(r * s)]);
  for (const [a, b, r] of P) disc(c, a, b, r + 1, out);
  for (const [a, b, r] of P) disc(c, a, b, r, shade);
  for (const [a, b, r] of P) disc(c, a, b - 1, r - 1, fill);
}
function bush(c, x, w, fill, light, out) {
  const n = Math.max(2, Math.round(w / 12));
  const P = []; for (let i = 0; i < n; i++) P.push([x + 7 + i * 11, 204 - (i % 2 ? 9 : 6), i % 2 ? 9 : 7]);
  for (const [a, b, r] of P) disc(c, a, b, r + 1, out);
  for (const [a, b, r] of P) disc(c, a, b, r, fill);
  for (const [a, b, r] of P) { R(c, a - 3, b - r + 3, 2, 2, light); R(c, a + 1, b - r + 5, 1, 1, light); }
}
function palm(c, x, h, rr) {
  let tx = x, ty = 208 - h;
  for (let i = 0; i < h; i++) { const px = x + Math.round(Math.sin(i / h * 1.3) * 7); R(c, px, 208 - i, 4, 1, i % 6 < 1 ? '#4c2808' : '#a06830'); tx = px + 2; }
  for (const a of [-2.9, -2.3, -1.6, -0.9, -0.2, 0.4]) {
    for (let t = 0; t < 24; t++) {
      const px = tx + Math.cos(a) * t, py = ty + Math.sin(a) * t + t * t * 0.035;
      R(c, px, py, 2, 2, '#007800'); if (t % 4 === 0) R(c, px + (Math.cos(a) > 0 ? 1 : -1), py + 2, 2, 2, '#00a800');
    }
  }
  disc(c, tx - 1, ty + 3, 2, '#6c4010'); disc(c, tx + 3, ty + 4, 2, '#6c4010');
}
function rainTree(c, x, h, fill, dark) {
  R(c, x, 208 - h, 4, h, '#5c3818'); R(c, x - 6, 208 - h + 10, 8, 2, '#5c3818'); R(c, x + 3, 208 - h + 6, 9, 2, '#5c3818');
  for (const [a, b, r] of [[-12, -h, 10], [0, -h - 6, 12], [13, -h, 10], [-4, -h + 4, 9], [8, -h + 4, 9]]) disc(c, x + a, 208 + b, r + 1, dark);
  for (const [a, b, r] of [[-12, -h, 10], [0, -h - 6, 12], [13, -h, 10]]) disc(c, x + a, 208 + b - 1, r - 1, fill);
}
function towerBlock(c, x, w, h, base, body, win, step = 3) {
  R(c, x, base - h, w, h, body);
  for (let yy = base - h + 3; yy < base - 2; yy += step) for (let xx = x + 2; xx < x + w - 2; xx += 3) R(c, xx, yy, 1, 1, win);
}
function mbs(c, x, B, body, win, deck) {
  for (let i = 0; i < 3; i++) {
    const tx = x + i * 26;
    R(c, tx, B - 86, 16, 86, body); line(c, tx + 16, B - 86, tx + 19, B, body, 2);
    for (let yy = B - 80; yy < B; yy += 4) R(c, tx + 2, yy, 13, 1, win);
  }
  R(c, x - 8, B - 93, 96, 6, deck); R(c, x - 8, B - 88, 96, 1, win); R(c, x + 88, B - 92, 8, 3, deck);
  for (let i = 0; i < 9; i++) R(c, x - 4 + i * 10, B - 96, 4, 3, '#3c8c3c');
  return 112;
}
function flyer(c, x, B, ring, spoke, pod) {
  const cx = x + 50, cy = B - 60, r = 46;
  line(c, cx, cy, cx - 16, B, spoke, 2); line(c, cx, cy, cx + 16, B, spoke, 2);
  for (let a = 0; a < 16; a++) line(c, cx, cy, cx + Math.cos(a * Math.PI / 8) * r, cy + Math.sin(a * Math.PI / 8) * r, spoke);
  for (let a = 0; a < 360; a += 1.5) { const t = a * Math.PI / 180; R(c, cx + Math.cos(t) * r, cy + Math.sin(t) * r, 2, 2, ring); }
  for (let a = 0; a < 28; a++) { const t = a * Math.PI / 14; R(c, cx + Math.cos(t) * (r + 2) - 1, cy + Math.sin(t) * (r + 2) - 1, 3, 3, pod); }
  R(c, cx - 30, B - 10, 60, 10, spoke);
  return 112;
}
function dome(c, cx, B, r, fill, dark) {
  for (let dy = 0; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) * 1.25); for (let xx = -dx; xx <= dx; xx++) R(c, cx + xx, B - dy, 1, 1, ((xx + dy) % 4 === 0 || (xx - dy + 400) % 4 === 0) ? dark : fill); }
}
function supertree(c, x, h, B, trunk, glow, lit) {
  for (let i = 0; i < h; i++) { const w = 3 + Math.round(Math.pow(i / h, 3) * 14); R(c, x - w / 2, B - i, w, 1, trunk); }
  const top = B - h; R(c, x - 10, top - 2, 21, 3, trunk);
  for (let i = -9; i <= 9; i += 3) { R(c, x + i, top - 4, 2, 2, glow); if (lit) R(c, x + i + 1, top - 6, 1, 1, lit); }
  for (let i = 0; i < h - 6; i += 7) R(c, x - 1 + (i % 14 ? 1 : -1), B - i - 4, 1, 1, glow);
}
function shophouseRow(c, x, B, n, cols, roof, win) {
  let xx = x;
  for (let i = 0; i < n; i++) {
    const w = 22, h = 34 + (i % 3) * 4, col = cols[i % cols.length];
    R(c, xx, B - h, w, h, col);
    for (let k = 0; k < 6; k++) R(c, xx - 1 + k, B - h - 6 + k, w + 2 - k * 2, 1, roof);
    R(c, xx + 3, B - h + 6, 4, 7, win); R(c, xx + 9, B - h + 6, 4, 7, win); R(c, xx + 15, B - h + 6, 4, 7, win);
    R(c, xx, B - 14, w, 1, roof); R(c, xx + 3, B - 11, 16, 11, roof);
    xx += w + 1;
  }
  return xx - x;
}
function temple(c, x, B) {
  R(c, x + 8, B - 40, 64, 40, '#c83c2c'); R(c, x + 12, B - 32, 10, 32, '#8c1c10'); R(c, x + 58, B - 32, 10, 32, '#8c1c10');
  R(c, x + 30, B - 24, 20, 24, '#4c0c04'); R(c, x + 30, B - 26, 20, 2, '#f8b800');
  for (const [y0, w0] of [[B - 40, 80], [B - 62, 60], [B - 80, 40]]) {
    for (let k = 0; k < 8; k++) R(c, x + 40 - w0 / 2 + k, y0 - k, w0 - k * 2, 1, '#8c1c10');
    R(c, x + 40 - w0 / 2 - 2, y0 - 1, 4, 2, '#f8b800'); R(c, x + 40 + w0 / 2 - 2, y0 - 1, 4, 2, '#f8b800');
    if (w0 < 80) R(c, x + 40 - w0 / 2 + 6, y0, w0 - 12, 14, '#c83c2c');
  }
  R(c, x + 36, B - 92, 8, 4, '#f8b800');
  return 90;
}
function lanterns(c, x0, x1, y) {
  for (let x = x0; x < x1; x++) { const t = (x - x0) / (x1 - x0); R(c, x, y + Math.sin(t * Math.PI) * 14, 1, 1, '#4c2808'); }
  for (let x = x0 + 10; x < x1 - 6; x += 18) {
    const t = (x - x0) / (x1 - x0), ly = y + Math.sin(t * Math.PI) * 14;
    R(c, x, ly, 1, 3, '#4c2808'); disc(c, x, ly + 8, 4, '#881400'); disc(c, x, ly + 8, 3, '#e83020');
    R(c, x - 2, ly + 3, 5, 1, '#f8b800'); R(c, x - 2, ly + 12, 5, 1, '#f8b800'); R(c, x, ly + 13, 1, 3, '#f8b800'); R(c, x - 1, ly + 6, 1, 3, '#f87858');
  }
}
function statue(c, x) {
  R(c, x, 176, 34, 32, '#505868'); R(c, x + 1, 177, 32, 31, '#a0a8b8'); R(c, x + 1, 177, 32, 3, '#d8dce4');
  c.drawImage(MG.img('heroB_stand', 0, 'stone'), x + 9, 144);
  for (let t = 0; t < 34; t++) { const px = x + 25 + t * 1.6, py = 154 - t * 1.1 + t * t * 0.07; if (t % 2 === 0) R(c, px, py, 2, 2, t % 4 ? '#a4e4fc' : '#fcfcfc'); }
}
// Shophouse at the goal (5 tiles wide). Returns the door centre.
function shophouse(c, x, B, wall) {
  R(c, x - 2, B - 98, 84, 98, '#3c1408'); R(c, x, B - 96, 80, 96, wall);
  for (let k = 0; k < 14; k++) R(c, x - 6 + k, B - 98 - k, 92 - k * 2, 1, k % 3 ? '#c84c0c' : '#881400');
  R(c, x - 2, B - 52, 84, 5, '#fcfcfc'); for (let i = 0; i < 84; i += 4) R(c, x - 2 + i, B - 48, 2, 2, '#bcc4d4');
  for (const px of [0, 38, 76]) R(c, x + px, B - 96, 4, 96, '#fcfcfc');
  for (const wx of [x + 8, x + 33, x + 58]) {
    R(c, wx - 1, B - 90, 16, 32, '#fcfcfc'); disc(c, wx + 7, B - 88, 7, '#fcfcfc');
    R(c, wx + 1, B - 86, 12, 26, '#007848'); for (let yy = B - 84; yy < B - 60; yy += 3) R(c, wx + 2, yy, 10, 1, '#00a860');
    R(c, wx + 6, B - 86, 1, 26, '#004828');
  }
  R(c, x + 16, B - 45, 48, 11, '#1c0c04'); MG.text(c, 'KOPI', x + 24, B - 43, '#f8b800');
  R(c, x + 30, B - 32, 20, 32, '#fcfcfc'); disc(c, x + 40, B - 30, 10, '#fcfcfc');
  R(c, x + 32, B - 30, 16, 30, '#1c0c04'); disc(c, x + 40, B - 29, 8, '#1c0c04');
  for (const wx of [x + 8, x + 56]) { R(c, wx, B - 30, 16, 18, '#fcfcfc'); R(c, wx + 2, B - 28, 12, 14, '#4c2808'); R(c, wx + 7, B - 28, 2, 14, '#fcfcfc'); }
  disc(c, x + 6, B - 4, 4, '#00a800'); disc(c, x + 74, B - 4, 4, '#00a800');
  return x + 40;
}

// helpers shared with themes.js (which builds tiles and backdrops per stage)
MG.bgk = { R, disc, line, rng, cloud, bush, palm, rainTree, towerBlock, mbs, flyer, dome, supertree, shophouseRow, temple, lanterns, statue, shophouse };
})();
