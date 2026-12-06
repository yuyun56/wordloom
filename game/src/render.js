// WORDLOOM rendering: plain DOM, no framework. The board is a grid of
// buttons; woven tiles turn gold, the traced path glows, hints pulse.
'use strict';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function renderBoard(state) {
  const board = document.getElementById('board');
  board.innerHTML = '';
  const inPath = new Set(state.path);
  const hinted = new Set(state.hintPath || []);
  for (let i = 0; i < ROWS * COLS; i++) {
    const tile = el('button', 'tile', state.board.letters[i]);
    tile.type = 'button';
    tile.dataset.index = String(i);
    tile.setAttribute('aria-label', 'Tile ' + state.board.letters[i]);
    if (state.woven.has(i)) tile.classList.add('woven');
    if (inPath.has(i)) tile.classList.add('in-path');
    if (hinted.has(i)) tile.classList.add('hint');
    board.appendChild(tile);
  }
}

function renderHud(state) {
  document.getElementById('score').textContent = String(state.score);
  document.getElementById('timer').textContent = fmtTime(state.timeLeft);
  document.getElementById('timer').classList.toggle('low', state.timeLeft <= 15 && state.status === 'playing');
  document.getElementById('level').textContent = String(state.level);
  document.getElementById('streak').textContent = state.streak > 1 ? 'x' + state.streak + ' streak' : '—';
  document.getElementById('word-count').textContent = String(state.words.length);
  document.getElementById('shuffle-count').textContent = String(state.shufflesLeft);
  document.getElementById('hint-count').textContent = String(state.hintsLeft);
  const current = document.getElementById('current-word');
  const word = currentWord(state);
  current.textContent = word || '— trace letters —';
  current.classList.toggle('empty', !word);
  const msg = document.getElementById('message');
  msg.textContent = state.message || '';
  msg.className = 'message ' + (state.messageKind || '');
}

function renderWordList(state) {
  const list = document.getElementById('word-list');
  list.innerHTML = '';
  if (state.words.length === 0) {
    list.appendChild(el('li', 'empty', 'No words woven yet — your first word goes anywhere.'));
    return;
  }
  const recent = state.words.slice(-8).reverse();
  for (const w of recent) {
    const li = el('li', '', w.word.toUpperCase() + '  +' + w.points);
    if (w.crossed > 0) {
      const tag = el('span', 'cross-tag', ' ✕' + w.crossed);
      li.appendChild(tag);
    }
    list.appendChild(li);
  }
}

function renderEnd(state) {
  const best = bestWord(state);
  document.getElementById('final-score').textContent = String(state.score);
  document.getElementById('final-words').textContent = String(state.words.length);
  document.getElementById('final-best').textContent = best ? best.word.toUpperCase() + ' (+' + best.points + ')' : '—';
  document.getElementById('final-streak').textContent = String(state.bestStreak);
  const list = document.getElementById('final-list');
  list.innerHTML = '';
  for (const w of state.words) {
    list.appendChild(el('li', '', w.word.toUpperCase() + '  +' + w.points));
  }
  if (state.words.length === 0) list.appendChild(el('li', 'empty', 'No words this time.'));
}

function showScreen(state) {
  const start = document.getElementById('screen-start');
  const end = document.getElementById('screen-end');
  if (state.status === 'start') {
    start.classList.remove('hidden');
    end.classList.add('hidden');
  } else if (state.status === 'over') {
    start.classList.add('hidden');
    end.classList.remove('hidden');
    renderEnd(state);
  } else {
    start.classList.add('hidden');
    end.classList.add('hidden');
  }
}

function render(state) {
  renderBoard(state);
  renderHud(state);
  renderWordList(state);
  showScreen(state);
}

if (typeof module !== 'undefined') {
  module.exports = { el, fmtTime, renderBoard, renderHud, renderWordList, renderEnd, showScreen, render };
}
