import type { Transaction } from "@/lib/schema";
import { formatRupiah } from "./format-rupiah";

export function detectRecurringHints(expenses: Transaction[]): string[] {
  const noteGroups = new Map<
    string,
    { count: number; total: number; label: string }
  >();

  for (const tx of expenses) {
    if (tx.amount <= 0) continue;
    const tokens = tx.note
      .toLowerCase()
      .replace(
        /\b(qris|cash|tunai|transfer|tf|gopay|ovo|dana|shopeepay|debit|pagi|siang|sore|malam)\b/g,
        "",
      )
      .replace(/[^\p{L}\s]/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) continue;

    const key = tokens.slice(0, 2).join(" ");
    if (key.length < 3) continue;

    const existing = noteGroups.get(key);
    if (existing) {
      existing.count += 1;
      existing.total += tx.amount;
    } else {
      const displayLabel = tokens
        .slice(0, 2)
        .join(" ")
        .replace(/^./, (c) => c.toUpperCase());
      noteGroups.set(key, { count: 1, total: tx.amount, label: displayLabel });
    }
  }

  const hints: string[] = [];
  for (const group of noteGroups.values()) {
    if (group.count >= 2 && group.total >= 30_000) {
      hints.push(
        `"${group.label}" muncul ${group.count}× bulan ini (total ${formatRupiah(group.total)}).`,
      );
    }
  }
  return hints.slice(0, 3);
}
