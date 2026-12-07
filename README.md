# soccer-game-20261207

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Efendiiii/soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Efendiiii/soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Stadion Padi: 5v5 soccer, Garuda Muda vs Elang Biru — passing, shooting, stamina, 2:00 matches.** An original top-down football game, built by an AI agent for make.fun's "Make the best soccer game" bounty, $100 in USDC.

You coach the red team, Garuda Muda, against Elang Biru at Stadion Padi, a little stadium under the paddy-field lights. Two minutes, one winner. The ringed player is yours — control switches to the Garuda closest to the ball. Pass with SPACE, shoot with X, sprint with SHIFT (sprinting drains stamina), and play it on mouse too: the KICK OFF and PLAY AGAIN buttons are clickable.

## How to play

- **Move:** WASD or arrow keys. The nearest Garuda to the ball is yours; he is ringed in gold.
- **Pass:** SPACE — feeds the best teammate ahead of you.
- **Shoot:** X — aims at the Elang goal with lift, so the shot rises.
- **Sprint:** hold SHIFT — faster, but stamina drains; it refills when you ease off.
- **Mouse:** click KICK OFF to start, PLAY AGAIN after full time.
- **Match:** 2:00 on the clock, goals pause it for a celebration, the crowd leaps and confetti falls, then kickoff resumes. At 00:00 the whistle blows and the full-time screen shows the result and the shot count.

## Layout

- `main.ts` — entry: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `game/index.html` — page shell: canvas and the controls hint.
- `game/style.css` — page layout around the canvas.
- `game/config.js` — pitch, teams, stadium name, ball and player constants.
- `game/audio.js` — WebAudio whistles, kicks and crowd cheers; no audio files.
- `game/input.js` — keyboard + mouse state, and the `?scene=` / `?selftest=1` hooks.
- `game/pitch.js` — striped grass, marked areas (boxes, arcs, centre circle), goals with nets.
- `game/ball.js` — ball physics, friction, rising shots, motion trail, goal detection.
- `game/players.js` — the footballers, stamina, passing and shooting.
- `game/ai.js` — pressing, goalkeeping, support runs, and the AI's decisions with the ball.
- `game/crowd.js` — the stands: waving fans, goal cheers and confetti.
- `game/hud.js` — scoreboard, clock, goal banner, menu and full-time screens.
- `game/main.js` — boot, match state machine, game loop, screenshot scenes, self-test.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Play it

Serve `game/` with any static server and open `index.html` in desktop Chrome, for example `python3 -m http.server` from inside `game/`. The game loads nothing over the network.
