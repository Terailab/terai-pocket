import type {
  ChatTurn,
  CustomChartDraft,
  TransactionCategory,
} from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";
import type { ChartSpec } from "./resolve-chart-spec";

export function buildAddChartTurn(
  spec: ChartSpec,
  categoryFilter?: TransactionCategory,
): ChatTurn {
  const chart: CustomChartDraft = {
    title: spec.title,
    subtitle: spec.subtitle,
    chartType: spec.chartType,
    metric: spec.metric,
    ...(categoryFilter ? { categoryFilter } : {}),
    ...(spec.limit ? { limit: spec.limit } : {}),
    color: spec.color,
  };

  const typeWord =
    spec.chartType === "donut"
      ? "donat"
      : spec.chartType === "line"
        ? "garis"
        : spec.chartType === "area"
          ? "area"
          : "batang";

  return {
    intent: "add_chart",
    reply: `Siap! Chart ${typeWord} **"${spec.title}"** sudah saya tambahkan ke tab **Laporan**. Kamu juga bisa ganti model grafiknya langsung di kartu chart.`,
    transactions: [],
    chartsToAdd: [chart],
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.addChart.label,
      FOLLOW_UP_TEMPLATES.monthlySummary.label,
    ],
    providerUsed: "rule-based",
  };
}
