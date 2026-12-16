// render-panels.js — paints the two porthole views: water, god-rays,
// far silhouettes, the scene elements, found rings, hint glow, effects
// and the mirror reticle. Both panels run the identical code path; the
// right one simply receives the mutated element list.

import {
  PANEL_W, PANEL_H, PANELS, BRASS, BRASS_LIGHT, BRASS_DARK,
  FOUND_GREEN, GLOW_TEAL, GLOW_RED, FONT_DISPLAY, makeRng, clamp,
} from './config.js';
import { panelElements, diffCentre } from './dives.js';
import { CREATURE_PAINTERS } from './paint-creatures.js';
import { STRUCTURE_PAINTERS } from './paint-structures.js';
import { G } from './state.js';

const PAINTERS = Object.assign({}, CREATURE_PAINTERS, STRUCTURE_PAINTERS);

function phaseOf(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 628;
  return h / 100;
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

// Water column, light rays, distant ridge, seabed, drifting plankton.
// Seeded per dive, identical on both panels.
function paintBackdrop(ctx, dive, t) {
  const p = dive.palette;
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, p.top);
  g.addColorStop(0.55, p.mid);
  g.addColorStop(1, p.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (p.ray > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = 60 + i * 118 + Math.sin(t * 0.24 + i * 1.7) * 16;
      const grad = ctx.createLinearGradient(x, 0, x + 70, PANEL_H);
      grad.addColorStop(0, 'rgba(190,235,255,' + p.ray + ')');
      grad.addColorStop(1, 'rgba(190,235,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 44, 0);
      ctx.lineTo(x + 130, PANEL_H); ctx.lineTo(x + 30, PANEL_H);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  const rng = makeRng(dive.seed);
  // distant ridge silhouettes
  ctx.fillStyle = p.far;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  let ridgeY = 330;
  for (let x = 0; x <= PANEL_W; x += 48) {
    ridgeY = clamp(ridgeY + (rng() - 0.5) * 74, 268, 392);
    ctx.lineTo(x, ridgeY);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath(); ctx.fill();
  // far kelp / spire silhouettes
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 9; i++) {
    const x = 24 + rng() * (PANEL_W - 48);
    const h = 70 + rng() * 130;
    ctx.beginPath();
    ctx.moveTo(x - 7, PANEL_H - 40);
    ctx.quadraticCurveTo(x + Math.sin(t * 0.8 + i) * 7, PANEL_H - 40 - h * 0.6, x, PANEL_H - 40 - h);
    ctx.quadraticCurveTo(x + 7, PANEL_H - 40 - h * 0.55, x + 7, PANEL_H - 40);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // seabed
  const ground = ctx.createLinearGradient(0, PANEL_H - 74, 0, PANEL_H);
  ground.addColorStop(0, p.ground);
  ground.addColorStop(1, p.groundDark);
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, PANEL_H - 52);
  for (let x = 0; x <= PANEL_W; x += 42) {
    ctx.quadraticCurveTo(x + 21, PANEL_H - 66 + rng() * 22, x + 42, PANEL_H - 50 + rng() * 12);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath(); ctx.fill();
  // pebbles + shell flecks on the sand
  for (let i = 0; i < 46; i++) {
    const x = rng() * PANEL_W;
    const y = PANEL_H - 46 + rng() * 40;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + rng() * 5, 1.4 + rng() * 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // marine snow
  for (let i = 0; i < 70; i++) {
    const x = (rng() * PANEL_W + t * (4 + (i % 5))) % PANEL_W;
    const y = (rng() * PANEL_H + t * (7 + (i % 7) * 2)) % PANEL_H;
    ctx.fillStyle = 'rgba(220,245,255,' + (0.12 + (i % 4) * 0.07) + ')';
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  // vignette inside the glass
  const v = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_W * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,10,20,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function paintElements(ctx, dive, side, t) {
  for (const e of panelElements(dive, side)) {
    const painter = PAINTERS[e.type];
    if (!painter) continue;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale((e.flip ? -1 : 1) * (e.s || 1), e.s || 1);
    painter(ctx, e, t, phaseOf(e.id));
    ctx.restore();
  }
}

// The brass ring + check badge stamped on a found difference.
export function paintFoundRing(ctx, x, y, scaleIn) {
  const r = 46 * (scaleIn || 1);
  ctx.save();
  ctx.strokeStyle = 'rgba(4,26,18,0.85)';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = FOUND_GREEN;
  ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 5.5, 0, Math.PI * 2); ctx.stroke();
  // check badge at upper right of the ring
  const bx = x + r * 0.72, by = y - r * 0.72;
  ctx.fillStyle = FOUND_GREEN;
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#04261a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#04261a';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 7, by + 0.5);
  ctx.lineTo(bx - 2, by + 5.5);
  ctx.lineTo(bx + 7.5, by - 5.5);
  ctx.stroke();
  ctx.restore();
}

function paintHintGlow(ctx) {
  if (!G.hintGlow) return;
  const { x, y, age, ttl, radius } = G.hintGlow;
  const fade = Math.min(1, age / 0.3, (ttl - age) / 0.5);
  const pulse = radius * (1 + Math.sin(age * 7) * 0.05);
  const g = ctx.createRadialGradient(x, y, 0, x, y, pulse);
  g.addColorStop(0, 'rgba(63,232,201,0.34)');
  g.addColorStop(0.7, 'rgba(63,232,201,0.16)');
  g.addColorStop(1, 'rgba(63,232,201,0)');
  ctx.save();
  ctx.globalAlpha = clamp(fade, 0, 1);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GLOW_TEAL;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -age * 46;
  ctx.beginPath(); ctx.arc(x, y, pulse * 0.92, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function paintEffects(ctx, side) {
  for (const e of G.effects) {
    if (e.side !== side) continue;
    const k = e.age / e.ttl;
    ctx.save();
    if (e.kind === 'foundRing') {
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = FOUND_GREEN;
      ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(e.x, e.y, 46 + k * 56, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(e.x, e.y, 30 + k * 80, 0, Math.PI * 2); ctx.stroke();
    } else if (e.kind === 'wrongX') {
      ctx.globalAlpha = 1 - k * k;
      ctx.strokeStyle = GLOW_RED;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      const r = 22 + Math.sin(k * Math.PI) * 6;
      ctx.beginPath();
      ctx.moveTo(e.x - r, e.y - r); ctx.lineTo(e.x + r, e.y + r);
      ctx.moveTo(e.x + r, e.y - r); ctx.lineTo(e.x - r, e.y + r);
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(e.x, e.y, 34 + k * 30, 0, Math.PI * 2); ctx.stroke();
    } else if (e.kind === 'sonarSweep') {
      ctx.globalAlpha = (1 - k) * 0.8;
      ctx.strokeStyle = GLOW_TEAL;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(e.x, e.y, 30 + k * 430, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(e.x, e.y, 10 + k * 330, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  for (const f of G.floaters) {
    if (f.side !== side) continue;
    const k = f.age / 1.5;
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.font = '900 34px ' + FONT_DISPLAY;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(3,18,28,0.9)';
    const y = f.y - k * 44;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, y);
    ctx.restore();
  }
}

function paintReticle(ctx, x, y, colour, dashed) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6;
  if (dashed) ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
  ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Draw one porthole panel. `side` 0 = live feed (left), 1 = survey plate.
export function drawPanel(ctx, dive, side) {
  const origin = PANELS[side];
  const t = G.time;
  // Blink-compare: flicker the survey plate over the live feed.
  let effective = side === 0 ? 'left' : 'right';
  if (side === 0 && G.blinking && G.screen === 'playing') {
    effective = Math.floor(t * 3.2) % 2 === 0 ? 'right' : 'left';
  }
  ctx.save();
  ctx.translate(origin.x, origin.y);
  // drop shadow + brass rim
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundedRect(ctx, -4, 6, PANEL_W + 8, PANEL_H + 8, 30);
  ctx.fill();
  const rim = ctx.createLinearGradient(0, -10, 0, PANEL_H + 10);
  rim.addColorStop(0, BRASS_LIGHT);
  rim.addColorStop(0.5, BRASS);
  rim.addColorStop(1, BRASS_DARK);
  ctx.fillStyle = rim;
  roundedRect(ctx, -9, -9, PANEL_W + 18, PANEL_H + 18, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,6,0.8)';
  ctx.lineWidth = 2.5;
  roundedRect(ctx, -9, -9, PANEL_W + 18, PANEL_H + 18, 32);
  ctx.stroke();

  ctx.save();
  roundedRect(ctx, 0, 0, PANEL_W, PANEL_H, 24);
  ctx.clip();
  paintBackdrop(ctx, dive, t);
  paintElements(ctx, dive, effective, t);
  paintHintGlow(ctx);
  // found rings on BOTH panels, always
  dive.diffs.forEach((d, i) => {
    if (!G.found.has(i)) return;
    const c = diffCentre(dive, d);
    paintFoundRing(ctx, c.x, c.y, 1);
  });
  paintEffects(ctx, side);
  // mirror reticle: hover on one panel, ghost on the other
  if (G.screen === 'playing' && !G.paused) {
    if (G.hover && G.hover.side === side) {
      paintReticle(ctx, G.hover.x, G.hover.y, 'rgba(255,255,255,0.95)', false);
    } else if (G.hover && G.hover.side !== side) {
      paintReticle(ctx, G.hover.x, G.hover.y, 'rgba(63,232,201,0.85)', true);
    }
    if (G.reticleActive) {
      paintReticle(ctx, G.reticle.x, G.reticle.y, side === 0 ? '#ffd60a' : 'rgba(255,214,10,0.65)', side !== 0);
    }
  }
  // glass sheen
  const sheen = ctx.createLinearGradient(0, 0, PANEL_W * 0.7, PANEL_H);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.015)');
  sheen.addColorStop(0.6, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();

  // rivets around the rim
  ctx.fillStyle = BRASS_DARK;
  const rivets = [];
  for (let x = 26; x < PANEL_W; x += 64) { rivets.push([x, -4.5]); rivets.push([x, PANEL_H + 4.5]); }
  for (let y = 40; y < PANEL_H; y += 64) { rivets.push([-4.5, y]); rivets.push([PANEL_W + 4.5, y]); }
  for (const [x, y] of rivets) {
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BRASS_LIGHT;
    ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BRASS_DARK;
  }
  // panel label plate
  const label = side === 0 ? '● LIVE FEED' : 'SURVEY PLATE · 1 HOUR AGO';
  ctx.font = '800 17px ' + FONT_DISPLAY;
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = 'rgba(4,20,32,0.88)';
  roundedRect(ctx, 14, 12, w, 32, 9);
  ctx.fill();
  ctx.strokeStyle = side === 0 ? 'rgba(255,90,78,0.8)' : 'rgba(201,151,63,0.8)';
  ctx.lineWidth = 2;
  roundedRect(ctx, 14, 12, w, 32, 9);
  ctx.stroke();
  ctx.fillStyle = side === 0 ? '#ffb3ab' : '#f0c979';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 29, 29);
  ctx.restore();
}
