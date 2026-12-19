export function rollDie(sides, rng = Math.random) {
  if (!Number.isInteger(sides) || sides < 1) throw new RangeError('Invalid die size');
  return Math.floor(rng() * sides) + 1;
}

export function rollDice(count, sides, rng = Math.random) {
  return Array.from({ length: count }, () => rollDie(sides, rng)).reduce((sum, roll) => sum + roll, 0);
}

export function choose(values, rng = Math.random) {
  if (!values.length) throw new RangeError('Cannot choose from an empty table');
  return values[rollDie(values.length, rng) - 1];
}

// Entries are [weight, result]. Weights need not total 100.
export function weighted(entries, rng = Math.random) {
  const sum = entries.reduce((total, [weight]) => total + weight, 0);
  let point = rollDie(sum, rng);
  for (const [weight, result] of entries) {
    point -= weight;
    if (point <= 0) return result;
  }
  throw new RangeError('Invalid weighted table');
}
