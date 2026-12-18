function calculateBullsAndCows(secret, guess) {
  if (typeof secret !== "string" || typeof guess !== "string") {
    throw new TypeError("Secret and guess must be strings");
  }

  const normalizedSecret = secret.trim();
  const normalizedGuess = guess.trim();

  if (!/^\d{4}$/.test(normalizedSecret) || !/^\d{4}$/.test(normalizedGuess)) {
    throw new Error("Secret and guess must be 4-digit strings");
  }

  let bulls = 0;
  let cows = 0;

  const secretCounts = new Map();
  const guessCounts = new Map();

  for (let i = 0; i < 4; i++) {
    if (normalizedSecret[i] === normalizedGuess[i]) {
      bulls++;
    } else {
      const sChar = normalizedSecret[i];
      const gChar = normalizedGuess[i];
      secretCounts.set(sChar, (secretCounts.get(sChar) || 0) + 1);
      guessCounts.set(gChar, (guessCounts.get(gChar) || 0) + 1);
    }
  }

  for (const [digit, gCount] of guessCounts.entries()) {
    const sCount = secretCounts.get(digit) || 0;
    cows += Math.min(sCount, gCount);
  }

  return { bulls, cows };
}

module.exports = { calculateBullsAndCows };
