// render-hud.js — the bathysphere console around the portholes: dive
// name and depth, the huge remaining counter, oxygen gauge, score,
// streak, hint button, and every overlay screen (title, pause, help,
// dive complete, dive failed, expedition complete).

import {
  STAGE_W, STAGE_H, INK, INK_DIM, BRASS, BRASS_LIGHT, HULL, HULL_DEEP,
  GLOW_TEAL, GLOW_AMBER, GLOW_RED, FOUND_GREEN, FONT_DISPLAY, FONT_MONO,
  formatClock, formatDepth, clamp, HINT_CHARGES,
} from './config.js';
import { DIVES } from './dives.js';
import { G, currentDive, remainingCount, accuracy, expeditionGrade } from './state.js';
import { drawPanel } from './render-panels.js';

// Clickable regions rebuilt every frame; input.js hit-tests these.
export let BUTTONS = [];

function button(ctx, id, x, y, w, h, label, opts) {
  const o = opts || {};
  BUTTONS.push({ id, x, y, w, h });
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (o.disabled) { grad.addColorStop(0, '#33505f'); grad.addColorStop(1, '#223a47'); }
  else if (o.primary) { grad.addColorStop(0, '#f0c979'); grad.addColorStop(1, '#c9973f'); }
  else { grad.addColorStop(0, '#175d84'); grad.addColorStop(1, '#0d4066'); }
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = o.primary ? '#7a5a22' : 'rgba(159,198,216,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = o.disabled ? '#7d99a8' : o.primary ? '#2e1f05' : INK;
  ctx.font = '800 ' + (o.fontSize || 20) + 'px ' + FONT_DISPLAY;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function paintConsole(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, HULL);
  g.addColorStop(0.5, '#07203a');
  g.addColorStop(1, HULL_DEEP);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // riveted seams
  ctx.fillStyle = 'rgba(201,151,63,0.5)';
  for (let x = 18; x < STAGE_W; x += 46) {
    ctx.beginPath(); ctx.arc(x, 8, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, STAGE_H - 8, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(201,151,63,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 98); ctx.lineTo(STAGE_W, 98); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 610); ctx.lineTo(STAGE_W, 610); ctx.stroke();
}

function paintTopHud(ctx) {
  const dive = currentDive();
  // left: dive identity
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = '800 15px ' + FONT_DISPLAY;
  ctx.fillText('B A T H Y S P H E R E   O B S E R V A T O R Y', 26, 30);
  ctx.fillStyle = INK;
  ctx.font = '900 29px ' + FONT_DISPLAY;
  ctx.fillText('DIVE ' + (G.diveIndex + 1) + ' · ' + dive.name, 24, 68);
  ctx.fillStyle = GLOW_TEAL;
  ctx.font = '700 20px ' + FONT_MONO;
  ctx.fillText(formatDepth(dive.depth), 26, 92);

  // centre: the counter the whole game hangs on
  const left = remainingCount();
  ctx.textAlign = 'center';
  ctx.fillStyle = left === 0 ? FOUND_GREEN : left <= 2 ? GLOW_AMBER : INK;
  ctx.font = '900 60px ' + FONT_DISPLAY;
  ctx.shadowColor = 'rgba(63,232,201,0.45)';
  ctx.shadowBlur = 18;
  ctx.fillText(left + ' LEFT', STAGE_W / 2, 56);
  ctx.shadowBlur = 0;
  ctx.fillStyle = INK_DIM;
  ctx.font = '800 19px ' + FONT_DISPLAY;
  ctx.fillText('FOUND ' + G.found.size + ' OF ' + dive.diffs.length, STAGE_W / 2, 94);
  // progress pips flanking the found line
  const total = dive.diffs.length;
  const pipW = 22, gap = 7;
  const startX = STAGE_W / 2 - ((total * pipW + (total - 1) * gap) / 2);
  for (let i = 0; i < total; i++) {
    const x = startX + i * (pipW + gap);
    ctx.fillStyle = i < G.found.size ? FOUND_GREEN : 'rgba(159,198,216,0.28)';
    roundRect(ctx, x, 64, pipW, 8, 4); ctx.fill();
  }

  // right: oxygen gauge + clock + score
  const frac = clamp(G.oxygen / G.oxygenMax, 0, 1);
  const danger = G.oxygen <= 20;
  const warn = frac <= 0.32;
  ctx.textAlign = 'right';
  ctx.fillStyle = danger ? GLOW_RED : warn ? GLOW_AMBER : GLOW_TEAL;
  ctx.font = '900 46px ' + FONT_MONO;
  ctx.fillText(formatClock(G.oxygen), STAGE_W - 26, 56);
  ctx.fillStyle = INK_DIM;
  ctx.font = '800 15px ' + FONT_DISPLAY;
  ctx.fillText('O X Y G E N', STAGE_W - 26, 76);
  // gauge track
  const gx = STAGE_W - 286, gy = 82, gw = 260;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, gx, gy, gw, 12, 6); ctx.fill();
  const gaugeGrad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  gaugeGrad.addColorStop(0, danger ? GLOW_RED : warn ? GLOW_AMBER : '#1d9e8f');
  gaugeGrad.addColorStop(1, danger ? '#ff8a7a' : warn ? '#ffd60a' : GLOW_TEAL);
  ctx.fillStyle = gaugeGrad;
  if (frac > 0.01) { roundRect(ctx, gx, gy, Math.max(12, gw * frac), 12, 6); ctx.fill(); }
  ctx.strokeStyle = 'rgba(201,151,63,0.7)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, gx, gy, gw, 12, 6); ctx.stroke();
  if (danger && Math.floor(G.time * 2.4) % 2 === 0) {
    ctx.fillStyle = GLOW_RED;
    ctx.font = '900 17px ' + FONT_DISPLAY;
    ctx.textAlign = 'left';
    ctx.fillText('⚠ LOW O₂', gx - 104, 93);
  }
}

