import type { CustomChartConfig } from "@/lib/schema";

export function removeChartsByQuery(
  charts: CustomChartConfig[],
  removeChartQuery: string,
): CustomChartConfig[] {
  const query = removeChartQuery.toLowerCase();
  if (query === "__last__") {
    return charts.slice(1);
  }
  return charts.filter(
    (c) =>
      !`${c.title} ${c.subtitle ?? ""} ${c.categoryFilter ?? ""} ${c.metric}`
        .toLowerCase()
        .includes(query),
  );
}
