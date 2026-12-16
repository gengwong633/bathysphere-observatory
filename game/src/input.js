// input.js — mouse and keyboard: marking differences on either panel,
// the mirror-reticle hover, blink-compare, and console buttons.

import { PANEL_W, PANEL_H, PANELS, STAGE_W, STAGE_H, clamp } from './config.js';
import { G, attemptMark, useHint, startDive, newExpedition } from './state.js';
import { BUTTONS } from './render-hud.js';
import { wakeAudio, setMuted, sfx } from './audio.js';
import { DIVES } from './dives.js';

function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function panelAt(x, y) {
  for (let side = 0; side < 2; side++) {
    const o = PANELS[side];
    if (x >= o.x && x <= o.x + PANEL_W && y >= o.y && y <= o.y + PANEL_H) {
      return { side, x: x - o.x, y: y - o.y };
    }
  }
  return null;
}

function handleButton(id) {
  sfx.click();
  if (id === 'hint') useHint();
  else if (id === 'pause') { if (G.screen === 'playing') G.paused = !G.paused; }
  else if (id === 'resume') G.paused = false;
  else if (id === 'mute') { G.muted = !G.muted; setMuted(G.muted); }
  else if (id === 'help') G.helpOpen = true;
  else if (id === 'closeHelp') G.helpOpen = false;
  else if (id === 'restart') { if (G.screen === 'playing') startDive(G.diveIndex, true); }
  else if (id === 'start') newExpedition();
  else if (id === 'next') startDive(G.diveIndex + 1, true);
  else if (id === 'retry') startDive(G.diveIndex, true);
  else if (id === 'again') newExpedition();
  else if (id === 'title') { G.screen = 'title'; G.paused = false; G.helpOpen = false; }
  else if (id.startsWith('dive')) {
    const i = Number(id.slice(4));
    if (i < G.unlocked && i < DIVES.length) {
      G.score = 0;
      G.results = [];
      startDive(i, true);
    }
  }
}

export function attachInput(canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(canvas, event);
    G.hover = panelAt(p.x, p.y);
    if (G.hover) {
      G.reticle.x = G.hover.x;
      G.reticle.y = G.hover.y;
    }
  });
  canvas.addEventListener('pointerleave', () => { G.hover = null; });

  canvas.addEventListener('pointerdown', (event) => {
    wakeAudio();
    const p = toStage(canvas, event);
    // Buttons first (overlays register theirs last, so scan in reverse).
    for (let i = BUTTONS.length - 1; i >= 0; i--) {
      const b = BUTTONS[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handleButton(b.id);
        return;
      }
    }
    const hit = panelAt(p.x, p.y);
    if (hit && G.screen === 'playing') {
      G.reticleActive = false;
      attemptMark(hit.x, hit.y, hit.side);
    }
  });

  const held = new Set();
  window.addEventListener('keydown', (event) => {
    wakeAudio();
    const key = event.key.toLowerCase();
    if (key === 'shift') { G.blinking = true; return; }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) { held.add(key); return; }
    held.add(key);

    if (key === 'm') { G.muted = !G.muted; setMuted(G.muted); return; }
    if (key === 'escape') {
      if (G.helpOpen) G.helpOpen = false;
      else if (G.paused) G.paused = false;
      return;
    }
    if (key === '?' || key === 'f1') { G.helpOpen = !G.helpOpen; return; }
    if (G.helpOpen) return;

    if (G.screen === 'title') {
      if (key === 'enter' || key === ' ') newExpedition();
      return;
    }
    if (G.screen === 'diveComplete') {
      if (key === 'enter' || key === ' ') startDive(G.diveIndex + 1, true);
      return;
    }
    if (G.screen === 'diveFailed') {
      if (key === 'enter' || key === 'r') startDive(G.diveIndex, true);
      return;
    }
    if (G.screen === 'expedition') {
      if (key === 'enter' || key === ' ') newExpedition();
      return;
    }
    // playing
    if (key === 'p') { G.paused = !G.paused; return; }
    if (G.paused) return;
    if (key === 'h') { useHint(); return; }
    if (key === 'r') { startDive(G.diveIndex, true); return; }
    if (key === 'enter' || key === ' ') {
      G.reticleActive = true;
      attemptMark(G.reticle.x, G.reticle.y, 0);
      return;
    }
    const step = event.shiftKey ? 26 : 14;
    const moves = {
      arrowleft: [-step, 0], a: [-step, 0],
      arrowright: [step, 0], d: [step, 0],
      arrowup: [0, -step], w: [0, -step],
      arrowdown: [0, step], s: [0, step],
    };
    if (moves[key]) {
      G.reticleActive = true;
      G.reticle.x = clamp(G.reticle.x + moves[key][0], 8, PANEL_W - 8);
      G.reticle.y = clamp(G.reticle.y + moves[key][1], 8, PANEL_H - 8);
      G.hover = { side: 0, x: G.reticle.x, y: G.reticle.y };
    }
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    held.delete(key);
    if (key === 'shift') G.blinking = false;
  });
  window.addEventListener('blur', () => {
    held.clear();
    G.blinking = false;
    if (G.screen === 'playing') G.paused = true;
  });
}