function paintBottomBar(ctx) {
  // hint button with charge pips
  const cooling = G.time < G.hintCooldownUntil;
  button(ctx, 'hint', 24, 626, 252, 62, '', { disabled: G.hintsLeft <= 0 || cooling });
  ctx.fillStyle = G.hintsLeft <= 0 || cooling ? '#7d99a8' : INK;
  ctx.font = '800 21px ' + FONT_DISPLAY;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('◎ SONAR HINT [H]', 42, 658);
  ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < HINT_CHARGES; i++) {
    ctx.fillStyle = i < G.hintsLeft ? GLOW_TEAL : 'rgba(159,198,216,0.25)';
    ctx.beginPath(); ctx.arc(230 + i * 20, 639, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(4,20,32,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(230 + i * 20, 639, 7, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 14px ' + FONT_DISPLAY;
  ctx.textAlign = 'left';
  ctx.fillText(cooling ? 'sonar recharging…' : '−150 pts · quadrant glow', 40, 706);

  // streak + mistakes + score, centre-left
  const mult = Math.min(3, Math.max(1, G.streak));
  ctx.textAlign = 'left';
  if (G.streak >= 2) {
    ctx.fillStyle = '#ffd60a';
    ctx.font = '900 34px ' + FONT_DISPLAY;
    ctx.fillText('STREAK ×' + mult, 312, 660);
    ctx.fillStyle = INK_DIM;
    ctx.font = '700 15px ' + FONT_DISPLAY;
    ctx.fillText(G.streak + ' finds chained — keep it alive!', 314, 684);
  } else {
    ctx.fillStyle = INK_DIM;
    ctx.font = '800 19px ' + FONT_DISPLAY;
    ctx.fillText('Chain finds within 12s for ×2 / ×3', 312, 652);
    ctx.font = '700 15px ' + FONT_DISPLAY;
    ctx.fillText('Wrong click: −8s oxygen, streak lost', 312, 678);
  }
  ctx.fillStyle = G.mistakes > 0 ? '#ff8a7a' : INK_DIM;
  ctx.font = '800 17px ' + FONT_DISPLAY;
  ctx.fillText('Mistakes: ' + G.mistakes, 312, 706);

  // score, centre-right
  ctx.textAlign = 'right';
  ctx.fillStyle = INK_DIM;
  ctx.font = '800 15px ' + FONT_DISPLAY;
  ctx.fillText('S C O R E', 986, 640);
  ctx.fillStyle = INK;
  ctx.font = '900 42px ' + FONT_MONO;
  ctx.fillText(G.score.toLocaleString('en-US'), 986, 684);
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 14px ' + FONT_DISPLAY;
  ctx.fillText('hold SHIFT: blink-compare (O₂ ×3)', 986, 706);

  // utility buttons
  button(ctx, 'pause', 1010, 626, 62, 62, G.paused ? '▶' : '❚❚', { fontSize: 22 });
  button(ctx, 'mute', 1082, 626, 62, 62, G.muted ? '✕♪' : '♪', { fontSize: 24 });
  button(ctx, 'help', 1154, 626, 46, 62, '?', { fontSize: 26 });
  button(ctx, 'restart', 1210, 626, 46, 62, '↺', { fontSize: 26 });
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 13px ' + FONT_DISPLAY;
  ctx.textAlign = 'center';
  ctx.fillText('P', 1041, 706);
  ctx.fillText('M', 1113, 706);
  ctx.fillText('?', 1177, 706);
  ctx.fillText('R', 1233, 706);
}

function dimOverlay(ctx, alpha) {
  ctx.fillStyle = 'rgba(2,12,22,' + alpha + ')';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function card(ctx, w, h) {
  const x = (STAGE_W - w) / 2, y = (STAGE_H - h) / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, x + 6, y + 10, w, h, 26); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0d3355');
  g.addColorStop(1, '#06203a');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 26); ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3.5;
  roundRect(ctx, x, y, w, h, 26); ctx.stroke();
  ctx.fillStyle = BRASS_LIGHT;
  for (const [cx, cy] of [[x + 22, y + 22], [x + w - 22, y + 22], [x + 22, y + h - 22], [x + w - 22, y + h - 22]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  }
  return { x, y, w, h };
}

function starRow(ctx, cx, cy, stars, size) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.5);
    ctx.save();
    ctx.translate(x, cy);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? size : size * 0.46;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    if (i < stars) {
      ctx.fillStyle = '#ffd60a';
      ctx.shadowColor = 'rgba(255,214,10,0.7)';
      ctx.shadowBlur = 16;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(159,198,216,0.22)';
      ctx.fill();
    }
    ctx.restore();
  }
}

