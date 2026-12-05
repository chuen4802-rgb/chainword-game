// config.js — the numbers that define one round of Chainword.
export const CONFIG = {
  gridSize: 5, // 5 x 5 letter board
  roundSeconds: 90, // one round lasts 90 seconds
  minWordLength: 3, // words shorter than this never count
  chainBonusStep: 1, // each chained word adds +1 to the multiplier
  // Letter weights, roughly English frequency, so boards feel playable.
  letterBag:
    'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ',
  minVowels: 6, // every board is re-rolled until it has at least this many vowels
};
