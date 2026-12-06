# wordloom

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yuyun56/wordloom/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yuyun56/wordloom/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**WORDLOOM** — a small, complete word game you play in the browser. Trace words
on a 7×7 letter grid; every word you weave turns its tiles gold, and the
twist is the **weave rule**: from your second word on, every new word must
cross at least one golden tile already in the fabric. Crossings pay +5 each,
unbroken streaks multiply your points, and every 5 words you level up and
gain +15 seconds on the 120-second clock.

## Run it

Serve `game/` with any static HTTP server — the game is plain files, no
build step, no network:

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080
```

## How to play

1. **Trace a word** — drag (or tap) across letters that touch, in any
   direction, even diagonally. Words need 3+ letters and must be in the
   word list.
2. **Weave it** — press Enter or “Weave word”. Its tiles turn gold and stay
   in the fabric.
3. **Cross the thread** — every later word must include at least one golden
   tile. A word that touches nothing woven is refused.
4. **Keep the streak** — valid words in a row multiply points; a miss breaks
   it. Long words pay far more than short ones (7 letters: 80 base points).
5. **Beat the clock** — 120 seconds; every 5 words: level up, +15s. Shuffle
   (3×) re-rolls free tiles, Hint (3×) lights up a playable word.

Controls: mouse or touch to trace · Enter to weave · Esc to clear.

## Layout

- `game/index.html` + `game/style.css` — page and look
- `game/src/words.js` — the word list and letter values
- `game/src/random.js` — seeded RNG (boards are reproducible from a seed)
- `game/src/grid.js` — the 7×7 board, adjacency, word search (Hint)
- `game/src/game.js` — rules, scoring, timer, levels, demo states
- `game/src/render.js` — DOM rendering
- `game/src/main.js` — input wiring and boot
- `main.ts` — the entrypoint: hands `game/` + `screenshots/` in with a dossier
- `screenshots/` — 3 real renders of the game (how-to, mid-game, end)

Screenshot states come from the game itself: `?shot=start`, `?shot=play`
and `?shot=end` (with `&seed=7`) build their states through the real game
code — no mockups.

---

<sub>Entered on [make.fun](https://make.fun/?ref=muko-muka&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
