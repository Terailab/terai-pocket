export const LOCKED_CHART_COLORS = {
  periwinkle: "#94A8F8",
  lavender: "#C5B4F5",
  golden: "#F9C35C",
} as const;

const LOCKED_SERIES_COLORS = [
  LOCKED_CHART_COLORS.periwinkle,
  LOCKED_CHART_COLORS.lavender,
  LOCKED_CHART_COLORS.golden,
] as const;

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function lockedRankColor(rank: number): string {
  const base = LOCKED_SERIES_COLORS[Math.abs(rank) % LOCKED_SERIES_COLORS.length];
  const cycle = Math.floor(Math.abs(rank) / LOCKED_SERIES_COLORS.length);
  if (cycle === 0) return base;
  const alpha = Math.max(0.42, 1 - cycle * 0.22);
  return hexToRgba(base, alpha);
}
