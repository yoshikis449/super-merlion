// Screens, rendering, input and the main loop.
{
const MG = window.MG, G = MG.G, A = MG.audio, T = 16;
const cv = document.getElementById('screen'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const tip = document.getElementById('tip'), muteBtn = document.getElementById('mute');
try { G.top = +localStorage.getItem('merlion-top') || 0; G.saveW = +localStorage.getItem('merlion-world') || 1; } catch (e) { G.top = 0; G.saveW = 1; }
G.menu = 0;

// ---------- input ----------
const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'down', KeyS: 'down',
  KeyZ: 'jump', Space: 'jump', KeyK: 'jump', KeyX: 'run', ShiftLeft: 'run', ShiftRight: 'run', KeyJ: 'run', Enter: 'start', KeyP: 'start', KeyM: 'mute' };
const kb = {}, kbHit = {}, padPrev = {};
const UP = { ArrowUp: 1, KeyW: 1 };
addEventListener('keydown', e => {
  const k = MAP[e.code]; if (!k) return;
  e.preventDefault(); A.unlock(); tip.classList.add('off');
  if (!kb[k]) kbHit[k] = true; kb[k] = true;
  if (UP[e.code]) { if (!kb.up) kbHit.up = true; kb.up = true; }
});
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) { kb[k] = false; if (UP[e.code]) kb.up = false; e.preventDefault(); } });
addEventListener('blur', () => { for (const k in kb) kb[k] = false; });
// leaving the tab pauses the game (START resumes it)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && G.mode === 'play' && !G.paused) { G.paused = true; A.stopMusic(); }
});
cv.addEventListener('pointerdown', () => { cv.focus(); A.unlock(); });
MG.setKey = (k, down) => { if (down && !kb[k]) kbHit[k] = true; kb[k] = down; if (down) tip.classList.add('off'); };
function readInput() {
  const pad = {}, gp = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  if (gp) {
    const b = i => gp.buttons[i] && gp.buttons[i].pressed;
    pad.left = gp.axes[0] < -0.4 || b(14); pad.right = gp.axes[0] > 0.4 || b(15);
    pad.jump = b(0); pad.run = b(2) || b(1); pad.start = b(9);
    pad.down = gp.axes[1] > 0.5 || b(13); pad.up = gp.axes[1] < -0.5 || b(12);
  }
  for (const k of ['left', 'right', 'jump', 'run', 'down', 'up', 'start', 'mute']) {
    G.keys[k] = !!(kb[k] || pad[k]);
    G.pressed[k] = !!(kbHit[k] || (pad[k] && !padPrev[k]));
    padPrev[k] = pad[k]; kbHit[k] = false;
  }
}

// ---------- flow ----------
function setupLevel() {
  const lv = G.lv = MG.loadLevel(G.lvIndex);
  G.bg = MG.buildBG(lv); G.tiles = MG.tileSet(G.bg.td);
  G.ents = lv.ents.map(d => G.makeEnemy(d.type, d.x, d.y, d));
  G.parts = []; G.bumps = {}; G.time = lv.time; G.tick = 0; G.freeze = 0; G.paused = false;
  G.bossOn = false; G.bossWon = false; G.bossDown = 0; G.camLock = null;
  const sx = G.cp ? lv.check * T : 40;
  G.cam = G.cp ? Math.max(0, sx - 48) : 0;
  G.newPlayer(sx, 13 * T - 14, G.keep);
}
function startGame(at = 0) { G.lives = 3; G.score = 0; G.coins = 0; G.lvIndex = at; G.cp = false; G.keep = null; toIntro(); }
function toIntro() { setupLevel(); G.mode = 'intro'; G.modeT = 0; A.stopMusic(); }
function toTitle() { G.lvIndex = 0; G.cp = false; G.keep = null; setupLevel(); G.mode = 'title'; G.modeT = 0; G.menu = 0; A.stopMusic(); }
function saveTop() { if (G.score > G.top) { G.top = G.score; try { localStorage.setItem('merlion-top', G.top); } catch (e) {} } }
function saveWorld() {
  const w = Math.min(8, Math.floor(G.lvIndex / 4) + 1);
  if (w > G.saveW) { G.saveW = w; try { localStorage.setItem('merlion-world', w); } catch (e) {} }
}
function nextLevel() {
  G.keep = { big: G.p.big, fire: G.p.fire }; G.cp = false; G.lvIndex++;
  if (G.lvIndex < MG.levelCount) saveWorld();
  if (G.lvIndex >= MG.levelCount) { saveTop(); G.mode = 'ending'; G.modeT = 0; G.fw = []; A.jingle('ending'); }
  else toIntro();
}
const follow = () => G.follow();
// two-line menu: up/down (or left/right) to move, A or START to choose
function menu(n) {
  const pr = G.pressed;
  if (n > 1 && (pr.up || pr.down || pr.left || pr.right)) { G.menu = (G.menu + 1) % n; A.sfx('tick'); }
  return pr.start || (pr.jump && !pr.up);
}

