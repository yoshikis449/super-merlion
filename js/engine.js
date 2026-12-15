// Game logic: physics, the Merlion, enemies, items and blocks.
(() => {
const MG = window.MG, T = 16, A = MG.audio;
const G = MG.G = { mode: 'title', lvIndex: 0, lives: 3, score: 0, coins: 0, top: 0, frame: 0, keys: {}, pressed: {}, ents: [], parts: [], bumps: {}, cam: 0, freeze: 0 };
const SOLID = t => t >= 1 && t <= 9;
const tileAt = G.tileAt = (tx, ty) => { const lv = G.lv; if (tx < 0 || tx >= lv.w) return 5; if (ty < 0 || ty >= 15) return 0; return lv.t[ty * lv.w + tx]; };
const solidAt = (tx, ty) => SOLID(tileAt(tx, ty));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
G.overlap = overlap;

function moveX(e) {
  e.x += e.vx;
  const top = Math.floor(e.y / T), bot = Math.floor((e.y + e.h - 1) / T);
  if (e.vx > 0) { const tx = Math.floor((e.x + e.w - 1) / T); for (let ty = top; ty <= bot; ty++) if (solidAt(tx, ty)) { e.x = tx * T - e.w; return 1; } }
  else if (e.vx < 0) { const tx = Math.floor(e.x / T); for (let ty = top; ty <= bot; ty++) if (solidAt(tx, ty)) { e.x = (tx + 1) * T; return -1; } }
  return 0;
}
function moveY(e) {
  e.y += e.vy; e.onGround = false;
  const l = Math.floor(e.x / T), r = Math.floor((e.x + e.w - 1) / T);
  if (e.vy > 0) { const ty = Math.floor((e.y + e.h - 1) / T); for (let tx = l; tx <= r; tx++) if (solidAt(tx, ty)) { e.y = ty * T - e.h; e.vy = 0; e.onGround = true; return 1; } }
  else if (e.vy < 0) { const ty = Math.floor(e.y / T); for (let tx = l; tx <= r; tx++) if (solidAt(tx, ty)) { e.y = (ty + 1) * T; e.vy = 0; return -1; } }
  return 0;
}

// ---------- score & effects ----------
const COMBO = [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000];
G.addScore = (n, x, y) => { G.score += n; G.parts.push({ k: 'score', x, y, t: 45, txt: String(n) }); };
G.oneUp = (x, y) => { G.lives++; A.sfx('oneUp'); G.parts.push({ k: 'score', x, y, t: 45, txt: '1UP' }); };
G.combo = (n, x, y) => { if (n >= COMBO.length) G.oneUp(x, y); else G.addScore(COMBO[n], x, y); };
G.gainCoin = () => { G.coins++; G.score += 200; A.sfx('coin'); if (G.coins >= 100) { G.coins -= 100; G.oneUp(G.p.x, G.p.y - 8); } };
const poof = (x, y) => G.parts.push({ k: 'poof', x, y, t: 12 });

// ---------- enemies ----------
G.makeEnemy = (type, x, yb) => {
  const e = { type, x: x + 1, y: yb - 14, w: 14, h: 14, vx: -0.5, vy: 0, state: 'walk', t: 0, active: false };
  if (type === 'mosquito') { e.h = 10; e.y0 = yb - 14; e.y = e.y0; e.vx = -0.6; e.ph = 0; }
  if (type === 'pitcher') { e.x = x + 2; e.w = 12; e.h = 22; e.y0 = yb; e.y = yb; e.vx = 0; e.state = 'down'; e.t = 50; }
  return e;
};
function flip(e, dir) {
  e.state = 'flip'; e.vy = -3.5; e.vx = dir * 1; e.dying = true;
  if (e.type === 'pitcher') { e.gone = true; poof(e.x, e.y); }
}
G.kill = (e, dir, pts = 100) => { if (e.dying) return; flip(e, dir); A.sfx('kick'); G.addScore(pts, e.x, e.y - 8); };
const isFoe = e => ['otter', 'durian', 'turtle', 'mosquito', 'pitcher'].includes(e.type);

function walker(e, edgeTurn) {
  e.vy = Math.min(e.vy + 0.3, 4.5);
  const v = e.vx;
  if (moveX(e)) { e.vx = -v; if (e.state === 'shell' && Math.abs(e.x - G.cam - 128) < 140) A.sfx('bump'); }
  const wasGround = e.onGround; moveY(e);
  if (edgeTurn && wasGround && !e.onGround) { /* not used */ }
}

function updEnemy(e) {
  const p = G.p;
  if (e.state === 'flip') { e.vy += 0.3; e.x += e.vx; e.y += e.vy; return; }
  if (e.state === 'flat') { if (++e.t > 30) e.gone = true; return; }
  switch (e.type) {
    case 'otter': case 'durian': walker(e); break;
    case 'turtle':
      if (e.grace) e.grace--;
      if (e.state === 'shell' && e.vx === 0 && ++e.t > 420) { e.state = 'walk'; e.vx = p.x < e.x ? -0.5 : 0.5; e.t = 0; }
      walker(e); break;
    case 'mosquito':
      e.ph += 0.05; e.x += e.vx; e.y = e.y0 + Math.sin(e.ph) * 18;
      break;
    case 'pitcher': {
      const near = Math.abs(p.x + p.w / 2 - (e.x + 6)) < 28;
      e.t--;
      if (e.state === 'down' && e.t <= 0 && !near) e.state = 'rise';
      else if (e.state === 'rise') { e.y -= 0.6; if (e.y <= e.y0 - 24) { e.y = e.y0 - 24; e.state = 'up'; e.t = 80; } }
      else if (e.state === 'up' && e.t <= 0) e.state = 'sink';
      else if (e.state === 'sink') { e.y += 0.6; if (e.y >= e.y0) { e.y = e.y0; e.state = 'down'; e.t = 90; } }
      break;
    }
  }
}

function touchPlayer(e) {
  const p = G.p;
  if (e.dying || p.dead || !overlap(p, e)) return;
  if (e.type === 'pitcher' && e.y > e.y0 - 6) return;
  if (p.star) { G.kill(e, p.x < e.x ? 1 : -1, 200); return; }
  const fromAbove = p.vy > 0 && (p.y + p.h - p.vy) <= e.y + 6;
  if (e.type === 'turtle' && e.state === 'shell') {
    if (e.vx === 0) {
      e.vx = (p.x + p.w / 2 < e.x + e.w / 2) ? 3.5 : -3.5; e.grace = 14; e.t = 0; A.sfx('kick'); G.addScore(400, e.x, e.y - 8);
      if (fromAbove) p.vy = -3.5;
    } else if (fromAbove) { e.vx = 0; e.t = 0; p.vy = -3.5; A.sfx('stomp'); G.addScore(100, e.x, e.y - 8); } // no combo on shells
    else if (!e.grace) G.hurt();
    return;
  }
  const stompable = e.type === 'otter' || e.type === 'turtle' || e.type === 'mosquito';
  if (stompable && fromAbove) {
    A.sfx('stomp'); G.combo(p.combo++, e.x, e.y - 8);
    p.vy = G.keys.jump ? -5.2 : -3.6; p.y = e.y - p.h;
    if (e.type === 'otter') { e.state = 'flat'; e.t = 0; e.vx = 0; e.dying = true; } // flattened: no more contact
    else if (e.type === 'turtle') { e.state = 'shell'; e.vx = 0; e.t = 0; }
    else flip(e, 0);
    return;
  }
  G.hurt();
}

function foeVsFoe(list) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.dying || b.dying || !overlap(a, b)) continue;
    const sa = a.state === 'shell' && a.vx, sb = b.state === 'shell' && b.vx;
    if (sa || sb) {
      const s = sa ? a : b, o = sa ? b : a;
      if (o.type === 'pitcher' && o.y > o.y0 - 6) continue;
      s.chain = (s.chain || 0); G.kill(o, Math.sign(s.vx), COMBO[Math.min(s.chain++, 9)]);
      if (sa && sb) G.kill(s, -Math.sign(s.vx));
      continue;
    }
    if (a.type === 'mosquito' || b.type === 'mosquito' || a.type === 'pitcher' || b.type === 'pitcher') continue;
    if (a.x < b.x) { a.vx = -Math.abs(a.vx); b.vx = Math.abs(b.vx); } else { a.vx = Math.abs(a.vx); b.vx = -Math.abs(b.vx); }
  }
}

