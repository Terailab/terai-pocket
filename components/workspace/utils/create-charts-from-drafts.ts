import type { CustomChartConfig, CustomChartDraft } from "@/lib/schema";

export function createChartsFromDrafts(params: {
  drafts: CustomChartDraft[];
  nowIso: string;
  makeId: (prefix: string) => string;
  createdChartIds: string[];
}): CustomChartConfig[] {
  const { drafts, nowIso, makeId, createdChartIds } = params;
  return drafts.map((draft) => {
    const id = makeId("chart");
    createdChartIds.push(id);
    return {
      ...draft,
      id,
      createdAt: nowIso,
    };
  });
}
