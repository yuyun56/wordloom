// WORDLOOM board: a 7x7 grid of letters, adjacency (8 directions), and the
// word search used by the Hint button and by the screenshot demo states.
'use strict';

const ROWS = 7;
const COLS = 7;

function indexOf(r, c) { return r * COLS + c; }
function rowOf(i) { return Math.floor(i / COLS); }
function colOf(i) { return i % COLS; }

function neighbors(i) {
  const r = rowOf(i), c = colOf(i), out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) out.push(indexOf(nr, nc));
    }
  }
  return out;
}

function adjacent(a, b) {
  return Math.abs(rowOf(a) - rowOf(b)) <= 1 && Math.abs(colOf(a) - colOf(b)) <= 1 && a !== b;
}

function buildBoard(rng) {
  const letters = [];
  for (let i = 0; i < ROWS * COLS; i++) {
    letters.push(rng.pick(LETTER_BAG));
  }
  return { letters };
}

function pathWord(board, path) {
  return path.map((i) => board.letters[i]).join('');
}

// Depth-first search for a playable word on the board. When woven is
// non-empty the path must cross at least one woven tile (the weave rule),
// and it may not reuse a word already played. Returns a path of tile
// indexes, or null. The search is bounded so it stays fast in the browser.
function findWordPath(board, woven, usedWords, rng, minLen) {
  const min = minLen || 3;
  const order = [];
  for (let i = 0; i < ROWS * COLS; i++) order.push(i);
  // Shuffle start tiles so hints and demos vary.
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    const t = order[i]; order[i] = order[j]; order[j] = t;
  }
  let best = null;
  const visited = new Set();
  const path = [];
  function dfs(crossed) {
    if (path.length >= min) {
      const word = pathWord(board, path).toLowerCase();
      if (WORDS.has(word) && !usedWords.has(word) && (woven.size === 0 || crossed > 0)) {
        if (!best || path.length > best.length) best = path.slice();
        if (best && best.length >= 7) return true;
      }
    }
    if (path.length >= 7) return false;
    const last = path[path.length - 1];
    const nexts = neighbors(last);
    for (let k = nexts.length - 1; k >= 0; k--) {
      const n = nexts[k];
      if (visited.has(n)) continue;
      visited.add(n);
      path.push(n);
      if (dfs(crossed + (woven.has(n) ? 1 : 0))) return true;
      path.pop();
      visited.delete(n);
    }
    return false;
  }
  for (const start of order) {
    visited.clear();
    path.length = 0;
    visited.add(start);
    path.push(start);
    if (dfs(woven.has(start) ? 1 : 0)) break;
    if (best && best.length >= 6) break;
  }
  return best;
}

// True when the board holds at least one playable word (used to avoid a
// dead board after a shuffle).
function boardHasWord(board, woven, usedWords, rng) {
  return findWordPath(board, woven, usedWords, rng, 3) !== null;
}

if (typeof module !== 'undefined') {
  module.exports = { ROWS, COLS, indexOf, rowOf, colOf, neighbors, adjacent, buildBoard, pathWord, findWordPath, boardHasWord };
}
