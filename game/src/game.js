// game.js — the rules of Chainword, nothing about the screen.
// The twist: every word after the first must START with the last letter of
// the previous word. Keep the chain going and the multiplier grows.
import { CONFIG } from './config.js';
import { hasWord } from './words.js';
import { buildGrid, areAdjacent } from './grid.js';

export function newGame(seed = Math.floor(Math.random() * 1e9)) {
  return {
    seed,
    letters: buildGrid(seed),
    path: [], // cell indexes of the word being spelled, in order
    found: [], // accepted words, in order
    score: 0,
    chain: 0, // current chain length (multiplier = 1 + chain)
    bestChain: 0,
    secondsLeft: CONFIG.roundSeconds,
    phase: 'ready', // ready | playing | over
    message: 'Tap letters to spell your first word.',
    messageKind: 'info',
  };
}

// The letter the next word must start with, or null before the first word.
export function requiredLetter(state) {
  if (state.found.length === 0) return null;
  const last = state.found[state.found.length - 1];
  return last[last.length - 1].toUpperCase();
}

export function currentWord(state) {
  return state.path.map((i) => state.letters[i]).join('');
}

function setMessage(state, text, kind) {
  state.message = text;
  state.messageKind = kind;
}

// Try to add a cell to the word in progress. Returns true if it was added.
export function tapCell(state, index) {
  if (state.phase !== 'playing') return false;
  const path = state.path;
  if (path.length > 0 && path[path.length - 1] === index) {
    path.pop(); // tapping the last cell again undoes it
    return true;
  }
  if (path.includes(index)) return false;
  if (path.length > 0 && !areAdjacent(path[path.length - 1], index)) {
    setMessage(state, 'Letters must touch — pick a neighbour.', 'bad');
    return false;
  }
  path.push(index);
  return true;
}

// Submit the word in progress. Scores it, grows the chain, or explains why not.
export function submitWord(state) {
  if (state.phase !== 'playing') return false;
  const word = currentWord(state).toLowerCase();
  if (word.length < CONFIG.minWordLength) {
    setMessage(state, `"${word.toUpperCase()}" is too short — words need ${CONFIG.minWordLength}+ letters.`, 'bad');
    state.path = [];
    return false;
  }
  const need = requiredLetter(state);
  if (need && word[0].toUpperCase() !== need) {
    setMessage(state, `Chain broken! Your word must start with ${need}.`, 'bad');
    state.path = [];
    return false;
  }
  if (state.found.includes(word)) {
    setMessage(state, `"${word.toUpperCase()}" is already on your list.`, 'bad');
    state.path = [];
    return false;
  }
  if (!hasWord(word)) {
    setMessage(state, `"${word.toUpperCase()}" is not in the word list.`, 'bad');
    state.path = [];
    return false;
  }
  const mult = 1 + state.chain;
  const points = word.length * word.length * mult;
  state.score += points;
  state.chain += 1;
  state.bestChain = Math.max(state.bestChain, state.chain);
  state.found.push(word);
  const next = word[word.length - 1].toUpperCase();
  setMessage(
    state,
    `+${points} for ${word.toUpperCase()}! Chain x${mult} — next word starts with ${next}.`,
    'good',
  );
  state.path = [];
  return true;
}

export function clearPath(state) {
  state.path = [];
}

export function tick(state) {
  if (state.phase !== 'playing') return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.phase = 'over';
    state.path = [];
    setMessage(state, 'Time! That is the round.', 'info');
  }
}
