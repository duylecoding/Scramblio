export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function shuffleDifferent<T>(
  items: readonly T[],
  keyFn: (item: T) => string,
  rng: () => number = Math.random
): T[] {
  if (items.length <= 1) return [...items];
  const originalSignature = items.map(keyFn).join("");
  const allSame = items.every((item) => keyFn(item) === keyFn(items[0]));
  if (allSame) return [...items];

  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = shuffleArray(items, rng);
    if (candidate.map(keyFn).join("") !== originalSignature) {
      return candidate;
    }
  }
  return [...items.slice(1), items[0]];
}
