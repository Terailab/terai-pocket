import type { MouseHandlerDataParam } from "recharts";
import type { DailySeriesPoint } from "@/lib/report";

export function resolveChartClickPoint(
  state: MouseHandlerDataParam,
  dailySeries: DailySeriesPoint[],
): DailySeriesPoint | undefined {
  const rawIndex = state.activeTooltipIndex ?? state.activeIndex;
  if (typeof rawIndex === "number" && Number.isInteger(rawIndex)) {
    return dailySeries[rawIndex];
  }
  if (typeof rawIndex === "string" && rawIndex.trim() !== "") {
    const parsed = Number(rawIndex);
    if (Number.isInteger(parsed)) {
      return dailySeries[parsed];
    }
  }
  if (state.activeLabel !== undefined) {
    return dailySeries.find((point) => point.label === String(state.activeLabel));
  }
  return undefined;
}
