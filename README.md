# Bathysphere Observatory — 深海观测站

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/gengwong633/bathysphere-observatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/gengwong633/bathysphere-observatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference expedition in a brass-and-glass bathysphere, built for
the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

You are the observer sinking past six deep-sea stations. Each dive shows two
porthole views that should match — the **live feed** on the left and the
**survey plate from an hour ago** on the right. Log every discrepancy before
the oxygen runs out.

## The six dives

| Dive | Station | Depth | Differences |
|------|---------|-------|-------------|
| 1 | Twilight Shelf | −420 m | 5 |
| 2 | Hydrothermal Vents | −980 m | 6 |
| 3 | Sunken Survey Ship | −1,840 m | 7 |
| 4 | Jellyfish Cathedral | −2,600 m | 8 |
| 5 | Observatory Dome | −3,400 m | 9 |
| 6 | Midnight Trench | −5,200 m | 10 |

Differences are designed mutations of one scene description — a porthole gone
dark, a flag changed colour, a jellyfish shrunk, a lure turned teal — hidden
among dozens of creatures, structures and glowing details per panel.

## How to play

- **Click** a difference on either panel; a brass ring stamps both.
- **Oxygen is your clock.** Wrong clicks cost 8 seconds and your streak.
- **Streaks:** finds within 12 seconds chain ×2, then ×3 points.
- **Sonar hint (H):** 3 per dive, a quadrant glow — never the exact spot.
- **Blink-compare:** hold **Shift** to flicker the survey plate over the live
  feed (oxygen drains ×3 while you do).
- **Mirror reticle:** your cursor ghosts onto the other panel.
- Keyboard: arrows/WASD + Enter to mark, **P** pause, **M** mute, **R**
  restart dive, **?** handbook.
- Finish a dive fast and clean for 3 stars; clear all six for an expedition
  grade (S/A/B/C).

Everything is canvas-drawn — no image assets — with synthesized WebAudio sonar
pings, thuds and a soft hull hum. Fully offline static files.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
node main.ts           # hand-in: copies game/ + screenshots/ to /output
                       # (or MAKEFUN_OUTPUT_DIR) and writes dossier.json
```

## Layout

- `game/index.html` — the page (1280×720 canvas)
- `game/src/config.js` — geometry, palette, tuning, seeded RNG
- `game/src/dives.js` — the six scenes as data: elements + mutation sets
- `game/src/paint-creatures.js` — fish, turtle, jelly, anglerfish, …
- `game/src/paint-structures.js` — wreck, dome, vents, coral, ruins, …
- `game/src/render-panels.js` — water, portholes, found rings, hint glow
- `game/src/render-hud.js` — console HUD and every overlay screen
- `game/src/state.js` — rules: finds, streaks, oxygen, hints, stars
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — synthesized sound
- `game/src/shots.js` — staged screenshot states (`#shot1`..`#shot4`)
- `game/src/main.js` — boot and frame loop
- `main.ts` / `serve.ts` — hand-in program and local server
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. Original art, names and sounds.