function diveProgressDots(ctx, cx, cy) {
  DIVES.forEach((d, i) => {
    const x = cx + (i - (DIVES.length - 1) / 2) * 64;
    const done = !!G.results[i];
    ctx.fillStyle = done ? FOUND_GREEN : 'rgba(159,198,216,0.25)';
    ctx.beginPath(); ctx.arc(x, cy, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = i === G.diveIndex ? BRASS_LIGHT : 'rgba(159,198,216,0.5)';
    ctx.lineWidth = i === G.diveIndex ? 3.5 : 2;
    ctx.beginPath(); ctx.arc(x, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = done ? '#04261a' : INK_DIM;
    ctx.font = '900 19px ' + FONT_DISPLAY;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(done ? '✓' : String(i + 1), x, cy + 1);
  });
  ctx.textBaseline = 'alphabetic';
}

function paintTitle(ctx) {
  dimOverlay(ctx, 0.45);
  const c = card(ctx, 880, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = '800 19px ' + FONT_DISPLAY;
  ctx.fillText('⚓  A SPOT-THE-DIFFERENCE EXPEDITION  ⚓', STAGE_W / 2, c.y + 58);
  ctx.fillStyle = INK;
  ctx.font = '900 62px ' + FONT_DISPLAY;
  ctx.fillText('BATHYSPHERE', STAGE_W / 2, c.y + 122);
  ctx.fillStyle = GLOW_TEAL;
  ctx.fillText('OBSERVATORY', STAGE_W / 2, c.y + 184);
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 21px ' + FONT_DISPLAY;
  ctx.fillText('Two portholes. One live feed, one survey plate from an hour ago.', STAGE_W / 2, c.y + 228);
  ctx.fillText('Log every discrepancy before the oxygen runs out.', STAGE_W / 2, c.y + 258);
  ctx.fillStyle = INK;
  ctx.font = '800 20px ' + FONT_DISPLAY;
  ctx.fillText('Click a difference on either panel · H = sonar hint · SHIFT = blink-compare', STAGE_W / 2, c.y + 300);
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 18px ' + FONT_DISPLAY;
  ctx.fillText('Arrows/WASD + Enter to mark · P pause · M mute · R restart dive', STAGE_W / 2, c.y + 330);
  button(ctx, 'start', STAGE_W / 2 - 170, c.y + 356, 340, 68, '▶  BEGIN THE DESCENT', { primary: true, fontSize: 25 });
  ctx.fillStyle = INK_DIM;
  ctx.font = '800 16px ' + FONT_DISPLAY;
  ctx.fillText('OR JUMP TO A DIVE', STAGE_W / 2, c.y + 456);
  DIVES.forEach((d, i) => {
    const x = STAGE_W / 2 - 318 + i * 108;
    const locked = i >= G.unlocked;
    button(ctx, 'dive' + i, x, c.y + 468, 96, 58,
      locked ? '🔒 ' + (i + 1) : (i + 1) + ' · ' + d.diffs.length + '◆',
      { disabled: locked, fontSize: 20 });
  });
}

function paintDiveComplete(ctx) {
  dimOverlay(ctx, 0.42);
  const r = G.lastResult;
  const dive = DIVES[r.dive];
  const c = card(ctx, 720, 520);
  ctx.textAlign = 'center';
  ctx.fillStyle = GLOW_TEAL;
  ctx.font = '900 30px ' + FONT_DISPLAY;
  ctx.fillText('DIVE ' + (r.dive + 1) + ' LOGGED ✓', STAGE_W / 2, c.y + 62);
  ctx.fillStyle = INK;
  ctx.font = '900 44px ' + FONT_DISPLAY;
  ctx.fillText(dive.name, STAGE_W / 2, c.y + 112);
  starRow(ctx, STAGE_W / 2, c.y + 168, r.stars, 34);
  ctx.font = '800 23px ' + FONT_DISPLAY;
  const rows = [
    ['Differences found', r.found + ' / ' + r.total],
    ['Oxygen bonus', '+' + r.timeBonus + '  (' + formatClock(r.oxygenLeft) + ' to spare)'],
    ['Mistakes', String(r.mistakes)],
    ['Dive score', r.score.toLocaleString('en-US')],
    ['Expedition score', G.score.toLocaleString('en-US')],
  ];
  rows.forEach(([label, value], i) => {
    const y = c.y + 228 + i * 36;
    ctx.textAlign = 'left';
    ctx.fillStyle = INK_DIM;
    ctx.fillText(label, c.x + 90, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.fillText(value, c.x + c.w - 90, y);
  });
  diveProgressDots(ctx, STAGE_W / 2, c.y + 432);
  button(ctx, 'next', STAGE_W / 2 - 300, c.y + 456, 290, 58,
    'NEXT DIVE: ' + DIVES[r.dive + 1].name.split(' ')[0] + ' ▼', { primary: true, fontSize: 21 });
  button(ctx, 'title', STAGE_W / 2 + 10, c.y + 456, 290, 58, 'SURFACE (TITLE)', { fontSize: 21 });
}

function paintDiveFailed(ctx) {
  dimOverlay(ctx, 0.55);
  const r = G.lastResult;
  const c = card(ctx, 700, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = GLOW_RED;
  ctx.font = '900 52px ' + FONT_DISPLAY;
  ctx.fillText('OUT OF OXYGEN', STAGE_W / 2, c.y + 84);
  ctx.fillStyle = INK;
  ctx.font = '800 25px ' + FONT_DISPLAY;
  ctx.fillText('The bathysphere winches you back to the surface.', STAGE_W / 2, c.y + 130);
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 23px ' + FONT_DISPLAY;
  ctx.fillText('You logged ' + r.found + ' of ' + r.total + ' differences on ' +
    DIVES[r.dive].name + '.', STAGE_W / 2, c.y + 176);
  ctx.fillText('Score from earlier dives is kept. The plate will wait.', STAGE_W / 2, c.y + 212);
  diveProgressDots(ctx, STAGE_W / 2, c.y + 282);
  button(ctx, 'retry', STAGE_W / 2 - 300, c.y + 336, 290, 62, '↺  DIVE AGAIN', { primary: true, fontSize: 23 });
  button(ctx, 'title', STAGE_W / 2 + 10, c.y + 336, 290, 62, 'SURFACE (TITLE)', { fontSize: 21 });
}

function paintExpedition(ctx) {
  dimOverlay(ctx, 0.45);
  const c = card(ctx, 760, 564);
  ctx.textAlign = 'center';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = '800 20px ' + FONT_DISPLAY;
  ctx.fillText('⚓  EXPEDITION COMPLETE  ⚓', STAGE_W / 2, c.y + 52);
  ctx.fillStyle = INK;
  ctx.font = '900 48px ' + FONT_DISPLAY;
  ctx.fillText('THE TRENCH IS CHARTED', STAGE_W / 2, c.y + 114);
  // grade medallion
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.arc(STAGE_W / 2, c.y + 196, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f0c979'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(STAGE_W / 2, c.y + 196, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2e1f05';
  ctx.font = '900 64px ' + FONT_DISPLAY;
  ctx.textBaseline = 'middle';
  ctx.fillText(expeditionGrade(), STAGE_W / 2, c.y + 200);
  ctx.textBaseline = 'alphabetic';
  const stars = G.results.reduce((s, r) => s + (r ? r.stars : 0), 0);
  ctx.font = '800 24px ' + FONT_DISPLAY;
  const rows = [
    ['Final score', G.score.toLocaleString('en-US')],
    ['Stars', stars + ' / 18'],
    ['Accuracy', accuracy() + '%'],
    ['Best streak', '×' + Math.min(3, Math.max(1, G.bestStreak)) + '  (' + G.bestStreak + ' chained)'],
    ['Total mistakes', String(G.totalMistakes)],
  ];
  rows.forEach(([label, value], i) => {
    const y = c.y + 292 + i * 36;
    ctx.textAlign = 'left'; ctx.fillStyle = INK_DIM;
    ctx.fillText(label, c.x + 110, y);
    ctx.textAlign = 'right'; ctx.fillStyle = INK;
    ctx.fillText(value, c.x + c.w - 110, y);
  });
  diveProgressDots(ctx, STAGE_W / 2, c.y + 478);
  button(ctx, 'again', STAGE_W / 2 - 300, c.y + 504, 290, 48, '▶  NEW EXPEDITION', { primary: true, fontSize: 21 });
  button(ctx, 'title', STAGE_W / 2 + 10, c.y + 504, 290, 48, 'SURFACE (TITLE)', { fontSize: 20 });
}

function paintHelp(ctx) {
  dimOverlay(ctx, 0.6);
  const c = card(ctx, 760, 520);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 40px ' + FONT_DISPLAY;
  ctx.fillText('OBSERVER’S HANDBOOK', STAGE_W / 2, c.y + 64);
  const lines = [
    ['Goal', 'Find every difference: LIVE FEED vs SURVEY PLATE.'],
    ['Mark', 'Click either panel — a brass ring stamps both.'],
    ['Oxygen', 'Your clock. Wrong clicks cost 8s + your streak.'],
    ['Streak', 'Finds within 12s chain ×2, then ×3 points.'],
    ['Sonar hint (H)', '3 per dive. Quadrant glow, never exact. −150.'],
    ['Blink-compare', 'Hold SHIFT to flicker the plate. O₂ drains ×3.'],
    ['Mirror reticle', 'Your cursor ghosts onto the other panel.'],
    ['Keyboard', 'Arrows/WASD + Enter mark. P · M · R · ?'],
    ['Stars', 'Fast and clean earns 3. Six dives, ever deeper.'],
  ];
  ctx.font = '700 20px ' + FONT_DISPLAY;
  lines.forEach(([label, text], i) => {
    const y = c.y + 116 + i * 38;
    ctx.textAlign = 'left';
    ctx.fillStyle = GLOW_TEAL;
    ctx.fillText(label, c.x + 56, y);
    ctx.fillStyle = INK;
    ctx.fillText(text, c.x + 238, y);
  });
  button(ctx, 'closeHelp', STAGE_W / 2 - 130, c.y + 452, 260, 52, 'BACK TO THE DIVE', { primary: true, fontSize: 20 });
}

function paintPaused(ctx) {
  dimOverlay(ctx, 0.55);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 64px ' + FONT_DISPLAY;
  ctx.fillText('❚❚  PAUSED', STAGE_W / 2, STAGE_H / 2 - 30);
  ctx.fillStyle = INK_DIM;
  ctx.font = '800 24px ' + FONT_DISPLAY;
  ctx.fillText('Oxygen held. Press P or tap ▶ to resume.', STAGE_W / 2, STAGE_H / 2 + 22);
  button(ctx, 'resume', STAGE_W / 2 - 140, STAGE_H / 2 + 52, 280, 60, '▶  RESUME DIVE', { primary: true, fontSize: 23 });
}

// Full frame.
export function drawFrame(ctx) {
  BUTTONS = [];
  ctx.save();
  if (G.shake > 0) {
    const s = G.shake * 7;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  paintConsole(ctx);
  const dive = currentDive();
  drawPanel(ctx, dive, 0);
  drawPanel(ctx, dive, 1);
  paintTopHud(ctx);
  paintBottomBar(ctx);
  ctx.restore();

  // low-oxygen / mistake vignette over everything
  if (G.vignette > 0.02) {
    const v = ctx.createRadialGradient(STAGE_W / 2, STAGE_H / 2, STAGE_H * 0.36, STAGE_W / 2, STAGE_H / 2, STAGE_W * 0.62);
    v.addColorStop(0, 'rgba(255,40,30,0)');
    v.addColorStop(1, 'rgba(255,40,30,' + (0.42 * clamp(G.vignette, 0, 1)).toFixed(3) + ')');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  }

  if (G.screen === 'title') paintTitle(ctx);
  else if (G.screen === 'diveComplete') paintDiveComplete(ctx);
  else if (G.screen === 'diveFailed') paintDiveFailed(ctx);
  else if (G.screen === 'expedition') paintExpedition(ctx);
  if (G.helpOpen) paintHelp(ctx);
  else if (G.paused && G.screen === 'playing') paintPaused(ctx);
}
