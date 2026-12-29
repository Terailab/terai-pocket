import { toIsoDate } from "@/lib/finance";

export function daysAgoIso(baseDate: Date, daysAgo: number): string {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
  );
  const minDay = 1;
  const targetDay = Math.max(minDay, d.getDate() - daysAgo);
  d.setDate(targetDay);
  return toIsoDate(d);
}
