export function computeSpikeCap(values: number[]): number {
  const positive = values.filter((value) => value > 0).sort((a, b) => a - b);
  if (positive.length === 0) return 0;
  const median = positive[Math.floor((positive.length - 1) / 2)];
  return Math.max(median * 4, 1);
}
