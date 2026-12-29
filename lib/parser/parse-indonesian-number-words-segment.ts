import { INDONESIAN_WORD_UNITS } from "./indonesian-word-units";

export function parseIndonesianNumberWordsSegment(words: string[]): number {
  let total = 0;
  let current = 0;
  let i = 0;

  while (i < words.length) {
    const w = words[i];
    if (w in INDONESIAN_WORD_UNITS) {
      current += INDONESIAN_WORD_UNITS[w];
    } else if (w === "belas") {
      current = current === 0 ? 10 : current + 10;
    } else if (w === "puluh") {
      current = (current === 0 ? 1 : current) * 10;
    } else if (w === "seratus") {
      current += 100;
    } else if (w === "ratus") {
      current = (current === 0 ? 1 : current) * 100;
    } else if (w === "seribu") {
      total += 1000;
      current = 0;
    } else if (w === "ribu") {
      total += (current === 0 ? 1 : current) * 1000;
      current = 0;
    } else if (w === "sejuta") {
      total += 1_000_000;
      current = 0;
    } else if (w === "juta") {
      total += (current === 0 ? 1 : current) * 1_000_000;
      current = 0;
    } else if (w === "setengah") {
      const next = words[i + 1];
      if (next === "juta") {
        total += current * 1_000_000 + 500_000;
        current = 0;
        i += 1;
      } else if (next === "ribu") {
        total += current * 1000 + 500;
        current = 0;
        i += 1;
      }
    }
    i += 1;
  }

  return total + current;
}
