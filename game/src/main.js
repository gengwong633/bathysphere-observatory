// main.js — boot and the frame loop. Wires input, state and rendering;
// staged screenshot states (#shot1..#shot4) enter through shots.js.

import { G, tick, startDive, attemptMark, useHint } from './state.js';
import { drawFrame } from './render-hud.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

attachInput(canvas);

// Start on dive 1 behind the title card so the portholes are alive
// from the first frame.
startDive(0, true);
G.screen = 'title';

const shotName = window.location.hash.replace('#', '');
if (shotName.startsWith('shot')) stageShot(shotName);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt);
  drawFrame(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small handle for headless verification of the core flow.
window.bathysphere = { G, startDive, attemptMark, useHint };
