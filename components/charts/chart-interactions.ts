import type { MouseHandlerDataParam } from "recharts";
import type { CustomChartDatum } from "@/lib/charts";

export function resolveChartDatum(
  state: MouseHandlerDataParam,
  data: CustomChartDatum[],
): CustomChartDatum | undefined {
  const rawIndex = state.activeTooltipIndex ?? state.activeIndex;
  if (typeof rawIndex === "number" && Number.isInteger(rawIndex)) {
    return data[rawIndex];
  }
  if (typeof rawIndex === "string" && rawIndex.trim() !== "") {
    const parsed = Number(rawIndex);
    if (Number.isInteger(parsed)) return data[parsed];
  }
  if (state.activeLabel !== undefined) {
    return data.find((item) => item.name === String(state.activeLabel));
  }
  return undefined;
}

export function formatChartAxisLabel(name: string, index: number): string {
  if (/^\d+$/.test(name)) return name;
  const week = name.match(/^Minggu\s+(\d+)$/);
  if (week) return `M${week[1]}`;
  if (name.startsWith("Tgl ")) return name.replace("Tgl ", "");
  if (name.length <= 4) return name;
  return String(index + 1);
}