function step() {
  G.frame++; readInput();
  const pr = G.pressed, p = G.p, lv = G.lv;
  if (pr.mute) muteBtn.textContent = 'サウンド: ' + (A.toggleMute() ? 'OFF' : 'ON');
  G.modeT++;
  switch (G.mode) {
    case 'title': if (menu(G.saveW > 1 ? 2 : 1)) startGame(G.menu ? (G.saveW - 1) * 4 : 0); break;
    case 'intro': if (G.modeT > 150) { G.mode = 'play'; A.music(G.stageMusic()); } break;
    case 'play':
      if (pr.start) { G.paused = !G.paused; A.sfx('pause'); if (G.paused) A.stopMusic(); else A.music(p.star ? 'star' : G.stageMusic(), G.time <= 100); }
      if (G.paused) break;
      if (G.freeze > 0) { G.freeze--; break; }
      G.updatePlayer();
      if (G.mode !== 'play') break;
      G.updateEnts(); G.updateArena(); follow();
      if (++G.tick % 24 === 0 && G.time > 0) {
        G.time--;
        if (G.time === 100 && !p.star) { A.sfx('pause'); A.music(G.stageMusic(), true); }
        if (G.time === 0) G.die();
      }
      break;
    case 'dying':
      if (G.modeT === 30) p.vy = -5;
      if (G.modeT > 30) { p.vy += 0.25; p.y += p.vy; }
      if (G.modeT > 210) {
        G.lives--; G.keep = null;
        if (G.lives <= 0) { saveTop(); G.mode = 'gameover'; G.modeT = 0; G.menu = 0; A.jingle('over'); } else toIntro();
      }
      break;
    case 'flag':
      if (G.flagY < 11 * T) G.flagY += 2;
      if (p.y + p.h < 12 * T) p.y = Math.min(p.y + 2, 12 * T - p.h);
      else if (G.flagY >= 11 * T && G.modeT > 40) { G.mode = 'walkout'; G.modeT = 0; p.x = lv.goalX * T + 10; p.dir = 1; A.jingle('clear'); }
      break;
    case 'walkout':
      p.vx = 1.2; p.vy = Math.min(p.vy + 0.45, 4.5); G.moveX(p); G.movePlayerY(p); p.anim += 0.15; follow();
      if (p.x + p.w / 2 >= lv.doorX) { p.hidden = true; G.mode = 'tally'; G.modeT = 0; }
      break;
    case 'tally':
      if (G.time > 0) { const d = Math.min(G.time, 2); G.time -= d; G.score += 50 * d; if (G.frame % 3 === 0) A.sfx('tick'); G.modeT = 0; }
      else if (G.modeT > 100) nextLevel();
      break;
    case 'gameover': if (G.modeT > 60 && menu(2)) { if (G.menu === 0) startGame(Math.floor(G.lvIndex / 4) * 4); else toTitle(); } break;
    case 'ending':
      if (G.modeT % 40 === 1) { G.fw.push({ x: 40 + Math.random() * 176, y: 40 + Math.random() * 70, t: 0, c: ['#f878f8', '#f8b800', '#3cbcfc', '#58d854', '#fcfcfc'][G.modeT / 40 % 5 | 0] }); A.sfx('fireworks'); }
      G.fw = G.fw.filter(f => ++f.t < 50);
      if (G.modeT > 120 && (pr.start || pr.jump)) toTitle();
      break;
  }
  for (const k in G.bumps) if (++G.bumps[k] > 10) delete G.bumps[k];
  if (G.mode !== 'play' || !G.paused) updParts();
}
function updParts() {
  for (const q of G.parts) {
    q.t++;
    if (q.k === 'score') { q.y -= 0.7; if (q.t > 45) q.gone = true; }
    else if (q.k === 'coin') { q.vy += 0.3; q.y += q.vy; if (q.vy > 3) { q.gone = true; G.parts.push({ k: 'score', x: q.x, y: q.y, t: 0, txt: '200' }); } }
    else if (q.k === 'frag') { q.vy += 0.3; q.x += q.vx; q.y += q.vy; if (q.y > 250) q.gone = true; }
    else if (q.k === 'poof' && q.t > 12) q.gone = true;
  }
  G.parts = G.parts.filter(q => !q.gone);
}