// ---------- items & projectiles ----------
G.spawnItem = (kind, tx, ty) => {
  G.ents.push({ type: kind, item: true, x: tx * T + 1, y: ty * T + 2, w: 14, h: 14, vx: 0, vy: 0, emerge: 16, active: true });
  A.sfx('sprout');
};
function updItem(e) {
  if (e.emerge > 0) { e.y -= 1; if (--e.emerge === 0 && e.type !== 'crab') e.vx = e.type === 'kacang' ? 1.2 : 1; return; }
  if (overlap(G.p, e) && !G.p.dead) { collect(e); return; }
  if (e.type === 'crab') return;
  walker(e);
  if (e.type === 'kacang' && e.onGround) e.vy = -4.5;
}
function collect(e) {
  const p = G.p; e.gone = true;
  if (e.type === 'kopi') { G.oneUp(e.x, e.y - 8); return; }
  G.addScore(1000, e.x, e.y - 8);
  if (e.type === 'kacang') { p.star = 640; A.music('star'); return; }
  if (!p.big) { p.big = true; p.h = 28; p.y -= 14; G.freeze = 42; G.freezeKind = 'grow'; A.sfx('power'); return; }
  if (e.type === 'crab' && !p.fire) { p.fire = true; G.freeze = 30; G.freezeKind = 'fire'; }
  A.sfx('power');
}
function updWater(e) {
  e.vy = Math.min(e.vy + 0.35, 4);
  const v = e.vx;
  if (moveX(e)) { e.gone = true; poof(e.x, e.y); A.sfx('bump'); return; }
  e.vx = v;
  if (moveY(e) === 1) e.vy = -2.8;
  if (e.x < G.cam - 8 || e.x > G.cam + 264 || e.y > 240) { e.gone = true; return; }
  for (const o of G.ents) {
    if (!o.active || o.dying || !isFoe(o) || !overlap(e, o)) continue;
    if (o.type === 'pitcher' && o.y > o.y0 - 6) continue;
    G.kill(o, Math.sign(e.vx), 200); e.gone = true; poof(e.x, e.y); return;
  }
}

