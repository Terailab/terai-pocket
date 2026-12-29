import type { ChatMessage } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildDemoMessages(nowIso: string): ChatMessage[] {
  return [
    {
      id: "welcome-1",
      role: "assistant",
      content:
        "Halo! Cukup ketik pengeluaran atau pemasukanmu dengan bahasa santai, misalnya *\"kopi 24rb qris\"* atau *\"gajian 6,5jt\"*.\n\nSaya sudah siapkan beberapa **contoh catatan bulan ini** supaya kamu bisa langsung mencoba. Ada 1 catatan yang nominalnya belum diisi di tab **Laporan**.",
      timestamp: nowIso,
      intent: "chitchat",
      providerUsed: "rule-based",
      suggestedFollowUps: [
        FOLLOW_UP_TEMPLATES.topSpending.label,
        FOLLOW_UP_TEMPLATES.logExpense.label,
        FOLLOW_UP_TEMPLATES.logIncome.label,
      ],
    },
  ];
}
