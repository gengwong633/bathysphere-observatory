// state.js — game state and rules: dives, finds, streaks, oxygen, hints.
// Rendering reads this; input mutates it through the functions below.

import {
  POINTS_PER_FIND, COMBO_WINDOW_S, WRONG_CLICK_OXYGEN_S,
  HINT_SCORE_COST, HINT_CHARGES, HINT_GLOW_S, HIT_RADIUS, clamp,
} from './config.js';
import { DIVES, diffCentre } from './dives.js';
import { sfx } from './audio.js';

export const G = {
  screen: 'title',        // title | playing | diveComplete | diveFailed | expedition
  diveIndex: 0,
  unlocked: 1,            // dives available on the title screen
  found: new Set(),       // indices into dive.diffs
  score: 0,
  diveScore: 0,
  streak: 0,
  bestStreak: 0,
  lastFindAt: -Infinity,
  mistakes: 0,
  totalMistakes: 0,
  totalFinds: 0,
  totalClicks: 0,
  hintsLeft: HINT_CHARGES,
  hintCooldownUntil: 0,
  oxygen: 0,
  oxygenMax: 1,
  time: 0,                // animation clock, seconds
  paused: false,
  helpOpen: false,
  muted: false,
  hover: null,            // {side:0|1, x, y} panel-local
  reticle: { x: 298, y: 243 },
  reticleActive: false,
  blinking: false,
  effects: [],            // ripples, rings, flashes: {kind,x,y,side,age,ttl,...}
  floaters: [],           // "+400" texts: {x,y,side,age,text,colour}
  hintGlow: null,         // {x,y,age} quadrant glow around an unfound diff
  shake: 0,
  vignette: 0,            // red edge pulse after a mistake / low oxygen
  results: [],            // per-dive {stars, score, mistakes}
  lastResult: null,
  frozen: false,          // screenshot staging: clock + oxygen held still
};

export function currentDive() {
  return DIVES[G.diveIndex];
}

export function remainingCount() {
  return currentDive().diffs.length - G.found.size;
}

export function startDive(index, keepScore) {
  G.diveIndex = clamp(index, 0, DIVES.length - 1);
  const dive = currentDive();
  G.screen = 'playing';
  G.found = new Set();
  G.diveScore = 0;
  if (!keepScore) G.score = 0;
  G.streak = 0;
  G.lastFindAt = -Infinity;
  G.mistakes = 0;
  G.hintsLeft = HINT_CHARGES;
  G.hintCooldownUntil = 0;
  G.oxygen = dive.oxygen;
  G.oxygenMax = dive.oxygen;
  G.effects = [];
  G.floaters = [];
  G.hintGlow = null;
  G.paused = false;
  G.helpOpen = false;
  G.vignette = 0;
  G.shake = 0;
}

export function newExpedition() {
  G.score = 0;
  G.totalMistakes = 0;
  G.totalFinds = 0;
  G.totalClicks = 0;
  G.bestStreak = 0;
  G.results = [];
  startDive(0, true);
}

// One mark attempt at panel-local (x, y) from either panel.
export function attemptMark(x, y, side) {
  if (G.screen !== 'playing' || G.paused || G.helpOpen) return 'ignored';
  const dive = currentDive();
  G.totalClicks++;
  let best = -1;
  let bestDist = Infinity;
  dive.diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const c = diffCentre(dive, d);
    const dist = Math.hypot(x - c.x, y - c.y);
    if (dist < Math.max(HIT_RADIUS, c.r) && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    registerFind(best, side);
    return 'found';
  }
  registerMistake(x, y, side);
  return 'wrong';
}

// The real find path — clicks, keyboard marks and screenshot staging all
// come through here so staged states are honest game states.
export function registerFind(diffIndex, side) {
  const dive = currentDive();
  const d = dive.diffs[diffIndex];
  const c = diffCentre(dive, d);
  G.found.add(diffIndex);
  G.totalFinds++;
  const chained = G.time - G.lastFindAt <= COMBO_WINDOW_S;
  G.streak = chained ? G.streak + 1 : 1;
  G.bestStreak = Math.max(G.bestStreak, G.streak);
  G.lastFindAt = G.time;
  const multiplier = Math.min(3, G.streak);
  const points = POINTS_PER_FIND * multiplier;
  G.score += points;
  G.diveScore += points;
  for (const s of [0, 1]) {
    G.effects.push({ kind: 'foundRing', x: c.x, y: c.y, side: s, age: 0, ttl: 0.9 });
  }
  G.floaters.push({
    x: c.x, y: c.y - 56, side: side || 0, age: 0,
    text: '+' + points + (multiplier > 1 ? '  ×' + multiplier : ''),
    colour: multiplier > 1 ? '#ffd60a' : '#51ff9e',
  });
  sfx.ping(multiplier);
  if (G.found.size >= dive.diffs.length) completeDive();
}