G.updateEnts = () => {
  const live = [];
  for (const e of G.ents) {
    if (!e.active) { if (e.x < G.cam + 256 + 24) e.active = true; else continue; }
    if (e.type === 'water') updWater(e);
    else if (e.item) updItem(e);
    else { updEnemy(e); touchPlayer(e); live.push(e); }
  }
  foeVsFoe(live.filter(e => e.type !== 'mosquito' || true));
  G.ents = G.ents.filter(e => !e.gone && !(e.active && (e.y > 256 || e.x < G.cam - 80 || (e.state === 'shell' && e.x > G.cam + 400))));
};

// ---------- blocks ----------
function bumpTop(tx, ty) {
  const box = { x: tx * T, y: ty * T - 4, w: T, h: 4 };
  for (const e of G.ents) {
    if (!e.active || e.dying || !overlap(box, e)) continue;
    if (isFoe(e) && e.type !== 'pitcher') G.kill(e, e.x + 7 < tx * T + 8 ? -1 : 1, 100);
    else if (e.item && !e.emerge) { e.vy = -3.5; e.vx = (e.x + 7 < tx * T + 8 ? -1 : 1) * Math.abs(e.vx || 1); }
  }
  if (tileAt(tx, ty - 1) === 12) { G.lv.t[(ty - 1) * G.lv.w + tx] = 0; G.gainCoin(); G.parts.push({ k: 'coin', x: tx * T, y: (ty - 1) * T, vy: -4, t: 0 }); }
}
G.hitBlock = (tx, ty) => {
  const lv = G.lv, i = ty * lv.w + tx, t = lv.t[i], c = lv.c[i], p = G.p;
  if (G.bumps[i]) return;
  if (t === 3 || t === 10 || (t === 2 && c)) {
    if (c === 'coins') {
      lv.mc = lv.mc || {}; if (lv.mc[i] === undefined) lv.mc[i] = G.frame + 260;
      G.gainCoin(); G.parts.push({ k: 'coin', x: tx * T, y: (ty - 1) * T, vy: -4, t: 0 });
      if (G.frame > lv.mc[i]) { lv.t[i] = 4; delete lv.c[i]; }
    } else {
      const what = c || 'coin';
      lv.t[i] = 4; delete lv.c[i];
      if (what === 'coin') { G.gainCoin(); G.parts.push({ k: 'coin', x: tx * T, y: (ty - 1) * T, vy: -4, t: 0 }); }
      else G.spawnItem(what === 'power' ? (p.big ? 'crab' : 'toast') : what === '1up' ? 'kopi' : 'kacang', tx, ty);
    }
    G.bumps[i] = 1; bumpTop(tx, ty);
  } else if (t === 2) {
    if (p.big) {
      lv.t[i] = 0; A.sfx('break'); G.score += 50; bumpTop(tx, ty);
      for (const [dx, dy, vx, vy] of [[0, 0, -1.2, -5], [8, 0, 1.2, -5], [0, 8, -1.2, -3.5], [8, 8, 1.2, -3.5]]) G.parts.push({ k: 'frag', x: tx * T + dx, y: ty * T + dy, vx, vy, t: 0 });
    } else { G.bumps[i] = 1; A.sfx('bump'); bumpTop(tx, ty); }
  } else A.sfx('bump');
};

