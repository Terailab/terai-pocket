import type { ChatTurn } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildRemoveChartTurn(lower: string): ChatTurn {
  const query = lower
    .replace(
      /\b(hapus|hilangkan|buang|tutup|remove|delete|chart|grafik|diagram|visualisasi|di|laporan|yang|dong|ya|aja|tolong)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();

  return {
    intent: "remove_chart",
    reply: query
      ? `Oke, saya hapus chart yang cocok dengan **"${query}"** dari tab Laporan.`
      : "Oke, saya hapus chart tambahan terakhir dari tab Laporan.",
    transactions: [],
    removeChartQuery: query || "__last__",
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.addChart.label,
      FOLLOW_UP_TEMPLATES.topSpending.label,
    ],
    providerUsed: "rule-based",
  };
}
