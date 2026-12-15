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
    goal(x) { set(x, 12, 5); for (let y = 3; y <= 11; y++) set(x, y, 15); set(x, 2, 16); L.goalX = x; L.houseX = x + 6; }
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

MG.levelCount = DEFS.length;
MG.loadLevel = i => {
  const d = DEFS[i], L = builder(d.w);
  d.build(L);
  return { name: d.name, title: d.title, theme: d.theme, w: d.w, seed: d.seed, check: d.check,
    t: L.t, c: L.c, ents: L.ents, goalX: L.goalX, houseX: L.houseX, time: 300 };
};
})();
