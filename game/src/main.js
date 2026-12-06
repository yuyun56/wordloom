// WORDLOOM boot and input: pointer tracing on the board (drag or tap-tap),
// buttons, the countdown, and the ?shot= start/play/end demo states used
// for the entry's screenshots (same code path as real play).
'use strict';

(function boot() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || '7');
  const shot = params.get('shot') || '';

  let state;
  if (shot === 'play') state = demoPlay(seed);
  else if (shot === 'end') state = demoEnd(seed);
  else state = newGame(seed);

  render(state);

  const board = document.getElementById('board');
  let dragging = false;
  let suppressClick = false;

  function tileFromEvent(e) {
    const t = e.target.closest ? e.target.closest('.tile') : null;
    return t ? Number(t.dataset.index) : null;
  }

  board.addEventListener('pointerdown', (e) => {
    const idx = tileFromEvent(e);
    if (idx === null || state.status !== 'playing') return;
    e.preventDefault();
    dragging = true;
    state.path = [];
    toggleTile(state, idx);
    render(state);
  });

  board.addEventListener('pointerover', (e) => {
    if (!dragging || state.status !== 'playing') return;
    const idx = tileFromEvent(e);
    if (idx === null) return;
    const before = state.path.length;
    toggleTile(state, idx);
    if (state.path.length !== before) render(state);
  });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (state.status !== 'playing') return;
    if (state.path.length > 0) {
      submitPath(state);
      render(state);
      // The click that follows a drag must not re-select the tile.
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 50);
    }
  });

  // Tap-tap mode: a plain click on a tile toggles it in the path; the
  // Submit button (or Enter) sends the word. Dragging always wins when
  // a pointer drag happens.
  board.addEventListener('click', (e) => {
    if (dragging || suppressClick) return;
    const idx = tileFromEvent(e);
    if (idx === null || state.status !== 'playing') return;
    toggleTile(state, idx);
    render(state);
  });

  document.getElementById('btn-start').addEventListener('click', () => {
    startGame(state);
    render(state);
  });
  document.getElementById('btn-submit').addEventListener('click', () => {
    submitPath(state);
    render(state);
  });
  document.getElementById('btn-clear').addEventListener('click', () => {
    state.path = [];
    state.message = '';
    render(state);
  });
  document.getElementById('btn-shuffle').addEventListener('click', () => {
    shuffleBoard(state);
    render(state);
  });
  document.getElementById('btn-hint').addEventListener('click', () => {
    useHint(state);
    render(state);
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    const fresh = newGame((seed + state.words.length + 1) % 100000);
    state.board = fresh.board; state.rng = fresh.rng;
    state.woven = fresh.woven; state.usedWords = fresh.usedWords;
    state.path = []; state.words = []; state.score = 0; state.streak = 0;
    state.bestStreak = 0; state.level = 1; state.timeLeft = START_SECONDS;
    state.shufflesLeft = MAX_SHUFFLES; state.hintsLeft = MAX_HINTS;
    state.status = 'playing'; state.message = 'Fresh board — weave away!';
    state.messageKind = 'info'; state.lastWord = null; state.hintPath = [];
    render(state);
  });
  document.getElementById('btn-howto').addEventListener('click', () => {
    state.status = 'start';
    render(state);
  });

  window.addEventListener('keydown', (e) => {
    if (state.status !== 'playing') return;
    if (e.key === 'Enter') { submitPath(state); render(state); }
    if (e.key === 'Escape') { state.path = []; render(state); }
  });

  // Countdown: 4 ticks a second so the display stays smooth.
  setInterval(() => {
    if (state.status === 'playing') {
      tick(state, 0.25);
      renderHud(state);
      if (state.status === 'over') render(state);
    }
  }, 250);
})();
