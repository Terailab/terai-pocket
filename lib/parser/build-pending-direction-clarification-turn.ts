import type { ChatTurn, PendingDraftRef } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";

export function buildPendingDirectionClarificationTurn(
  pendingDraft: PendingDraftRef,
): ChatTurn {
  const clarificationQuestion = `Nominal untuk "${pendingDraft.note}" berapa rupiah?`;
  return {
    intent: "clarify_transaction",
    reply: `Oke, untuk **"${pendingDraft.note}"** nominalnya berapa rupiah?`,
    transactions: [],
    clarificationQuestion,
    suggestedFollowUps: [FOLLOW_UP_TEMPLATES.fillAmount.label],
    providerUsed: "rule-based",
  };
}
