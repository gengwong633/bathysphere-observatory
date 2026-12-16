// dives.js — the six dive scenes as data.
// Each dive is ONE element list drawn twice: the left panel is the live
// feed, the right panel is the survey plate with the dive's mutation set
// applied. A difference names an element and the props that change on the
// right, so a difference can never drift away from its artwork.
//
// Element fields: id, type (painter name), x/y in panel space, s scale,
// flip (facing), c / c2 colours, plus painter-specific props (lit, on,
// stripes, spots, glow...). `only:'right'` = absent from the live feed.

function el(id, type, x, y, s, props) {
  return Object.assign({ id, type, x, y, s: s || 1 }, props || {});
}
function diff(elementId, set, label, at) {
  // `at` overrides the click/marker centre when the changed detail sits
  // away from the element's origin (a mast flag, a beacon, a lure).
  return { el: elementId, set, label, at: at || null };
}

export const DIVES = [
  {
    name: 'TWILIGHT SHELF', depth: 420, oxygen: 150, seed: 1103,
    palette: { top: '#2e7fa8', mid: '#175d84', bottom: '#0b3d5c', ray: 0.20, far: '#124e70', ground: '#8a7a52', groundDark: '#5d5136' },
    elements: [
      el('whale', 'whaleSilhouette', 430, 78, 1.15, { c: '#0f4a6b' }),
      el('ray1', 'ray', 150, 120, 1.1, { c: '#3d6e8c', c2: '#cfe8f2' }),
      el('turtle', 'turtle', 330, 205, 1.25, { c: '#4d8f5f', c2: '#d9c98a' }),
      el('fishA', 'fish', 95, 215, 0.9, { c: '#ffb347', stripes: 3 }),
      el('fishB', 'fish', 175, 255, 0.8, { c: '#ff7e5f', flip: true }),
      el('fishC', 'fish', 470, 190, 0.85, { c: '#ffd23f' }),
      el('fishD', 'fish', 520, 260, 0.75, { c: '#4ecdc4', flip: true, stripes: 2 }),
      el('fishE', 'fish', 255, 140, 0.7, { c: '#f7f7f7', c2: '#ff5a4e' }),
      el('seahorse', 'seahorse', 540, 360, 1.0, { c: '#f2c14e' }),
      el('coralL', 'coral', 70, 430, 1.3, { c: '#ff6b9d', c2: '#ffb3c9' }),
      el('coralM', 'coral', 300, 448, 1.0, { c: '#ff8c42', c2: '#ffd23f' }),
      el('coralR', 'coral', 505, 438, 1.15, { c: '#c77dff', c2: '#e0aaff' }),
      el('anemone', 'anemone', 195, 452, 1.0, { c: '#3fe8c9', c2: '#b8fff1' }),
      el('star1', 'starfish', 140, 468, 0.9, { c: '#ff9f1c', spots: true }),
      el('star2', 'starfish', 420, 466, 0.8, { c: '#ef476f', spots: true }),
      el('kelpL', 'kelp', 28, 486, 1.2, { c: '#2e7d5b' }),
      el('kelpR', 'kelp', 572, 486, 1.05, { c: '#35916a', flip: true }),
      el('shell', 'shell', 360, 470, 0.9, { c: '#f4e1c1', c2: '#e5989b' }),
      el('crab', 'crab', 250, 462, 0.85, { c: '#e4572e' }),
      el('bubbles', 'bubbleVent', 455, 470, 1.0, { count: 7 }),
      el('rockL', 'rock', 105, 478, 1.1, { c: '#4a5d68' }),
      el('rockR', 'rock', 545, 482, 0.9, { c: '#546873' }),
    ],
    diffs: [
      diff('turtle', { c: '#7d5ba6' }, 'The turtle changed colour'),
      diff('fishC', { hide: true }, 'A yellow fish vanished'),
      diff('star1', { spots: false }, 'The starfish lost its spots'),
      diff('bubbles', { count: 3 }, 'The bubble vent slowed', [455, 395]),
      diff('seahorse', { flip: true }, 'The seahorse turned around'),
    ],
  },
  {
    name: 'HYDROTHERMAL VENTS', depth: 980, oxygen: 155, seed: 2207,
    palette: { top: '#16456b', mid: '#0d3355', bottom: '#06203a', ray: 0.10, far: '#0a2c47', ground: '#3d3a38', groundDark: '#232120' },
    elements: [
      el('ventL', 'vent', 110, 486, 1.5, { c: '#2b2b2e', glow: '#ff7b33' }),
      el('ventM', 'vent', 320, 486, 1.15, { c: '#333338', glow: '#ffa53f' }),
      el('ventR', 'vent', 520, 486, 1.35, { c: '#26262b', glow: '#ff5a2e' }),
      el('wormsL', 'tubeWorms', 205, 470, 1.1, { c: '#f2f2f2', c2: '#e63946' }),
      el('wormsR', 'tubeWorms', 430, 474, 0.95, { c: '#e8e8e8', c2: '#d90429' }),
      el('crabA', 'crab', 165, 458, 1.0, { c: '#f4f1de' }),
      el('crabB', 'crab', 395, 464, 0.85, { c: '#e07a5f', flip: true }),
      el('crabC', 'crab', 555, 452, 0.75, { c: '#f2cc8f' }),
      el('eel', 'eel', 250, 300, 1.2, { c: '#81b29a', c2: '#f2cc8f' }),
      el('fishA', 'fish', 90, 180, 0.85, { c: '#a8dadc' }),
      el('fishB', 'fish', 480, 150, 0.8, { c: '#f1fa8c', flip: true, stripes: 2 }),
      el('fishC', 'fish', 380, 230, 0.7, { c: '#ffb4a2' }),
      el('squid', 'squid', 150, 95, 1.0, { c: '#e5989b', c2: '#ffb4a2' }),
      el('jelly', 'jelly', 520, 90, 0.95, { c: '#90e0ef', glow: true }),
      el('crystalL', 'crystal', 60, 468, 1.0, { c: '#ffd60a' }),
      el('crystalM', 'crystal', 285, 476, 0.8, { c: '#ffc300', only: 'right' }),
      el('anemone', 'anemone', 470, 466, 0.9, { c: '#ff8fa3', c2: '#ffc2d1' }),
      el('rockL', 'rock', 230, 482, 1.2, { c: '#3a3f44' }),
      el('rockR', 'rock', 350, 484, 0.9, { c: '#43484e' }),
      el('shell', 'shell', 120, 474, 0.8, { c: '#e9d8a6', c2: '#ca6702' }),
      el('bubbles', 'bubbleVent', 320, 400, 0.9, { count: 6 }),
    ],
    diffs: [
      diff('ventM', { glow: '#3fe8c9' }, 'The middle vent burns teal', [320, 348]),
      diff('crabB', { hide: true }, 'A crab scuttled off'),
      diff('fishB', { stripes: 0 }, 'The striped fish lost its stripes'),
      diff('wormsL', { c2: '#3fe8c9' }, 'Tube-worm plumes turned teal', [205, 428]),
      diff('squid', { s: 0.68 }, 'The squid shrank'),
      diff('crystalM', { only: null, hide: false }, 'A crystal grew'),
    ],
  },
  {
    name: 'SUNKEN SURVEY SHIP', depth: 1840, oxygen: 170, seed: 3311,
    palette: { top: '#123f63', mid: '#0b2f4e', bottom: '#051e35', ray: 0.07, far: '#082741', ground: '#4c463c', groundDark: '#2e2a23' },
    elements: [
      el('hull', 'shipHull', 298, 392, 1.0, { c: '#5d4037', c2: '#3e2723' }),
      el('mast', 'mast', 300, 392, 1.0, { c: '#4e342e', flag: '#c62828' }),
      el('portholes', 'portholeRow', 298, 368, 1.0, { lit: 5, total: 6 }),
      el('lantern', 'shipLantern', 478, 300, 1.0, { on: true }),
      el('anchor', 'anchor', 92, 440, 1.1, { c: '#37474f' }),
      el('chest', 'chest', 470, 452, 1.05, { c: '#6d4c41', open: true }),
      el('barrelA', 'barrel', 192, 450, 0.95, { c: '#795548' }),
      el('barrelB', 'barrel', 240, 458, 0.8, { c: '#6d4c41' }),
      el('octopus', 'octopus', 395, 300, 1.05, { c: '#9b5de5', c2: '#c77dff' }),
      el('fishA', 'fish', 105, 150, 0.85, { c: '#ffd23f', stripes: 2 }),
      el('fishB', 'fish', 500, 130, 0.8, { c: '#4ecdc4', flip: true }),
      el('fishC', 'fish', 180, 235, 0.7, { c: '#ff8fa3' }),
      el('turtle', 'turtle', 95, 300, 0.95, { c: '#588157', c2: '#dad7cd' }),
      el('jelly', 'jelly', 540, 215, 0.9, { c: '#f15bb5', glow: true }),
      el('coralL', 'coral', 45, 452, 1.1, { c: '#00bbf9', c2: '#90e0ef' }),
      el('coralR', 'coral', 555, 458, 1.0, { c: '#fee440', c2: '#fff3b0' }),
      el('kelpL', 'kelp', 118, 486, 0.9, { c: '#386641' }),
      el('kelpR', 'kelp', 420, 486, 0.85, { c: '#2d6a4f', flip: true }),
      el('star', 'starfish', 320, 470, 0.9, { c: '#fb8500', spots: true }),
      el('shell', 'shell', 255, 474, 0.85, { c: '#ffe5d9', c2: '#d8bbff' }),
      el('bubbles', 'bubbleVent', 130, 400, 0.9, { count: 6 }),
      el('crab', 'crab', 360, 466, 0.8, { c: '#bc6c25' }),
    ],
    diffs: [
      diff('portholes', { lit: 4 }, 'One porthole went dark'),
      diff('mast', { flag: '#1565c0' }, 'The mast flag changed colour', [322, 148]),
      diff('lantern', { on: false }, 'The stern lantern is out', [450, 292]),
      diff('chest', { open: false }, 'The chest lid closed'),
      diff('octopus', { c: '#00b4d8' }, 'The octopus turned blue'),
      diff('barrelB', { hide: true }, 'A barrel rolled away'),
      diff('fishA', { x: 150 }, 'The striped fish drifted right'),
    ],
  },
  {
    name: 'JELLYFISH CATHEDRAL', depth: 2600, oxygen: 175, seed: 4417,
    palette: { top: '#1b2a5e', mid: '#101f4a', bottom: '#081233', ray: 0.05, far: '#0d1a3f', ground: '#2c2a4a', groundDark: '#1a1830' },
    elements: [
      el('archL', 'ruinArch', 105, 486, 1.25, { c: '#3d405b' }),
      el('archR', 'ruinArch', 495, 486, 1.25, { c: '#43466a', flip: true }),
      el('archM', 'ruinArch', 300, 486, 0.95, { c: '#353856' }),
      el('jellyA', 'jelly', 120, 120, 1.25, { c: '#f15bb5', glow: true }),
      el('jellyB', 'jelly', 265, 85, 1.0, { c: '#00f5d4', glow: true }),
      el('jellyC', 'jelly', 410, 130, 1.15, { c: '#fee440', glow: true }),
      el('jellyD', 'jelly', 520, 80, 0.85, { c: '#9b5de5', glow: true }),
      el('jellyE', 'jelly', 185, 250, 0.9, { c: '#00bbf9', glow: true }),
      el('jellyF', 'jelly', 350, 265, 0.8, { c: '#f15bb5', glow: true }),
      el('jellyG', 'jelly', 475, 300, 0.75, { c: '#00f5d4', glow: true }),
      el('jellyH', 'jelly', 70, 320, 0.7, { c: '#fee440', glow: true }),
      el('squid', 'squid', 300, 190, 0.95, { c: '#e0aaff', c2: '#c77dff' }),
      el('eel', 'eel', 140, 400, 1.0, { c: '#7bdff2', c2: '#eff7f6' }),
      el('fishA', 'fish', 455, 205, 0.75, { c: '#ffd6ff', flip: true }),
      el('fishB', 'fish', 95, 205, 0.7, { c: '#b2f7ef' }),
      el('anemoneL', 'anemone', 205, 462, 1.0, { c: '#f15bb5', c2: '#ffc8dd' }),
      el('anemoneR', 'anemone', 400, 466, 0.9, { c: '#00f5d4', c2: '#b8fff1' }),
      el('crystalL', 'crystal', 55, 470, 1.0, { c: '#c77dff' }),
      el('crystalR', 'crystal', 545, 472, 0.9, { c: '#00bbf9' }),
      el('star', 'starfish', 300, 468, 0.85, { c: '#ff9770', spots: true }),
      el('shell', 'shell', 255, 476, 0.8, { c: '#e2afff', c2: '#9b5de5' }),
      el('bubbles', 'bubbleVent', 505, 430, 0.85, { count: 5 }),
      el('kelpM', 'kelp', 335, 486, 0.85, { c: '#3a506b' }),
    ],
    diffs: [
      diff('jellyC', { c: '#00bbf9' }, 'A golden jelly turned blue'),
      diff('jellyF', { hide: true }, 'A pink jelly drifted away'),
      diff('jellyB', { s: 0.72 }, 'The teal jelly shrank'),
      diff('squid', { c: '#fee440', c2: '#ffd60a' }, 'The squid turned gold'),
      diff('anemoneR', { c: '#fee440' }, 'An anemone turned gold'),
      diff('crystalL', { hide: true }, 'A violet crystal vanished'),
      diff('fishA', { x: 420 }, 'A pale fish drifted left'),
      diff('bubbles', { count: 9 }, 'The bubble vent quickened', [505, 355]),
    ],
  },
  {
    name: 'OBSERVATORY DOME', depth: 3400, oxygen: 185, seed: 5521,
    palette: { top: '#0e2c4c', mid: '#09203a', bottom: '#041426', ray: 0.03, far: '#071b30', ground: '#33383e', groundDark: '#1d2126' },
    elements: [
      el('dome', 'observatoryDome', 250, 430, 1.0, { c: '#8d99ae', lit: true }),
      el('telescope', 'telescope', 430, 360, 1.0, { c: '#c9973f' }),
      el('tower', 'signalTower', 520, 486, 1.1, { c: '#5c6770', on: true }),
      el('lampA', 'domeLamp', 95, 400, 1.0, { on: true }),
      el('lampB', 'domeLamp', 405, 445, 0.9, { on: true }),
      el('gearA', 'gear', 140, 300, 0.9, { c: '#a98467' }),
      el('gearB', 'gear', 185, 345, 0.65, { c: '#7f5539' }),
      el('sub', 'miniSub', 120, 130, 1.05, { c: '#ffb703', light: true }),
      el('fishA', 'fish', 330, 110, 0.8, { c: '#90e0ef', stripes: 2 }),
      el('fishB', 'fish', 470, 175, 0.75, { c: '#ffd60a', flip: true }),
      el('fishC', 'fish', 250, 200, 0.7, { c: '#ff8fa3' }),
      el('jelly', 'jelly', 545, 105, 0.9, { c: '#00f5d4', glow: true }),
      el('octopus', 'octopus', 70, 465, 0.9, { c: '#e07a5f', c2: '#f2cc8f' }),
      el('crab', 'crab', 330, 468, 0.85, { c: '#e63946' }),
      el('coral', 'coral', 480, 462, 0.95, { c: '#4361ee', c2: '#4cc9f0' }),
      el('anemone', 'anemone', 200, 466, 0.9, { c: '#3fe8c9', c2: '#b8fff1' }),
      el('crystal', 'crystal', 565, 470, 0.85, { c: '#ffd60a' }),
      el('barrel', 'barrel', 285, 462, 0.85, { c: '#6d4c41' }),
      el('star', 'starfish', 430, 472, 0.8, { c: '#fb8500', spots: false }),
      el('kelp', 'kelp', 30, 486, 1.0, { c: '#2d6a4f' }),
      el('bubbles', 'bubbleVent', 160, 430, 0.85, { count: 6 }),
      el('shell', 'shell', 520, 476, 0.75, { c: '#ffe5d9', c2: '#e5989b' }),
    ],
    diffs: [
      diff('dome', { lit: false }, 'The dome windows went dark', [250, 438]),
      diff('tower', { on: false }, 'The signal beacon is out', [520, 266]),
      diff('lampA', { on: false }, 'A path lamp went out', [95, 358]),
      diff('sub', { light: false }, 'The mini-sub lamp is off', [178, 136]),
      diff('telescope', { flip: true }, 'The telescope swung around'),
      diff('gearB', { hide: true }, 'A gear is missing'),
      diff('fishA', { stripes: 0 }, 'The blue fish lost its stripes'),
      diff('star', { spots: true }, 'The starfish grew spots'),
      diff('crab', { c: '#4361ee' }, 'The crab turned blue'),
    ],
  },
  {
    name: 'MIDNIGHT TRENCH', depth: 5200, oxygen: 190, seed: 6637,
    palette: { top: '#071a30', mid: '#041222', bottom: '#020a16', ray: 0.0, far: '#051626', ground: '#1c2126', groundDark: '#0d1114' },
    elements: [
      el('anglerA', 'angler', 150, 190, 1.25, { c: '#2b2d42', lure: '#ffe66d' }),
      el('anglerB', 'angler', 460, 140, 1.0, { c: '#353856', lure: '#3fe8c9', flip: true }),
      el('anglerC', 'angler', 330, 320, 0.85, { c: '#23243a', lure: '#f15bb5' }),
      el('ventL', 'vent', 80, 486, 1.3, { c: '#17181c', glow: '#ff7b33' }),
      el('ventR', 'vent', 530, 486, 1.45, { c: '#141519', glow: '#ffa53f' }),
      el('jellyA', 'jelly', 270, 100, 0.95, { c: '#00bbf9', glow: true }),
      el('jellyB', 'jelly', 545, 270, 0.8, { c: '#f15bb5', glow: true }),
      el('jellyC', 'jelly', 70, 330, 0.75, { c: '#00f5d4', glow: true }),
      el('eel', 'eel', 470, 380, 1.05, { c: '#5e60ce', c2: '#b8b8ff', flip: true }),
      el('squid', 'squid', 205, 90, 0.9, { c: '#c77dff', c2: '#e0aaff' }),
      el('fishA', 'fish', 390, 235, 0.7, { c: '#caf0f8', flip: true }),
      el('fishB', 'fish', 115, 430, 0.65, { c: '#ffd6a5' }),
      el('crystalL', 'crystal', 185, 468, 1.05, { c: '#3fe8c9' }),
      el('crystalM', 'crystal', 405, 474, 0.85, { c: '#f15bb5' }),
      el('crystalR', 'crystal', 300, 478, 0.7, { c: '#fee440' }),
      el('worms', 'tubeWorms', 255, 472, 0.95, { c: '#e8e8e8', c2: '#e63946' }),
      el('crab', 'crab', 475, 466, 0.8, { c: '#f4f1de', flip: true }),
      el('anemone', 'anemone', 350, 464, 0.85, { c: '#ff8fa3', c2: '#ffc2d1' }),
      el('star', 'starfish', 140, 472, 0.8, { c: '#ff9770', spots: true }),
      el('rockM', 'rock', 298, 484, 1.15, { c: '#262b31' }),
      el('bubbles', 'bubbleVent', 530, 400, 0.85, { count: 6 }),
      el('shell', 'shell', 445, 478, 0.7, { c: '#e2afff', c2: '#9b5de5' }),
    ],
    diffs: [
      diff('anglerA', { lure: '#3fe8c9' }, 'The big lure changed colour', [225, 132]),
      diff('anglerB', { hide: true }, 'An anglerfish vanished'),
      diff('jellyA', { c: '#fee440' }, 'A blue jelly turned gold'),
      diff('ventR', { glow: '#3fe8c9' }, 'The right vent burns teal', [530, 310]),
      diff('crystalM', { hide: true }, 'A pink crystal vanished'),
      diff('eel', { flip: false }, 'The eel turned around'),
      diff('fishA', { x: 355 }, 'A pale fish drifted left'),
      diff('worms', { c2: '#3fe8c9' }, 'Tube-worm plumes turned teal', [255, 432]),
      diff('star', { spots: false }, 'The starfish lost its spots'),
      diff('bubbles', { count: 2 }, 'The bubble vent slowed', [530, 325]),
    ],
  },
];

// Resolve one panel's element list: left = as authored (minus right-only
// extras), right = authored with each mutation applied to its element.
export function panelElements(dive, side) {
  const byId = new Map(dive.diffs.map((d) => [d.el, d]));
  const out = [];
  for (const base of dive.elements) {
    if (side === 'left') {
      if (base.only === 'right') continue;
      out.push(base);
    } else {
      const d = byId.get(base.id);
      const merged = d ? Object.assign({}, base, d.set) : base;
      if (merged.hide) continue;
      out.push(merged);
    }
  }
  return out;
}

// Where a difference sits, for hit-testing and markers. Position-shift
// differences are centred between the two spots so either panel's click
// lands fairly.
export function diffCentre(dive, d) {
  if (d.at) return { x: d.at[0], y: d.at[1], r: 54 };
  const base = dive.elements.find((e) => e.id === d.el);
  const x = d.set && typeof d.set.x === 'number' ? (base.x + d.set.x) / 2 : base.x;
  const y = d.set && typeof d.set.y === 'number' ? (base.y + d.set.y) / 2 : base.y;
  return { x, y, r: base.r || 54 };
}
