import type { CustomChartConfig } from "@/lib/schema";

export function chartTypeLabel(type: CustomChartConfig["type"]): string {
  switch (type) {
    case "bar":
      return "Batang";
    case "line":
      return "Garis";
    case "area":
      return "Area";
    case "donut":
      return "Donat";
  }
}
