// render.js — draws the whole screen from the game state. Pure DOM, no canvas.
import { CONFIG } from './config.js';
import { currentWord, requiredLetter } from './game.js';

const $ = (id) => document.getElementById(id);

export function buildBoard(state, onTap) {
  const board = $('board');
  board.innerHTML = '';
  state.letters.forEach((letter, i) => {
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.type = 'button';
    cell.textContent = letter;
    cell.style.setProperty('--i', String(i));
    cell.setAttribute('aria-label', `letter ${letter}`);
    cell.addEventListener('click', () => onTap(i));
    board.appendChild(cell);
  });
}

// Score seen on the last render; a jump means a word just landed.
let prevScore = null;

export function render(state) {
  const word = currentWord(state);
  $('word').textContent = word || '—';
  const need = requiredLetter(state);
  $('need').textContent = need
    ? `Next word must start with ${need}`
    : 'First word: any letters you like';
  $('need').classList.toggle('need-hot', Boolean(need));
  $('score').textContent = String(state.score);
  $('chain').textContent = `x${1 + state.chain}`;
  $('chain').classList.toggle('chain-hot', state.chain >= 2);
  $('chain-fill').style.width = `${Math.min(state.chain, 8) * 12.5}%`;
  const m = Math.floor(state.secondsLeft / 60);
  const s = String(state.secondsLeft % 60).padStart(2, '0');
  $('time').textContent = `${m}:${s}`;
  $('time').classList.toggle('time-low', state.secondsLeft <= 15 && state.phase === 'playing');
  $('time-fill').style.width = `${(state.secondsLeft / CONFIG.roundSeconds) * 100}%`;
  $('time-fill').classList.toggle('time-low', state.secondsLeft <= 15 && state.phase === 'playing');
  $('message').textContent = state.message;
  $('message').className = `message ${state.messageKind}`;
  $('found').innerHTML = state.found.length
    ? state.found.map((w) => `<li>${w.toUpperCase()}</li>`).join('')
    : '<li class="empty">No words yet — find your first one!</li>';
  $('found-count').textContent = String(state.found.length);
  document.querySelectorAll('#board .cell').forEach((cell, i) => {
    cell.classList.toggle('picked', state.path.includes(i));
    cell.classList.toggle('last', state.path[state.path.length - 1] === i);
    cell.classList.toggle(
      'chain-start',
      state.phase === 'playing' && Boolean(need) && state.letters[i] === need && !state.path.includes(i),
    );
  });
  // A score jump means a word just landed: pop the number, hop the tiles.
  if (prevScore !== null && state.score > prevScore) {
    const scoreEl = $('score');
    scoreEl.classList.remove('score-pop');
    void scoreEl.offsetWidth; // restart the animation
    scoreEl.classList.add('score-pop');
    const boardEl = $('board');
    boardEl.classList.remove('celebrate');
    void boardEl.offsetWidth;
    boardEl.classList.add('celebrate');
    setTimeout(() => boardEl.classList.remove('celebrate'), 600);
  }
  prevScore = state.score;
  $('submit').disabled = state.phase !== 'playing' || word.length === 0;
  $('clear').disabled = state.phase !== 'playing' || word.length === 0;
  $('start-overlay').hidden = state.phase !== 'ready';
  $('end-overlay').hidden = state.phase !== 'over';
  if (state.phase === 'over') {
    $('final-score').textContent = String(state.score);
    $('final-words').textContent = String(state.found.length);
    $('final-chain').textContent = String(state.bestChain);
  }
}
