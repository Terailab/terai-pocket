import type { CustomChartType } from "@/lib/schema";

export function detectChartType(lower: string): CustomChartType {
  if (/\b(pie|donat|donut|lingkaran|bulat)\b/.test(lower)) {
    return "donut";
  }
  if (/\b(garis|line)\b/.test(lower)) {
    return "line";
  }
  if (/\b(area)\b/.test(lower)) {
    return "area";
  }
  if (/\b(bar|batang|kolom)\b/.test(lower)) {
    return "bar";
  }
  return "bar";
}
