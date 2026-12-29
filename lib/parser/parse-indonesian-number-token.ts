export function parseIndonesianNumberToken(
  rawNum: string,
  unit: string,
): number {
  let normalized = rawNum.trim().toLowerCase();
  const u = unit.trim().toLowerCase();

  if (u) {
    if (normalized.includes(",") && normalized.includes(".")) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else if (normalized.includes(",")) {
      normalized = normalized.replace(",", ".");
    }
    const base = Number.parseFloat(normalized);
    if (!Number.isFinite(base)) return 0;
    if (u === "jt" || u === "juta" || u === "m") {
      return Math.round(base * 1_000_000);
    }
    if (u === "rb" || u === "ribu" || u === "k") {
      return Math.round(base * 1_000);
    }
    return Math.round(base);
  }

  if (/^\d{1,3}(\.\d{3})+$/.test(normalized)) {
    return Number.parseInt(normalized.replace(/\./g, ""), 10);
  }
  if (/^\d{1,3}(,\d{3})+$/.test(normalized)) {
    return Number.parseInt(normalized.replace(/,/g, ""), 10);
  }
  const digitsOnly = normalized.replace(/[.,]/g, "");
  const parsed = Number.parseInt(digitsOnly, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}
