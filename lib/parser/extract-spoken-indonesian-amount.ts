import { parseIndonesianNumberWordsSegment } from "./parse-indonesian-number-words-segment";

export function extractSpokenIndonesianAmount(
  text: string,
): { amount: number; matched: string } | null {
  const slangPatterns: Array<{ regex: RegExp; amount: number }> = [
    { regex: /\bseceng\b/i, amount: 1_000 },
    { regex: /\bgoceng\b/i, amount: 5_000 },
    { regex: /\bceban\b/i, amount: 10_000 },
    { regex: /\bgoban\b/i, amount: 50_000 },
    { regex: /\bgocap\s*(?:ribu|rb)?\b/i, amount: 50_000 },
  ];

  for (const { regex, amount } of slangPatterns) {
    const m = text.match(regex);
    if (m?.[0]) {
      return { amount, matched: m[0] };
    }
  }

  const wordToken =
    "(?:nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus|seribu|ribu|sejuta|juta|setengah)";
  const phraseRegex = new RegExp(`\\b(${wordToken}(?:\\s+${wordToken})*)\\b`, "gi");

  let best: { amount: number; matched: string } | null = null;
  let match: RegExpExecArray | null;

  while ((match = phraseRegex.exec(text)) !== null) {
    const phrase = match[1] ?? "";
    const words = phrase.toLowerCase().split(/\s+/).filter(Boolean);
    const hasMultiplier = words.some((w) =>
      ["seribu", "ribu", "sejuta", "juta", "ratus", "seratus"].includes(w),
    );
    if (!hasMultiplier) continue;

    const amount = parseIndonesianNumberWordsSegment(words);
    if (amount >= 500 && (!best || amount > best.amount)) {
      best = { amount, matched: phrase };
    }
  }

  return best;
}