// ---------- the Merlion ----------
G.newPlayer = (x, y, keep) => {
  const big = !!(keep && keep.big), fire = !!(keep && keep.fire);
  G.p = { x, y: big ? y - 14 : y, w: 12, h: big ? 28 : 14, vx: 0, vy: 0, dir: 1, big, fire, onGround: false, inv: 0, star: 0, combo: 0, anim: 0, shoot: 0, buf: 0, air: 0, dead: false };
};
function movePlayerY(p) {
  const prevTop = p.y;
  p.y += p.vy; p.onGround = false;
  const l = Math.floor(p.x / T), r = Math.floor((p.x + p.w - 1) / T);
  if (p.vy > 0) {
    const ty = Math.floor((p.y + p.h - 1) / T);
    for (let tx = l; tx <= r; tx++) if (solidAt(tx, ty)) { p.y = ty * T - p.h; p.vy = 0; p.onGround = true; p.combo = 0; return; }
  } else if (p.vy < 0) {
    const ty = Math.floor(p.y / T), hits = [];
    for (let tx = l; tx <= r; tx++) { const t = tileAt(tx, ty); if (SOLID(t) || (t === 10 && prevTop >= (ty + 1) * T - 1)) hits.push(tx); }
    if (!hits.length) return;
    if (hits.length === 1 && l !== r) {
      const tx = hits[0], ov = tx === l ? (l + 1) * T - p.x : p.x + p.w - r * T;
      if (ov <= 5 && !solidAt(tx === l ? r : l, ty)) { p.x += tx === l ? ov : -ov; return; }
    }
    p.y = (ty + 1) * T; p.vy = 1;
    const cx = Math.floor((p.x + p.w / 2) / T);
    G.hitBlock(hits.includes(cx) ? cx : hits[0], ty);
  }
}
G.updatePlayer = () => {
  const p = G.p, k = G.keys, pr = G.pressed;
  const run = k.run, max = run ? 2.6 : 1.6, acc = run ? 0.09 : 0.06;
  const mx = (k.right ? 1 : 0) - (k.left ? 1 : 0), prev = Math.abs(p.vx);
  if (mx) {
    if (p.onGround && p.vx * mx < 0) { p.vx += mx * 0.2; p.skid = true; } else { p.vx += mx * (p.onGround ? acc : 0.075); p.skid = false; }
    p.dir = mx;
  } else { p.skid = false; if (p.onGround) p.vx = Math.abs(p.vx) <= 0.07 ? 0 : p.vx - Math.sign(p.vx) * 0.07; }
  if (Math.abs(p.vx) > max) p.vx = Math.sign(p.vx) * (prev > max ? Math.max(max, prev - 0.04) : max);

  if (pr.jump) p.buf = 6; else if (p.buf) p.buf--;
  p.air = p.onGround ? 0 : p.air + 1;
  if (p.buf && p.air < 6 && p.vy >= 0) {
    p.vy = -(4.2 + Math.abs(p.vx) * 0.36); p.buf = 0; p.air = 99; p.onGround = false; A.sfx(p.big ? 'jumpBig' : 'jump');
  }
  p.vy = Math.min(p.vy + ((k.jump && p.vy < 0) ? 0.16 : 0.45), 4.5);

  if (pr.run && p.fire && G.ents.filter(e => e.type === 'water').length < 2) {
    G.ents.push({ type: 'water', x: p.dir > 0 ? p.x + p.w : p.x - 8, y: p.y + 6, w: 8, h: 8, vx: 4 * p.dir, vy: 1.5, active: true });
    p.shoot = 10; A.sfx('spit');
  }
  if (p.shoot) p.shoot--;

  moveX(p);
  if (p.x < G.cam) { p.x = G.cam; if (p.vx < 0) p.vx = 0; }
  movePlayerY(p);

  // collect coin tiles
  const lv = G.lv;
  for (let ty = Math.floor(p.y / T); ty <= Math.floor((p.y + p.h - 1) / T); ty++)
    for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w - 1) / T); tx++)
      if (tileAt(tx, ty) === 12) { lv.t[ty * lv.w + tx] = 0; G.gainCoin(); }

  if (p.inv) p.inv--;
  if (p.star) { p.star--; if (p.star === 0) A.music(lv.theme, G.time <= 100); }
  p.anim += Math.max(Math.abs(p.vx), 0.6) * 0.12;
  if (p.x / T >= lv.check) G.cp = true;
  if (p.y > 250) G.die();
  if (p.x + p.w >= lv.goalX * T + 7 && G.mode === 'play') G.startFlag();
};
G.hurt = () => {
  const p = G.p; if (p.inv || p.star || p.dead) return;
  if (p.big) { p.big = false; p.fire = false; p.h = 14; p.y += 14; p.inv = 120; G.freeze = 30; G.freezeKind = 'shrink'; A.sfx('shrink'); }
  else G.die();
};
G.die = () => {
  const p = G.p; if (p.dead) return;
  p.dead = true; p.big = false; p.fire = false; p.h = 14; p.star = 0; p.vx = 0; p.vy = 0;
  G.mode = 'dying'; G.modeT = 0; A.jingle('death');
};
G.startFlag = () => {
  const p = G.p, lv = G.lv, base = 12 * T;
  G.mode = 'flag'; G.modeT = 0; p.vx = 0; p.vy = 0; p.star = 0;
  p.x = lv.goalX * T - 6;
  const h = base - (p.y + p.h);
  G.addScore(h >= 128 ? 5000 : h >= 96 ? 2000 : h >= 64 ? 800 : h >= 32 ? 400 : 100, lv.goalX * T + 10, p.y);
  G.flagY = 3 * T + 2; A.stopMusic(); A.sfx('flag');
};
G.moveX = moveX; G.moveY = moveY; G.movePlayerY = movePlayerY;
})();
