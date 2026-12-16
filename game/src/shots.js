// shots.js — staged screenshot states (#shot1..#shot4).
// Each shot is built through the game's own code paths: real dives,
// real registerFind calls, a real sonar hint. The clock is then frozen
// so the render is reproducible. Nothing here draws anything itself.

import { G, startDive, registerFind, useHint } from './state.js';

function findChain(indices) {
  // Finds 4s apart chain the streak multiplier, as in real play.
  for (const i of indices) {
    G.time += 4;
    registerFind(i, 0);
  }
  G.effects = [];
}

function settle() {
  G.frozen = true;
  G.effects = [];
}

export function stageShot(name) {
  if (name === 'shot1') {
    // Dive 3 mid-hunt: 3 found, 4 left, healthy oxygen, streak alive.
    G.time = 40;
    startDive(2, true);
    G.score = 2650;
    findChain([0, 1, 4]); // porthole, mast flag, octopus
    G.oxygen = 126;
    G.hover = { side: 0, x: 180, y: 235 };
    G.floaters = G.floaters.slice(-1);
    if (G.floaters[0]) G.floaters[0].age = 0.35;
    settle();
    G.effects = [];
  } else if (name === 'shot2') {
    // Dive 4: sonar hint quadrant glowing, mirror reticle up, ×3 streak.
    G.time = 80;
    startDive(3, true);
    G.score = 4980;
    findChain([0, 4]); // golden jelly, anemone
    G.streak = 3;
    G.oxygen = 141;
    useHint();
    if (G.hintGlow) G.hintGlow.age = 0.9;
    G.hover = { side: 0, x: 185, y: 250 };
    G.floaters = [];
    settle();
  } else if (name === 'shot3') {
    // Dive 6: darkest water, 6 found, oxygen critical, mistakes logged.
    G.time = 130;
    startDive(5, true);
    G.score = 8940;
    findChain([1, 2, 6, 3, 5, 7]);
    G.mistakes = 3;
    G.totalMistakes = 3;
    G.oxygen = 18;
    G.vignette = 0.5;
    G.hover = { side: 1, x: 470, y: 380 };
    G.floaters = [];
    settle();
  } else if (name === 'shot4') {
    // Dive 3 just logged with 3 stars; expedition progress 3 of 6.
    G.time = 60;
    G.results = [
      { dive: 0, stars: 3, score: 2100, timeBonus: 900, oxygenLeft: 90, mistakes: 1, found: 5, total: 5 },
      { dive: 1, stars: 2, score: 2550, timeBonus: 620, oxygenLeft: 62, mistakes: 3, found: 6, total: 6 },
    ];
    G.unlocked = 4;
    startDive(2, true);
    G.score = 4650;
    G.oxygen = 98;
    findChain([0, 1, 2, 3, 4, 5, 6]);
    G.floaters = [];
    settle();
  } else {
    return false;
  }
  return true;
}
