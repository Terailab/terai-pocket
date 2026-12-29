export function inferOccurredAt(text: string, todayIso: string): string {
  const lower = text.toLowerCase();
  const [y, m, d] = todayIso.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);

  if (lower.includes("kemarin lusa")) {
    date.setDate(date.getDate() - 2);
  } else if (lower.includes("kemarin")) {
    date.setDate(date.getDate() - 1);
  } else {
    const daysAgoMatch = lower.match(/(\d+)\s*hari\s*lalu/);
    if (daysAgoMatch) {
      const days = Math.min(30, Number.parseInt(daysAgoMatch[1], 10));
      if (days > 0) date.setDate(date.getDate() - days);
    }
  }

  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}
