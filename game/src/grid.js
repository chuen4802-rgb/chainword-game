// grid.js — builds a seeded 5x5 letter board and answers adjacency questions.
// Deterministic: the same seed always makes the same board, so a screenshot
// URL (?shot=play&seed=1) always shows the same game.
import { CONFIG } from './config.js';

// mulberry32: a tiny seeded random number generator.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGrid(seed) {
  const rng = makeRng(seed);
  const bag = CONFIG.letterBag;
  let letters;
  do {
    letters = Array.from({ length: CONFIG.gridSize * CONFIG.gridSize }, () =>
      bag[Math.floor(rng() * bag.length)],
    );
  } while (letters.filter((c) => 'AEIOU'.includes(c)).length < CONFIG.minVowels);
  return letters;
}

// Are two cells neighbours? Diagonals count, the same cell twice does not.
export function areAdjacent(a, b, size = CONFIG.gridSize) {
  const ax = a % size;
  const ay = Math.floor(a / size);
  const bx = b % size;
  const by = Math.floor(b / size);
  return Math.abs(ax - bx) <= 1 && Math.abs(ay - by) <= 1 && a !== b;
}
