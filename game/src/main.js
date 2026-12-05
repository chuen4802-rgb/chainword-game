// main.js — wires the board, the keyboard and the timer together.
// Also serves the three screenshot states the dossier needs:
//   ?shot=start  the title and how-to-play screen
//   ?shot=play   a round in progress, words found, chain running
//   ?shot=end    the end of a round, final score shown
// Every shot state is fixed by ?seed=, so the same URL always shows the same game.
import { CONFIG } from './config.js';
import { newGame, tapCell, submitWord, clearPath, tick } from './game.js';
import { buildBoard, render } from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
let state = newGame(seed);

function beep(freq = 520, ms = 60) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
    o.stop(ctx.currentTime + ms / 1000);
  } catch {
    // Sound is a garnish; a browser without audio still plays.
  }
}

function startRound() {
  state = newGame(Math.floor(Math.random() * 1e9));
  state.phase = 'playing';
  buildBoard(state, onTap);
  render(state);
  beep(660, 80);
}

function onTap(i) {
  if (tapCell(state, i)) {
    beep(440, 40);
    render(state);
  } else {
    render(state);
  }
}

document.getElementById('submit').addEventListener('click', () => {
  if (submitWord(state)) beep(880, 90);
  render(state);
});
document.getElementById('clear').addEventListener('click', () => {
  clearPath(state);
  render(state);
});
document.getElementById('start-btn').addEventListener('click', startRound);
document.getElementById('again-btn').addEventListener('click', startRound);
document.getElementById('how-btn').addEventListener('click', () => {
  state.phase = 'ready';
  render(state);
});

document.addEventListener('keydown', (e) => {
  if (state.phase !== 'playing') {
    if (e.key === 'Enter') startRound();
    return;
  }
  if (e.key === 'Enter') {
    if (submitWord(state)) beep(880, 90);
    render(state);
  } else if (e.key === 'Escape' || e.key === 'Backspace') {
    clearPath(state);
    render(state);
  }
});

setInterval(() => {
  if (state.phase === 'playing') {
    tick(state);
    render(state);
  }
}, 1000);

// ---- screenshot states: a fixed, readable moment of the game ----
function demoState() {
  // A mid-round game: three chained words already found, chain x4.
  const demo = newGame(seed);
  demo.phase = 'playing';
  demo.found = ['chain', 'net', 'tune'];
  demo.score = 25 + 18 + 48; // CHAIN 5^2 x1, NET 3^2 x2, TUNE 4^2 x3
  demo.chain = 3;
  demo.bestChain = 3;
  demo.secondsLeft = 47;
  demo.message = '+48 for TUNE! Chain x3 — next word starts with E.';
  demo.messageKind = 'good';
  demo.path = [];
  return demo;
}

buildBoard(state, onTap);
if (shot === 'play') {
  state = demoState();
  buildBoard(state, onTap);
  // Highlight a live selection so the screenshot shows a word being spelled.
  state.path = [6, 7, 8, 13];
  render(state);
} else if (shot === 'end') {
  state = demoState();
  state.phase = 'over';
  state.secondsLeft = 0;
  state.message = 'Time! That is the round.';
  state.messageKind = 'info';
  buildBoard(state, onTap);
  render(state);
} else {
  // Default and ?shot=start: the title screen with the rules on it.
  state.phase = 'ready';
  render(state);
}