function registerMistake(x, y, side) {
  G.mistakes++;
  G.totalMistakes++;
  G.streak = 0;
  G.oxygen = Math.max(0, G.oxygen - WRONG_CLICK_OXYGEN_S);
  G.effects.push({ kind: 'wrongX', x, y, side, age: 0, ttl: 0.8 });
  G.floaters.push({
    x, y: y - 40, side, age: 0,
    text: '−' + WRONG_CLICK_OXYGEN_S + 's O₂', colour: '#ff8a7a',
  });
  G.vignette = 1;
  G.shake = 1;
  sfx.thud();
  if (G.oxygen <= 0) failDive();
}

// Sonar hint: a quadrant glow around one unfound difference, never exact.
export function useHint() {
  if (G.screen !== 'playing' || G.paused || G.helpOpen) return false;
  if (G.hintsLeft <= 0 || G.time < G.hintCooldownUntil) return false;
  const dive = currentDive();
  const unfound = dive.diffs
    .map((d, i) => i)
    .filter((i) => !G.found.has(i));
  if (!unfound.length) return false;
  // Deterministic pick (rotates by finds+mistakes) so staged shots match.
  const pick = unfound[(G.found.size + G.mistakes) % unfound.length];
  const c = diffCentre(dive, dive.diffs[pick]);
  G.hintsLeft--;
  G.hintCooldownUntil = G.time + 4 + G.diveIndex; // later dives: longer wait
  const cost = Math.min(HINT_SCORE_COST, G.score);
  G.score -= cost;
  G.diveScore -= cost;
  G.hintGlow = { x: c.x, y: c.y, age: 0, ttl: HINT_GLOW_S, radius: 150 - G.diveIndex * 9 };
  G.effects.push({ kind: 'sonarSweep', x: 298, y: 243, side: 0, age: 0, ttl: 1.1 });
  G.effects.push({ kind: 'sonarSweep', x: 298, y: 243, side: 1, age: 0, ttl: 1.1 });
  sfx.sonar();
  return true;
}

function starsForDive() {
  const frac = G.oxygen / G.oxygenMax;
  if (frac > 0.42 && G.mistakes <= 2) return 3;
  if (frac > 0.18 && G.mistakes <= 5) return 2;
  return 1;
}

function completeDive() {
  const timeBonus = Math.round(G.oxygen) * 10;
  G.score += timeBonus;
  G.diveScore += timeBonus;
  const result = {
    dive: G.diveIndex,
    stars: starsForDive(),
    score: G.diveScore,
    timeBonus,
    oxygenLeft: G.oxygen,
    mistakes: G.mistakes,
    found: G.found.size,
    total: currentDive().diffs.length,
  };
  G.results[G.diveIndex] = result;
  G.lastResult = result;
  G.unlocked = Math.max(G.unlocked, Math.min(DIVES.length, G.diveIndex + 2));
  G.screen = G.diveIndex >= DIVES.length - 1 ? 'expedition' : 'diveComplete';
  sfx.fanfare();
}

function failDive() {
  G.lastResult = {
    dive: G.diveIndex,
    stars: 0,
    score: G.diveScore,
    timeBonus: 0,
    oxygenLeft: 0,
    mistakes: G.mistakes,
    found: G.found.size,
    total: currentDive().diffs.length,
  };
  G.screen = 'diveFailed';
  sfx.alarm();
}

export function accuracy() {
  if (!G.totalClicks) return 100;
  return Math.round((G.totalFinds / G.totalClicks) * 100);
}

export function expeditionGrade() {
  const stars = G.results.reduce((sum, r) => sum + (r ? r.stars : 0), 0);
  if (stars >= 16 && accuracy() >= 85) return 'S';
  if (stars >= 13) return 'A';
  if (stars >= 9) return 'B';
  return 'C';
}

// Advance clocks. Called every frame with real dt; frozen staging skips
// oxygen drain but still lets one render happen at the staged instant.
export function tick(dt) {
  if (G.frozen) return;
  G.time += dt;
  for (const e of G.effects) e.age += dt;
  G.effects = G.effects.filter((e) => e.age < e.ttl);
  for (const f of G.floaters) f.age += dt;
  G.floaters = G.floaters.filter((f) => f.age < 1.5);
  if (G.hintGlow) {
    G.hintGlow.age += dt;
    if (G.hintGlow.age >= G.hintGlow.ttl) G.hintGlow = null;
  }
  G.vignette = Math.max(0, G.vignette - dt * 1.6);
  G.shake = Math.max(0, G.shake - dt * 3.2);
  if (G.screen !== 'playing' || G.paused || G.helpOpen) return;
  const drain = G.blinking ? 3 : 1;
  G.oxygen -= dt * drain;
  if (G.oxygen <= 20 && G.oxygen > 0) {
    G.vignette = Math.max(G.vignette, 0.35 + Math.sin(G.time * 6) * 0.2);
    if (Math.floor(G.oxygen) !== Math.floor(G.oxygen + dt * drain)) sfx.tick();
  }
  if (G.oxygen <= 0) {
    G.oxygen = 0;
    failDive();
  }
}