// ---------- rendering ----------
const BUMP = [0, 2, 4, 5, 6, 6, 5, 4, 2, 1, 0];
const pad = (n, l) => String(Math.max(0, n | 0)).padStart(l, '0');
function drawTiles(cam) {
  const lv = G.lv, ts = G.tiles, x0 = Math.floor(cam / T);
  const qf = [0, 0, 0, 1, 2, 1][Math.floor(G.frame / 8) % 6];
  for (let tx = x0; tx <= x0 + 16 && tx < lv.w; tx++) for (let ty = 0; ty < 15; ty++) {
    const i = ty * lv.w + tx, t = lv.t[i]; if (!t || t === 10) continue;
    const x = tx * T - cam, y = ty * T - (G.bumps[i] ? BUMP[G.bumps[i]] : 0);
    switch (t) {
      case 1: ctx.drawImage(ts.ground, x, y); break;
      case 2: ctx.drawImage(ts.brick, x, y); break;
      case 3: ctx.drawImage(ts.q[qf], x, y); break;
      case 4: ctx.drawImage(ts.used, x, y); break;
      case 5: ctx.drawImage(ts.hard, x, y); break;
      case 6: case 7: ctx.drawImage(ts.pipeTop, (t - 6) * 16, 0, 16, 16, x, y, 16, 16); break;
      case 8: case 9: ctx.drawImage(ts.pipeBody, (t - 8) * 16, 0, 16, 16, x, y, 16, 16); break;
      case 12: ctx.drawImage(ts.coin[qf], x, y); break;
      case 15: ctx.drawImage(ts.pole, x, y); break;
      case 16: ctx.drawImage(ts.poleTop, x, y); break;
      case 11: ctx.drawImage(ts.plank, x, y); break;
      case 17: ctx.drawImage(ts.gate, x, y); break;
    }
  }
}
function drawWater(cam) {
  const lv = G.lv, x0 = Math.floor(cam / T), col = G.bg.td.water;
  for (let tx = x0; tx <= x0 + 16 && tx < lv.w; tx++) {
    if (lv.t[14 * lv.w + tx]) continue;
    const x = tx * T - cam; ctx.fillStyle = col[0]; ctx.fillRect(x, 216, 16, 24);
    ctx.fillStyle = col[1]; for (let i = 0; i < 16; i += 4) ctx.fillRect(x + i, 215 + ((i + tx * 16 + (G.frame >> 3)) % 8 < 4 ? 0 : 1), 3, 1);
  }
}
function entImg(e) {
  const f = Math.floor(G.frame / 10) % 2, fl = e.vx > 0, v = e.state === 'flip';
  switch (e.type) {
    case 'otter': return [MG.img(e.state === 'flat' ? 'otterFlat' : f ? 'otter2' : 'otter1', fl, null, v), -1];
    case 'durian': return [MG.img(Math.floor(G.frame / 6) % 2 ? 'durian2' : 'durian1', 0, null, v), -1];
    case 'turtle': return e.state === 'shell' || (v && e.wasShell) ? [MG.img('shell', 0, null, v), -1 + (e.vx === 0 && e.t > 340 && G.frame % 4 < 2 ? 1 : 0)] : [MG.img(f ? 'turtle2' : 'turtle1', fl, null, v), -1];
    case 'mosquito': return [MG.img(Math.floor(G.frame / 3) % 2 ? 'mos2' : 'mos1', fl, null, v), -1];
    case 'pitcher': return [MG.img(Math.floor(G.frame / 16) % 2 ? 'pitcher2' : 'pitcher1'), -2];
    case 'water': return [MG.img(Math.floor(G.frame / 4) % 2 ? 'water2' : 'water1'), 0];
    case 'lizard': return [MG.img(Math.floor(G.frame / 5) % 2 ? 'lizard2' : 'lizard1', fl, null, v), -1];
    case 'monkey': return [MG.img(f ? 'monkey2' : 'monkey1', fl, null, v), -1];
    case 'crow': return [MG.img(Math.floor(G.frame / 7) % 2 ? 'crow2' : 'crow1', fl, null, v), -1];
    case 'seed': return [MG.img('seed', 0, null, G.frame % 16 < 8), 0];
    default: return [MG.img(e.type === 'coin' ? 'coin1' : e.type), -1];
  }
}
const CROWN = { otter: [4, -1], lizard: [0, 9], monkey: [6, -3], crow: [2, 7] };
function drawBoss(e, cam) {
  if (e.state === 'wait' || (e.inv && e.state !== 'dead' && G.frame % 4 < 2)) return;
  const b = e.base, fl = e.face > 0, v = e.state === 'dead', f = Math.floor(G.frame / (e.state === 'dash' ? 4 : 9)) % 2;
  const img = MG.img(b + (f ? '2' : '1'), fl, e.cfg.ex ? 'kingEx' : null, v);
  const x = Math.round(e.x - cam - 2), y = Math.round(e.cfg.fly ? e.y - 4 : e.y + e.h - 32);
  if (e.state === 'wind' && G.frame % 6 < 3) return;
  ctx.drawImage(img, x, y, 32, 32);
  if (!v) { const [cx, cy] = CROWN[b]; ctx.drawImage(MG.img('crown'), x + (fl ? 16 - cx : cx), y + cy); }
}
function drawLift(e, cam) {
  for (let i = 0; i < e.w; i += 16) ctx.drawImage(G.tiles.plank, 0, 0, 16, 8, Math.round(e.x - cam + i), Math.round(e.y), 16, 8);
}
function drawEnt(e, cam) {
  if (e.type === 'boss') return drawBoss(e, cam);
  if (e.type === 'lift') return drawLift(e, cam);
  const [img, ox] = entImg(e);
  const y = e.type === 'pitcher' ? e.y : (e.type === 'mosquito' || e.type === 'crow') ? e.y - 3 : e.y + e.h - img.height + (e.item ? 2 : 0);
  ctx.drawImage(img, Math.round(e.x - cam + ox), Math.round(y));
}
function drawPlayer(cam) {
  const p = G.p; if (p.hidden) return;
  if (p.inv && !G.freeze && Math.floor(G.frame / 2) % 2) return;
  let big = p.big;
  if (G.freeze && G.freezeKind === 'grow') big = Math.floor(G.freeze / 4) % 2 === 0;
  if (G.freeze && G.freezeKind === 'shrink') big = Math.floor(G.freeze / 4) % 2 === 1;
  let fr = 'stand';
  if (G.mode === 'flag') fr = 'jump';
  else if (p.duck && big) fr = 'duck';
  else if (p.dead || !p.onGround) fr = 'jump';
  else if (Math.abs(p.vx) > 0.1) fr = ['walk1', 'walk2', 'stand'][Math.floor(p.anim) % 3];
  let sw = p.fire ? 'fire' : null;
  if (G.freeze && G.freezeKind === 'fire') sw = Math.floor(G.freeze / 3) % 2 ? 'fire' : null;
  if (p.star) sw = 'star' + (Math.floor(G.frame / (p.star < 120 ? 8 : 3)) % 4);
  const img = MG.img((big ? 'heroB_' : 'heroS_') + fr, p.dir < 0, sw, p.dead);
  ctx.drawImage(img, Math.round(p.x - cam) - 2, Math.round(p.y + p.h - img.height));
}
function drawHUD() {
  const t = G.mode === 'title' || G.mode === 'gameover' || G.mode === 'ending';
  MG.text(ctx, 'MERLION', 16, 10); MG.text(ctx, pad(G.score, 6), 16, 19);
  MG.text(ctx, '$', 92, 19); MG.text(ctx, '×' + pad(G.coins, 2), 100, 19);
  MG.text(ctx, 'WORLD', 144, 10); MG.text(ctx, t ? '1-1' : G.lv.name, 152, 19);
  MG.text(ctx, 'TIME', 208, 10); if (!t && G.mode !== 'intro') MG.text(ctx, pad(G.time, 3), 216, 19);
  const b = G.bossOn && G.boss();
  if (b && b.state !== 'wait') {
    MG.textC(ctx, b.cfg.name, 129, 31, '#000'); MG.textC(ctx, b.cfg.name, 128, 30, '#f8b800');
    const n = b.cfg.hp, x0 = 128 - n * 4;
    for (let i = 0; i < n; i++) { MG.R(ctx, x0 + i * 8, 40, 7, 5, '#000'); MG.R(ctx, x0 + i * 8 + 1, 41, 5, 3, i < b.hp ? '#d82800' : '#404048'); }
  }
}
function cursor(x, y) { ctx.fillStyle = '#fcfcfc'; for (let i = 0; i < 4; i++) ctx.fillRect(x + i, y + i, 1, 7 - i * 2); }
function drawScene() {
  const lv = G.lv, bg = G.bg, cam = Math.round(G.cam);
  ctx.fillStyle = bg.sky; ctx.fillRect(0, 0, 256, 240);
  const td = bg.td;
  if (td.moon) { MG.disc(ctx, 214, 50, 11, '#fce4a0'); MG.disc(ctx, 219, 46, 9, bg.sky); }
  if (td.sun) MG.disc(ctx, td.sun[0], td.sun[1], td.sun[2], td.sun[3]);
  ctx.drawImage(bg.far, Math.round(cam * 0.5), 0, 256, 240, 0, 0, 256, 240);
  ctx.drawImage(bg.near, cam, 0, 256, 240, 0, 0, 256, 240);
  drawWater(cam);
  if (G.mode !== 'title') {
    const fy = G.mode === 'flag' || G.mode === 'walkout' || G.mode === 'tally' ? G.flagY : 3 * T + 2;
    ctx.drawImage(MG.img('flag'), lv.goalX * T + 8 - cam, Math.round(fy));
    for (const e of G.ents) if (e.active && (e.type === 'pitcher' || e.emerge > 0 || e.type === 'lift')) drawEnt(e, cam);
  }
  drawTiles(cam);
  if (G.mode !== 'title') {
    for (const e of G.ents) if (e.active && e.type !== 'pitcher' && e.type !== 'lift' && !(e.emerge > 0)) drawEnt(e, cam);
    drawPlayer(cam);
  } else drawPlayer(cam);
  for (const q of G.parts) {
    const x = Math.round(q.x - cam), y = Math.round(q.y);
    if (q.k === 'score') MG.text(ctx, q.txt, x, y);
    else if (q.k === 'coin') ctx.drawImage(MG.img(['coin1', 'coin2', 'coin3', 'coin2'][Math.floor(q.t / 3) % 4]), x, y);
    else if (q.k === 'frag') ctx.drawImage(G.tiles.brick, 4, 4, 8, 8, x, y, 8, 8);
    else if (q.k === 'poof') { const r = 2 + q.t / 3; ctx.fillStyle = '#fcfcfc'; for (let a = 0; a < 6; a++) ctx.fillRect(x + 4 + Math.cos(a) * r, y + 4 + Math.sin(a) * r, 2, 2); }
  }
}
function panel(x, y, w, h) { MG.R(ctx, x, y, w, h, '#fcfcfc'); MG.R(ctx, x + 2, y + 2, w - 4, h - 4, '#c81c28'); MG.R(ctx, x + 4, y + 4, w - 8, h - 8, '#e8303c'); }
function render() {
  const m = G.mode;
  if (m === 'intro' || m === 'gameover') {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 256, 240); drawHUD();
    if (m === 'intro') {
      MG.textC(ctx, 'WORLD ' + G.lv.name, 128, 80); MG.textC(ctx, G.lv.title, 128, 98, '#f8b800');
      ctx.drawImage(MG.img('heroS_stand'), 98, 122); MG.text(ctx, '×  ' + G.lives, 124, 126);
    } else {
      MG.textC(ctx, 'GAME OVER', 128, 92);
      if (G.modeT > 60) {
        MG.text(ctx, 'CONTINUE  ' + (Math.floor(G.lvIndex / 4) + 1) + '-1', 80, 128); MG.text(ctx, 'END', 80, 144);
        cursor(68, G.menu ? 144 : 128);
      }
    }
    return;
  }
  if (m === 'ending') {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 256, 240);
    for (const f of G.fw) for (let a = 0; a < 12; a++) { const r = f.t * 0.9; MG.R(ctx, f.x + Math.cos(a / 12 * 6.28) * r, f.y + Math.sin(a / 12 * 6.28) * r + f.t * f.t * 0.01, 2, 2, f.c); }
    drawHUD();
    ctx.drawImage(MG.img('heroB_stand', 0, 'star' + (Math.floor(G.frame / 6) % 4)), 120, 120);
    MG.textC(ctx, 'THANK YOU MERLION!', 128, 160, '#f8b800');
    MG.textC(ctx, 'SINGAPORE IS SAFE AGAIN.', 128, 176);
    if (G.modeT > 120 && G.frame % 60 < 40) MG.textC(ctx, G.touch ? 'PRESS A' : 'PRESS ENTER', 128, 204);
    return;
  }
  drawScene(); drawHUD();
  if (m === 'title') {
    panel(20, 38, 216, 92);
    MG.textC(ctx, 'SUPER', 128, 48, '#fcfcfc', 2);
    MG.textC(ctx, 'MERLION', 130, 72, '#881400', 3); MG.textC(ctx, 'MERLION', 128, 70, '#f8b800', 3);
    MG.textC(ctx, 'SINGAPORE ADVENTURE', 128, 104, '#fce4a0');
    if (G.saveW > 1) {
      MG.text(ctx, 'START', 84, 136); MG.text(ctx, 'CONTINUE  ' + G.saveW + '-1', 84, 150);
      cursor(72, G.menu ? 150 : 136);
    } else if (G.frame % 60 < 42) MG.textC(ctx, G.touch ? 'PRESS A' : 'PRESS ENTER', 128, 140);
    MG.textC(ctx, 'TOP- ' + pad(G.top, 6), 128, 172);
  }
  if (m === 'play' && G.paused) { MG.R(ctx, 92, 104, 72, 20, '#000'); MG.textC(ctx, 'PAUSE', 128, 110); }
}

