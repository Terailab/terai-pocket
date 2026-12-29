import { extractSpokenIndonesianAmount } from "./extract-spoken-indonesian-amount";
import { parseIndonesianNumberToken } from "./parse-indonesian-number-token";

export function extractAmount(
  text: string,
): { amount: number; matched: string } | null {
  const regex =
    /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d{1,3})?)\s*(juta|jt|ribu|rb|k)?\b/gi;

  let best: { amount: number; matched: string; score: number } | null = null;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawNum = match[1] ?? "";
    const unit = match[2] ?? "";
    const fullMatch = match[0] ?? "";
    const value = parseIndonesianNumberToken(rawNum, unit);
    if (value <= 0) continue;

    const hasRp = /rp/i.test(fullMatch);
    if (!unit && !hasRp && value < 500) continue;

    const score = (unit ? 3 : 0) + (hasRp ? 3 : 0) + (value >= 1000 ? 1 : 0);
    if (
      !best ||
      score > best.score ||
      (score === best.score && value > best.amount)
    ) {
      best = { amount: value, matched: fullMatch, score };
    }
  }

  if (best) {
    return { amount: best.amount, matched: best.matched };
  }

  return extractSpokenIndonesianAmount(text);
}
