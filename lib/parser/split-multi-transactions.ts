import { extractAmount } from "./extract-amount";

export function splitMultiTransactions(message: string): string[] {
  const primary = message
    .split(/[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const part of primary) {
    if (/\s+dan\s+/i.test(part)) {
      const subParts = part.split(/\s+dan\s+/i).map((s) => s.trim());
      if (
        subParts.length >= 2 &&
        subParts.every((p) => extractAmount(p) !== null)
      ) {
        chunks.push(...subParts);
        continue;
      }
    }
    chunks.push(part);
  }
  return chunks.slice(0, 5);
}