// ---------- screen fit ----------
function fit() {
  const fs = document.fullscreenElement, dpr = devicePixelRatio || 1;
  let aw, ah, s;
  if (fs) { aw = innerWidth; ah = innerHeight; }
  else if (G.touch) {
    const land = innerWidth > innerHeight;
    aw = land ? innerWidth - 400 : innerWidth - 28;
    ah = land ? innerHeight - 24 : Math.min(innerHeight - 280, innerHeight * 0.62);
  } else { aw = Math.min(innerWidth - 40, 1240); ah = innerHeight - 150; }
  if (G.touch && !fs) s = Math.max(dpr * 0.75, Math.min(aw * dpr / 256, ah * dpr / 240));
  else s = Math.max(Math.ceil(dpr), Math.floor(Math.min(aw * dpr / 256, ah * dpr / 240)));
  cv.style.width = 256 * s / dpr + 'px'; cv.style.height = 240 * s / dpr + 'px';
}
addEventListener('resize', fit); document.addEventListener('fullscreenchange', fit); fit(); MG.fit = fit;
if (!document.fullscreenEnabled) document.getElementById('fs').hidden = true;
document.getElementById('fs').addEventListener('click', () => {
  const b = document.getElementById('bezel');
  try { (document.fullscreenElement ? document.exitFullscreen() : b.requestFullscreen()).catch(() => {}); } catch (e) {}
  cv.focus();
});
muteBtn.addEventListener('click', () => { A.unlock(); muteBtn.textContent = 'サウンド: ' + (A.toggleMute() ? 'OFF' : 'ON'); cv.focus(); });

