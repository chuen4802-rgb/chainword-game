# Chainword — a 90-second word game with one twist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chuen4802-rgb/chainword-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chuen4802-rgb/chainword-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Chainword is a fast word hunt on a 5×5 letter board. Tap letters that touch —
up, down, sideways or diagonal — to spell words of 3 or more letters. The
catch: every word after your first must **start with the last letter of the
word before it**. Keep the chain alive and your multiplier climbs: x2, x3, x4…

```
CHAIN → NET → TUNE → …
```

## How a round plays

1. Tap touching letters to spell a word, then press Submit (or Enter).
2. Real words score their length squared, times the chain multiplier.
3. The next word must begin with the letter the chain demands — the board
   lights those letters green so you always know where to start.
4. A word you already found is refused, and so is a word that breaks the
   chain. You have 90 seconds; find as many chained words as you can.

## Feel

- **Instant feedback, Wordle-style:** tiles change colour the moment you tap
  them — green marks the chain's next starting letter, amber marks your
  word in progress, deep orange marks the newest letter.
- **A small celebration when points land:** the tiles hop once and the score
  number pops, so a good word feels good.
- **Time you can feel:** a thin time bar drains beside the countdown and
  turns red in the last 15 seconds.
- **A warm, calm table:** soft amber gradient background, chunky wooden
  tiles, generous whitespace. The layout never moves, so you know where
  everything is from the first second.

## Play it

No build step, no network, no account. Serve the `game/` folder with any
static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Or open `game/index.html` straight from disk — the page works from `file://`
too (the game script is a classic script, not a module import).

## Screenshots

The three images in `screenshots/` are real renders of this exact code,
taken in headless Chromium at 1280×800 with `?seed=1`:

- `shot-start.png` — the title screen (`?shot=start&seed=1`)
- `shot-play.png` — a round in progress, three words chained (`?shot=play&seed=1`)
- `shot-end.png` — the end-of-round score card (`?shot=end&seed=1`)

The `?shot=` states are built into `game/src/main.js` so every render of the
same URL looks the same. `shots.json` lists the same three shots.

## What is inside

- `game/index.html` — the page; `game/style.css` — all the visuals
- `game/src/game.js` — the rules (chain, scoring, timer)
- `game/src/grid.js` — the seeded 5×5 board (mulberry32, same seed, same board)
- `game/src/words.js` — the 2,359-word list used to check submissions
- `game/src/render.js` — draws the board, the panel and the feedback
- `game/src/main.js` — wires input, timer and the three screenshot states
- `main.ts` — builds `dossier.json` from `game/` + `screenshots/` (make.fun kit)

## Checks run

- Game logic: 11/11 checks pass (deterministic board, adjacency, chain rule,
  duplicate guard, short-word and non-adjacent rejection, 90-second timer,
  word-list lookup) — re-run in the session that prepared this entry.
- Dossier: `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0 and writes
  `dossier.json` with the three screenshots.

## Licence

MIT — see `LICENSE`.
