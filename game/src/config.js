// config.js — stage geometry, palette, fonts and tuning constants.
// One clear job: every magic number the other modules share lives here.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// The two porthole panels. Scene elements are authored in panel-local
// coordinates (0..PANEL_W, 0..PANEL_H) so both panels share one layout.
export const PANEL_W = 596;
export const PANEL_H = 486;
export const PANEL_LEFT = { x: 24, y: 106 };
export const PANEL_RIGHT = { x: 660, y: 106 };
export const PANELS = [PANEL_LEFT, PANEL_RIGHT];

// Brass-and-glass bathysphere palette.
export const INK = '#eaf6ff';          // primary text
export const INK_DIM = '#9fc6d8';      // secondary text
export const BRASS = '#c9973f';
export const BRASS_LIGHT = '#f0c979';
export const BRASS_DARK = '#7a5a22';
export const HULL = '#0a2438';         // console background
export const HULL_DEEP = '#051627';
export const GLOW_TEAL = '#3fe8c9';
export const GLOW_AMBER = '#ffb347';
export const GLOW_RED = '#ff5a4e';
export const FOUND_GREEN = '#51ff9e';

export const FONT_DISPLAY = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const FONT_MONO = '"Consolas", "Menlo", monospace';

// Scoring and pressure tuning.
export const POINTS_PER_FIND = 200;
export const COMBO_WINDOW_S = 12;      // finds this close chain a streak
export const WRONG_CLICK_OXYGEN_S = 8; // oxygen lost per wrong click
export const HINT_SCORE_COST = 150;
export const HINT_CHARGES = 3;
export const HINT_GLOW_S = 2.6;
export const BLINK_OXYGEN_MULT = 3;    // blink-compare drains oxygen faster
export const HIT_RADIUS = 52;          // generous but not sloppy

// Deterministic seeded RNG (mulberry32) so the two panels match exactly
// except for the designed mutations, and screenshots are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

export function formatDepth(metres) {
  return '−' + metres.toLocaleString('en-US') + ' m';
}
