// WORDLOOM rules, pure logic with no DOM: the state machine, the weave
// rule, scoring, timer, levels, shuffle, hint, and the demo states the
// screenshots are taken from (they play through this same code).
'use strict';

const START_SECONDS = 120;
const BASE_POINTS = { 3: 10, 4: 20, 5: 35, 6: 55, 7: 80 };
const MAX_SHUFFLES = 3;
const MAX_HINTS = 3;

function basePoints(len) {
  if (len <= 3) return BASE_POINTS[3];
  if (len >= 7) return BASE_POINTS[7];
  return BASE_POINTS[len];
}

function newGame(seed) {
  const rng = makeRng(seed);
  let board = buildBoard(rng);
  // Never start on a dead board.
  let guard = 0;
  while (!boardHasWord(board, new Set(), new Set(), rng) && guard++ < 20) {
    board = buildBoard(rng);
  }
  return {
    seed,
    rng,
    board,
    woven: new Set(),
    usedWords: new Set(),
    path: [],
    words: [], // { word, points, crossed }
    score: 0,
    streak: 0,
    bestStreak: 0,
    level: 1,
    timeLeft: START_SECONDS,
    shufflesLeft: MAX_SHUFFLES,
    hintsLeft: MAX_HINTS,
    status: 'start', // start | playing | over
    message: '',
    messageKind: '',
    lastWord: null,
    hintPath: [],
  };
}

function startGame(state) {
  state.status = 'playing';
  state.message = 'Trace a word of 3+ letters. First word goes anywhere!';
  state.messageKind = 'info';
}

// A tile may join the path when it is adjacent to the last tile and not
// already in the path. Clicking the last tile again removes it.
function toggleTile(state, idx) {
  if (state.status !== 'playing') return;
  state.hintPath = [];
  const path = state.path;
  const at = path.indexOf(idx);
  if (at === path.length - 1) {
    path.pop();
    return;
  }
  if (at !== -1) return;
  if (path.length === 0 || adjacent(path[path.length - 1], idx)) {
    path.push(idx);
  }
}

function currentWord(state) {
  return pathWord(state.board, state.path);
}

// Submit the traced path. Returns { ok, reason, word, points }.
function submitPath(state) {
  if (state.status !== 'playing') return { ok: false, reason: 'not-playing' };
  const path = state.path.slice();
  state.path = [];
  if (path.length < 3) {
    state.streak = 0;
    state.message = 'Too short — words need at least 3 letters.';
    state.messageKind = 'bad';
    return { ok: false, reason: 'short' };
  }
  const word = pathWord(state.board, path).toLowerCase();
  if (!WORDS.has(word)) {
    state.streak = 0;
    state.message = '“' + word.toUpperCase() + '” is not in the word list. Chain broken.';
    state.messageKind = 'bad';
    return { ok: false, reason: 'not-word', word };
  }
  if (state.usedWords.has(word)) {
    state.streak = 0;
    state.message = '“' + word.toUpperCase() + '” is already woven. Find a fresh word.';
    state.messageKind = 'bad';
    return { ok: false, reason: 'repeat', word };
  }
  const crossed = path.filter((i) => state.woven.has(i)).length;
  if (state.words.length > 0 && crossed === 0) {
    state.streak = 0;
    state.message = 'The weave rule: every new word must cross a golden woven tile!';
    state.messageKind = 'bad';
    return { ok: false, reason: 'no-cross', word };
  }
  const streakBonus = 1 + 0.1 * state.streak;
  const points = Math.round((basePoints(word.length) + 5 * crossed) * streakBonus);
  for (const i of path) state.woven.add(i);
  state.usedWords.add(word);
  state.words.push({ word, points, crossed });
  state.lastWord = { word, points, crossed };
  state.score += points;
  state.streak += 1;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  state.message = '“' + word.toUpperCase() + '” woven! +' + points + ' points' +
    (crossed > 0 ? ' (' + crossed + ' crossing' + (crossed > 1 ? 's' : '') + ')' : '') + '.';
  state.messageKind = 'good';
  // Level up every 5 woven words: +15 seconds.
  if (state.words.length % 5 === 0) {
    state.level += 1;
    state.timeLeft += 15;
    state.message += ' Level ' + state.level + ' — +15s!';
  }
  return { ok: true, word, points, crossed };
}

function shuffleBoard(state) {
  if (state.status !== 'playing' || state.shufflesLeft <= 0) return false;
  const rng = state.rng;
  let board = buildBoard(rng);
  let guard = 0;
  while (!boardHasWord(board, state.woven, state.usedWords, rng) && guard++ < 20) {
    board = buildBoard(rng);
  }
  // Woven tiles keep their letters (the fabric stays); only free tiles change.
  const old = state.board.letters;
  for (let i = 0; i < board.letters.length; i++) {
    if (!state.woven.has(i)) board.letters[i] = board.letters[i];
    else board.letters[i] = old[i];
  }
  state.board = board;
  state.path = [];
  state.shufflesLeft -= 1;
  state.message = 'Shuffled! Free tiles re-rolled, your woven fabric stays.';
  state.messageKind = 'info';
  return true;
}

function useHint(state) {
  if (state.status !== 'playing' || state.hintsLeft <= 0) return null;
  const path = findWordPath(state.board, state.woven, state.usedWords, state.rng, 3);
  if (!path) {
    state.message = 'No word found — try a shuffle!';
    state.messageKind = 'bad';
    return null;
  }
  state.hintsLeft -= 1;
  state.hintPath = path;
  state.message = 'Hint: a ' + path.length + '-letter word is glowing. Trace it!';
  state.messageKind = 'info';
  return path;
}

function tick(state, seconds) {
  if (state.status !== 'playing') return;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft <= 0) {
    state.status = 'over';
    state.path = [];
    state.message = 'Time! You wove ' + state.words.length + ' words.';
    state.messageKind = 'info';
  }
}

function bestWord(state) {
  let best = null;
  for (const w of state.words) if (!best || w.points > best.points) best = w;
  return best;
}

// Demo states for screenshots: they play through the real submit path, so
// the screenshots show genuine game states, not mockups.
function demoPlay(seed) {
  const state = newGame(seed);
  startGame(state);
  let guard = 0;
  while (state.words.length < 4 && guard++ < 12) {
    const path = findWordPath(state.board, state.woven, state.usedWords, state.rng, 3);
    if (!path) break;
    state.path = path.slice();
    submitPath(state);
  }
  state.timeLeft = 87;
  state.path = findWordPath(state.board, state.woven, state.usedWords, state.rng, 4) || [];
  state.message = 'Nice — keep weaving! Every new word must cross a golden tile.';
  state.messageKind = 'info';
  return state;
}

function demoEnd(seed) {
  const state = demoPlay(seed);
  let guard = 0;
  while (state.words.length < 9 && guard++ < 20) {
    const path = findWordPath(state.board, state.woven, state.usedWords, state.rng, 3);
    if (!path) break;
    state.path = path.slice();
    submitPath(state);
  }
  state.timeLeft = 0;
  state.status = 'over';
  state.path = [];
  state.message = 'Time! You wove ' + state.words.length + ' words.';
  state.messageKind = 'info';
  return state;
}

if (typeof module !== 'undefined') {
  module.exports = {
    START_SECONDS, BASE_POINTS, MAX_SHUFFLES, MAX_HINTS, basePoints,
    newGame, startGame, toggleTile, currentWord, submitPath, shuffleBoard,
    useHint, tick, bestWord, demoPlay, demoEnd,
  };
}
