// Stage layouts (original). Rows 0-14; ground occupies rows 13-14; row 9 is "block height".
// Tiles: 1 ground 2 brick 3 ang-pao block 4 used 5 granite 6-9 supertree pipe 10 hidden 12 coin 15 pole 16 pole top
(() => {
const MG = window.MG;
function builder(w) {
  const t = new Uint8Array(w * 15), c = {}, ents = [];
  const set = (x, y, v) => { if (x >= 0 && x < w && y >= 0 && y < 15) t[y * w + x] = v; };
  const L = {
    w, t, c, ents,
    ground(a, b) { for (let x = a; x <= b; x++) { set(x, 13, 1); set(x, 14, 1); } },
    q(x, y, what = 'coin') { set(x, y, 3); c[y * w + x] = what; },
    hidden(x, y, what = '1up') { set(x, y, 10); c[y * w + x] = what; },
    br(a, b, y, what) { for (let x = a; x <= b; x++) set(x, y, 2); if (what) c[y * w + a] = what; },
    hard(x, y) { set(x, y, 5); },
    col(x, h) { for (let i = 0; i < h; i++) set(x, 12 - i, 5); },
    up(x, n) { for (let i = 0; i < n; i++) L.col(x + i, i + 1); },
    down(x, n) { for (let i = 0; i < n; i++) L.col(x + i, n - i); },
    pipe(x, h, plant, deep) {
      const top = 13 - h, bot = deep ? 14 : 12;
      set(x, top, 6); set(x + 1, top, 7);
      for (let y = top + 1; y <= bot; y++) { set(x, y, 8); set(x + 1, y, 9); }
      if (plant) ents.push({ type: 'pitcher', x: x * 16 + 8, y: top * 16 });
    },
    coins(a, b, y) { for (let x = a; x <= b; x++) set(x, y, 12); },
    e(type, x, y = 12) { ents.push({ type, x: x * 16, y: (y + 1) * 16 }); },
    goal(x) { set(x, 12, 5); for (let y = 3; y <= 11; y++) set(x, y, 15); set(x, 2, 16); L.goalX = x; L.houseX = x + 6; },
    plank(a, b, y) { for (let x = a; x <= b; x++) set(x, y, 11); },
    lift(x, yTop, mode, o = {}) { ents.push({ type: 'lift', x: x * 16, y: yTop, mode, ...o }); },
    get: (x, y) => (x >= 0 && x < w && y >= 0 && y < 15) ? t[y * w + x] : 0,
    set
  };
  return L;
}

const DEFS = [
  { name: '1-1', title: 'MARINA BAY', theme: 'bay', w: 196, seed: 11, check: 95, build(L) {
    L.ground(0, 47); L.ground(51, 85); L.ground(89, 131); L.ground(136, 195);
    L.coins(9, 12, 9);
    L.br(16, 16, 9); L.q(17, 9, 'power'); L.br(18, 18, 9); L.q(19, 9); L.br(20, 20, 9); L.q(18, 5);
    L.e('otter', 24);
    L.pipe(28, 2);
    L.e('otter', 33); L.e('otter', 35);
    L.pipe(38, 3);
    L.q(42, 9); L.q(43, 9);
    L.e('turtle', 45);
    L.br(54, 60, 5); L.coins(54, 60, 4); L.br(55, 55, 9); L.q(56, 9, 'power'); L.br(57, 57, 9);
    L.hidden(62, 9, '1up');
    L.e('mosquito', 64, 8);
    L.pipe(67, 2);
    L.e('otter', 71); L.e('otter', 72);
    L.pipe(75, 4, true);
    L.up(80, 4); L.col(84, 4); L.col(85, 4);
    L.down(89, 4);
    L.br(97, 102, 9); L.c[9 * L.w + 99] = 'coins'; L.c[9 * L.w + 101] = 'star';
    L.q(100, 5, 'power');
    L.e('turtle', 104); L.e('otter', 107); L.e('otter', 108); L.e('otter', 110);
    L.pipe(113, 3);
    for (let x = 118; x <= 121; x++) L.hard(x, 9);
    L.coins(118, 121, 8);
    L.e('mosquito', 123, 7);
    L.q(125, 9); L.q(126, 9); L.q(127, 9); L.q(126, 5, 'power');
    L.e('otter', 129);
    L.br(133, 134, 10);
    L.e('mosquito', 141, 8); L.e('otter', 145); L.e('otter', 147);
    L.pipe(150, 2);
    L.coins(154, 157, 9);
    L.e('turtle', 158);
    L.up(162, 8); L.col(170, 8);
    L.goal(178);
  } },
  { name: '1-2', title: 'CHINATOWN', theme: 'chinatown', w: 212, seed: 23, check: 105, build(L) {
    L.ground(0, 40); L.ground(44, 75); L.ground(79, 82); L.ground(86, 120); L.ground(125, 160); L.ground(164, 211);
    L.q(10, 9); L.br(11, 11, 9); L.q(12, 9, 'power'); L.br(13, 13, 9);
    L.e('otter', 16); L.e('durian', 20);
    L.pipe(23, 3, true);
    L.br(26, 31, 5); L.coins(26, 31, 4); L.q(29, 5);
    L.e('otter', 30); L.e('otter', 32);
    L.pipe(35, 4, true);
    L.q(46, 9); L.q(47, 9, 'power'); L.q(48, 9);
    L.e('durian', 52); L.e('durian', 55);
    L.br(58, 62, 9); L.c[9 * L.w + 60] = 'coins'; L.br(58, 62, 5); L.coins(58, 62, 4);
    L.e('mosquito', 63, 7);
    L.pipe(67, 2, true); L.pipe(72, 3, true);
    L.hidden(81, 9, '1up');
    L.e('turtle', 90); L.e('otter', 93); L.e('otter', 95);
    L.col(98, 1); L.col(99, 2); L.col(100, 3); L.col(101, 3); L.col(102, 2); L.col(103, 1);
    L.br(108, 112, 9); L.c[9 * L.w + 110] = 'star';
    L.e('mosquito', 112, 6); L.e('mosquito', 116, 9);
    L.pipe(117, 2);
    L.br(122, 123, 9); L.coins(122, 123, 8);
    L.e('durian', 130); L.e('durian', 132); L.e('otter', 135);
    L.q(138, 9); L.br(139, 139, 9); L.q(140, 9, 'power'); L.br(141, 141, 9); L.q(142, 9);
    L.pipe(146, 4, true);
    L.e('turtle', 150); L.e('mosquito', 154, 7);
    L.col(157, 2); L.col(158, 3); L.col(159, 4); L.col(160, 4);
    L.down(164, 4);
    L.e('otter', 172); L.e('otter', 174); L.e('durian', 178);
    L.pipe(181, 2, true);
    L.up(185, 8); L.col(193, 8);
    L.goal(200);
  } },
  { name: '1-3', title: 'GARDENS BY THE BAY', theme: 'gardens', w: 200, seed: 37, check: 107, build(L) {
    L.ground(0, 20); L.pipe(14, 2); L.e('otter', 18);
    L.pipe(22, 3, false, true);
    L.ground(25, 40);
    L.br(27, 27, 9); L.q(28, 9, 'power'); L.br(29, 29, 9);
    L.e('mosquito', 32, 8); L.e('durian', 36);
    L.pipe(43, 3, false, true); L.pipe(46, 4, true, true);
    L.ground(49, 64);
    L.coins(52, 56, 9); L.e('otter', 58); L.e('otter', 60);
    L.br(55, 61, 5); L.c[5 * L.w + 58] = 'coins';
    L.hard(66, 10); L.hard(67, 10); L.hard(69, 8); L.hard(70, 8); L.coins(69, 70, 7);
    L.ground(72, 95);
    L.e('turtle', 76); L.e('mosquito', 80, 7); L.e('mosquito', 84, 9);
    L.q(82, 9); L.q(83, 9, 'power'); L.q(84, 9);
    L.pipe(88, 3, true);
    L.e('durian', 92);
    L.pipe(97, 2, false, true); L.pipe(100, 4, true, true); L.pipe(103, 5, false, true);
    L.ground(105, 130);
    L.e('otter', 110); L.e('otter', 111); L.e('otter', 113);
    L.br(116, 120, 9); L.c[9 * L.w + 118] = 'star';
    L.hidden(124, 9, '1up');
    L.e('durian', 126); L.e('mosquito', 128, 6);
    L.br(133, 134, 10); L.br(137, 138, 8); L.coins(137, 138, 7);
    L.ground(140, 199);
    L.e('turtle', 145); L.e('otter', 148); L.e('otter', 150);
    L.pipe(153, 3, true); L.pipe(158, 4, true);
    L.e('durian', 162); L.e('mosquito', 166, 7); L.e('mosquito', 170, 9);
    L.up(172, 8); L.col(180, 8);
    L.goal(186);
  } }
];

// ---------- worlds 1-4 to 8-4: stages built from sections, getting more obscure ----------
const BOSS = {
  1: { base: 'otter', hp: 6, speed: 0.7, jump: 120, jumpV: 5, name: 'KING OTTER' },
  2: { base: 'lizard', hp: 6, speed: 0.6, charge: 150, name: 'KING BIAWAK' },
  3: { base: 'crow', fly: 1, hp: 6, speed: 1, swoop: 130, name: 'KING GAGAK' },
  4: { base: 'monkey', hp: 6, speed: 0.6, jump: 80, jumpV: 6, throw: 110, name: 'KING MONYET' },
  5: { base: 'otter', hp: 8, speed: 1, jump: 90, jumpV: 5.5, throw: 120, name: 'KING OTTER EX', ex: 1 },
  6: { base: 'lizard', hp: 8, speed: 0.8, charge: 115, throw: 150, name: 'KING BIAWAK EX', ex: 1 },
  7: { base: 'crow', fly: 1, hp: 8, speed: 1.4, swoop: 100, throw: 110, name: 'KING GAGAK EX', ex: 1 },
  8: { base: 'monkey', hp: 10, speed: 0.9, jump: 70, jumpV: 6, throw: 64, charge: 210, name: 'EMPEROR MONYET', ex: 1 }
};
// name, title, theme, kind, enemy pool
const STAGES = [
  ['1-4', 'MERLION PARK', 'merlionpark', 'boss', 'otter otter turtle mosquito durian'],
  ['2-1', 'SENTOSA', 'sentosa', '', 'turtle turtle otter lizard mosquito'],
  ['2-2', 'ORCHARD ROAD', 'orchard', '', 'otter lizard otter turtle durian'],
  ['2-3', 'LITTLE INDIA', 'littleindia', '', 'otter durian mosquito lizard otter'],
  ['2-4', 'CLARKE QUAY', 'clarkequay', 'boss', 'otter turtle lizard mosquito'],
  ['3-1', 'MAXWELL HAWKER CENTRE', 'hawker', '', 'crow otter crow durian otter'],
  ['3-2', 'TOA PAYOH HDB', 'hdb', '', 'crow otter turtle lizard'],
  ['3-3', 'MRT TUNNEL', 'tunnel', 'under', 'otter turtle lizard otter turtle'],
  ['3-4', 'JEWEL CHANGI', 'jewel', 'boss', 'mosquito otter crow turtle'],
  ['4-1', 'BOTANIC GARDENS', 'botanic', '', 'monkey otter mosquito turtle monkey'],
  ['4-2', 'MACRITCHIE TREETOP WALK', 'macritchie', 'sky', 'monkey monkey mosquito crow'],
  ['4-3', 'BUKIT TIMAH HILL', 'bukittimah', '', 'monkey lizard monkey durian'],
  ['4-4', 'SUNGEI BULOH', 'sungeibuloh', 'boss', 'lizard mosquito lizard otter'],
  ['5-1', 'TIONG BAHRU', 'tiongbahru', '', 'crow otter turtle monkey'],
  ['5-2', 'KATONG', 'katong', '', 'otter lizard turtle durian crow'],
  ['5-3', 'HAW PAR VILLA', 'hawpar', '', 'durian monkey otter durian crow'],
  ['5-4', 'EAST COAST PARK', 'eastcoast', 'boss', 'turtle crow otter lizard'],
  ['6-1', 'PULAU UBIN', 'ubin', '', 'monkey lizard mosquito otter'],
  ['6-2', 'KRANJI FARMS', 'kranji', '', 'mosquito durian lizard otter crow'],
  ['6-3', 'DRAGON PLAYGROUND', 'dragon', '', 'otter turtle monkey crow'],
  ['6-4', 'JURONG ISLAND', 'jurong', 'boss', 'turtle lizard crow turtle'],
  ['7-1', 'HENDERSON WAVES', 'henderson', 'sky', 'monkey crow mosquito'],
  ['7-2', 'RAIL CORRIDOR', 'rail', '', 'monkey lizard otter crow'],
  ['7-3', 'LITTLE GUILIN', 'guilin', 'hops', 'lizard turtle monkey crow'],
  ['7-4', 'MARINA BARRAGE', 'barrage', 'boss', 'crow turtle otter lizard'],
  ['8-1', 'KAMPONG LORONG BUANGKOK', 'buangkok', '', 'lizard monkey otter durian crow'],
  ['8-2', 'CONEY ISLAND', 'coney', '', 'monkey turtle lizard crow'],
  ['8-3', 'PULAU SEMAKAU', 'semakau', 'sky', 'lizard crow mosquito turtle'],
  ['8-4', 'RAFFLES LIGHTHOUSE', 'lighthouse', 'boss', 'crow turtle lizard monkey durian']
];
const FLYERS = ['mosquito', 'crow'];

function generate(idx, spec) {
  const [name, title, theme, kind, poolStr] = spec, world = +name[0], stage = +name[2];
  const seed = 1000 + idx * 7919, R = rng(seed), ri = n => Math.floor(R() * n), pick = a => a[ri(a.length)];
  const d = Math.min(1, (world - 1 + (stage - 1) * 0.25) / 7.5), pool = poolStr.split(' ');
  const L = builder(400), sky = kind === 'sky';
  let cur = 13;   // surface row the player is standing on (sky stages)
  let sincePower = 30, starDone = false, oneUpDone = false;
  const item = () => {
    if (sincePower > 34) { sincePower = 0; return 'power'; }
    if (!oneUpDone && R() < 0.06) { oneUpDone = true; return '1up'; }
    return R() < 0.1 ? 'coins' : 'coin';
  };
  const groundAt = x => L.get(x, 13) === 1 && !L.get(x, 12) && !L.get(x, 11);
  const foe = (x, row) => {
    const type = pick(pool);
    if (FLYERS.includes(type)) L.e(type, x, row - 4 - ri(3));
    else L.e(type, x, row);
  };
  // enemies standing on the ground between a and b
  const foes = (a, b, n) => {
    const spots = []; for (let x = a; x <= b; x++) if (x > 16 && groundAt(x)) spots.push(x);
    for (let i = 0; i < n && spots.length; i++) { const k = ri(spots.length), x = spots[k]; spots.splice(Math.max(0, k - 1), 3); foe(x, 12); }
  };
  const count = () => (R() < 0.6 + d * 0.4 ? 1 : 0) + (R() < 0.15 + d * 0.5 ? 1 : 0);

  const C = {
    flat(x) { const n = 5 + ri(5); L.ground(x, x + n - 1); foes(x + 1, x + n - 1, 1 + (R() < 0.2 + d * 0.7 ? 1 : 0)); return n; },
    blocks(x) {
      const n = 9 + ri(4), bx = x + 2 + ri(2), bw = 3 + ri(3);
      L.ground(x, x + n - 1);
      for (let i = 0; i < bw; i++) if (R() < 0.45) L.q(bx + i, 9, item()); else L.br(bx + i, bx + i, 9, !starDone && R() < 0.08 && (starDone = 'star'));
      if (R() < 0.5) { L.br(bx + 1, bx + bw - 2, 5); if (R() < 0.5) L.q(bx + 1 + ri(Math.max(1, bw - 2)), 5, item()); else L.coins(bx + 1, bx + bw - 2, 4); }
      foes(x + 1, x + n - 1, count()); return n;
    },
    pit(x) {
      const g = 2 + ri(1 + Math.round(d * 2));
      L.ground(x, x + 2); L.ground(x + 3 + g, x + 6 + g);
      if (R() < 0.5) L.coins(x + 3, x + 2 + g, 9);
      foes(x + 3 + g, x + 6 + g, R() < 0.3 + d * 0.5 ? 1 : 0); return g + 7;
    },
    pipes(x) {
      let n = 2; L.ground(x, x + 1);
      const k = 1 + ri(3);
      for (let i = 0; i < k; i++) {
        const h = 2 + ri(3), gap = 3 + ri(3);
        L.ground(x + n, x + n + 1 + gap); L.pipe(x + n, h, R() < 0.2 + d * 0.5); n += 2;
        if (R() < 0.6) foes(x + n, x + n + gap - 1, 1);
        n += gap;
      }
      return n;
    },
    stairs(x) {
      const h = 3 + ri(2 + Math.round(d)), g = R() < 0.3 + d * 0.4 ? 1 + ri(2) : 0;
      L.ground(x, x + h); L.up(x + 1, h);
      L.ground(x + h + 1 + g, x + 2 * h + 3 + g); L.down(x + h + 1 + g, h);
      return 2 * h + 4 + g;
    },
    hops(x) {
      L.ground(x, x + 2); let n = 3, row = 10 + ri(2);
      const k = 2 + ri(2);
      for (let i = 0; i < k; i++) {
        n += 2 + ri(2); const w = 2 + ri(2);
        for (let j = 0; j < w; j++) { if (R() < 0.15) L.q(x + n + j, row, item()); else L.hard(x + n + j, row); }
        if (R() < 0.4) L.coins(x + n, x + n + w - 1, row - 2);
        n += w; row = Math.max(9, Math.min(11, row + ri(3) - 1));
      }
      n += 2 + ri(2); L.ground(x + n, x + n + 3); return n + 4;
    },
    lift(x) {
      const g = 6 + ri(3); L.ground(x, x + 2); L.ground(x + 3 + g, x + 6 + g);
      if (R() < 0.5) L.lift(x + 3, 12 * 16, 'h', { range: (g - 3) * 16, spd: 0.02 + d * 0.01, ph: R() * 6 });
      else L.lift(x + 3 + ((g - 3) >> 1), 9 * 16, 'v', { range: 64, spd: 0.025 + d * 0.01, ph: R() * 6 });
      return g + 7;
    },
    birds(x) {
      const n = 10 + ri(4); L.ground(x, x + n - 1);
      const fl = pool.filter(t => FLYERS.includes(t));
      for (let i = 0; i < 1 + (R() < d ? 1 : 0); i++) L.e(fl.length ? pick(fl) : 'mosquito', x + 4 + i * 5, 7 + ri(2));
      if (R() < 0.5) L.coins(x + 3, x + 7, 9);
      return n;
    },
    // sky stages: planks floating over water, joined by lifts
    island(x) {
      const g = 2 + ri(2), w = 3 + ri(4), row = cur === 13 ? 11 + ri(2) : Math.max(9, Math.min(12, cur + ri(3) - 1));
      cur = row;
      L.plank(x + g, x + g + w - 1, row);
      if (R() < 0.5) L.coins(x + g, x + g + w - 1, row - 2);
      if (w >= 4 && R() < 0.3 + d * 0.5) { const type = pick(pool); L.e(type, x + g + 1 + ri(w - 2), FLYERS.includes(type) ? row - 4 : row - 1); }
      if (R() < 0.25) L.q(x + g + ri(w), row - 4, item());
      return g + w;
    },
    skylift(x) {
      const mode = pick(['h', 'v', 'fall', 'h']), row = cur === 13 ? 11 : Math.max(9, Math.min(12, cur + ri(3) - 1));
      cur = row;
      if (mode === 'h') { L.lift(x + 2, row * 16, 'h', { range: 64, spd: 0.022 + d * 0.01, ph: R() * 6 }); L.plank(x + 10, x + 12, row); return 13; }
      if (mode === 'v') { L.lift(x + 2, (row - 2) * 16, 'v', { range: 48, spd: 0.025, ph: R() * 6 }); L.plank(x + 6, x + 8, row); return 9; }
      L.lift(x + 2, row * 16, 'fall'); L.lift(x + 6, row * 16, 'fall'); L.plank(x + 10, x + 12, row); return 13;
    }
  };
  const land = kind === 'hops' ? ['hops', 'hops', 'flat', 'blocks', 'pit', 'stairs', 'lift'] :
    ['flat', 'blocks', 'blocks', 'pit', 'pipes', 'stairs', 'birds'].concat(d > 0.2 ? ['hops', 'lift'] : [], d > 0.5 ? ['hops', 'pit'] : []);
  const air = ['island', 'island', 'island', 'skylift', 'skylift'];

  // start
  let x = 0; L.ground(0, 13); if (!sky) { L.q(8, 9, 'coin'); } x = 14;
  const len = kind === 'boss' ? 120 + Math.round(d * 30) : 175 + Math.round(d * 35);
  let check = 0, last = '';
  while (x < len) {
    if (!check && x > len * 0.5) {
      if (sky) { L.ground(x + 2, x + 8); x += 9; cur = 13; } else { L.ground(x, x + 6); x += 7; }
      L.q(x - 4, 9, 'power'); sincePower = 0; check = x - 5;
      continue;
    }
    let c = pick(sky ? air : land); if (c === last && R() < 0.7) c = pick(sky ? air : land); last = c;
    const w = C[c](x); x += w; sincePower += w;
  }
  // top up the enemy count so no stage feels empty
  const want = Math.round(10 + d * 10), have = () => L.ents.filter(e => e.type !== 'lift' && e.type !== 'pitcher').length;
  for (let tries = 0; tries < 40 && have() < want; tries++) {
    const a = 20 + ri(Math.max(1, x - 30));
    if (sky || kind === 'hops' || R() < 0.3) { const fl = pool.filter(t => FLYERS.includes(t)); L.e(fl.length ? pick(fl) : 'mosquito', a, 6 + ri(3)); }
    else foes(a, a + 6, 1);
  }
  if (!starDone) L.br(len >> 2, len >> 2, 9, 'star');
  if (!oneUpDone && !sky) { L.hidden(20 + ri(10), 9, '1up'); }
  if (kind === 'under') for (let cx = 6; cx < x + 2; cx++) L.set(cx, 2, 2);

  let arena = 0, cfg = null;
  if (kind === 'boss') {
    L.ground(x, x + 9); check = x + 2; x += 10;
    arena = x; cfg = BOSS[world];
    L.ground(arena, arena + 15);
    if (cfg.base !== 'otter') { L.hard(arena + 4, 9); L.hard(arena + 5, 9); L.hard(arena + 10, 9); L.hard(arena + 11, 9); }
    for (let y = 0; y <= 12; y++) L.set(arena + 15, y, 17);
    L.ents.push({ type: 'boss', x: (arena + 11) * 16, y: 13 * 16, cfg });
    x = arena + 16;
    L.ground(x, x + 30); L.up(x + 3, 4); L.col(x + 7, 4); L.goal(x + 12);
  } else {
    if (sky) { L.ground(x + 2, x + 40); x += 2; } else L.ground(x, x + 40);
    const h = 4 + ri(5);
    L.up(x + 3, h); L.col(x + 3 + h, h); L.goal(x + 3 + h + 8);
  }
  const w = L.goalX + 18, t = new Uint8Array(w * 15), c = {};
  for (let y = 0; y < 15; y++) for (let xx = 0; xx < w; xx++) t[y * w + xx] = L.t[y * 400 + xx];
  for (const k in L.c) { const y = Math.floor(k / 400), xx = k % 400; if (xx < w) c[y * w + xx] = L.c[k]; }
  return { name, title, theme, w, seed, check, t, c, ents: L.ents.filter(e => e.x < w * 16), goalX: L.goalX, houseX: L.houseX, arena, time: kind === 'boss' ? 350 : 300 };
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

MG.levelCount = DEFS.length + STAGES.length;
MG.stageNames = DEFS.map(d => d.name).concat(STAGES.map(s => s[0]));
MG.loadLevel = i => {
  let lv;
  if (i < DEFS.length) {
    const d = DEFS[i], L = builder(d.w);
    d.build(L);
    lv = { name: d.name, title: d.title, theme: d.theme, w: d.w, seed: d.seed, check: d.check,
      t: L.t, c: L.c, ents: L.ents, goalX: L.goalX, houseX: L.houseX, arena: 0, time: 300 };
  } else lv = generate(i, STAGES[i - DEFS.length]);
  lv.music = (MG.TH && MG.TH[lv.theme] && MG.TH[lv.theme].music) || 'bay';
  return lv;
};
})();