// ---------- legend icons ----------
const icon = (spr, name, note) => `<li><img alt="" src="${MG.img(spr).toDataURL()}">${name}<span style="opacity:.8">— ${note}</span></li>`;
document.getElementById('items').innerHTML = [['toast', 'カヤトースト', '大きくなる'], ['crab', 'チリクラブ', '水鉄砲が撃てる'], ['kacang', 'アイスカチャン', 'しばらく無敵'], ['kopi', 'コピ', '1UP'], ['coin1', 'コイン', '100枚で1UP']].map(a => icon(...a)).join('');
document.getElementById('foes').innerHTML = [['otter1', 'カワウソ', '踏んでたおせる'], ['turtle1', 'ウミガメ', '踏むと甲羅。けり飛ばせる'], ['mos1', 'ネッタイシマカ', '空をふわふわ'], ['durian1', 'ドリアン', 'トゲで踏めない'], ['pitcher1', 'ウツボカズラ', 'スーパーツリーから出る'], ['lizard1', 'ミズオオトカゲ', '足がはやい（2面から）'], ['crow1', 'イエガラス', '近づくと急降下（3面から）'], ['monkey1', 'カニクイザル', 'ぴょんぴょん跳ねる（4面から）'], ['crown', 'ボス', '各ワールドの4面。頭を踏むか水鉄砲で']].map(a => icon(...a)).join('');

// ---------- loop ----------
toTitle();
let acc = 0, last = performance.now();
function loop(now) {
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
  render(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
cv.focus();
MG.debug = { G, step, render, setupLevel, startGame, warp(i) { G.lives = 3; G.lvIndex = i; G.cp = false; G.keep = null; setupLevel(); G.mode = 'play'; G.modeT = 0; A.music(G.stageMusic()); } };
}
