import {
  ChatTurnSchema,
  type ChatTurn,
  type PendingDraftRef,
  type SummarySnapshot,
} from "@/lib/schema";

export async function requestChatTurn(params: {
  message: string;
  selectedMonth: string;
  todayIso: string;
  pendingDraft: PendingDraftRef | null;
  summarySnapshot: SummarySnapshot;
}): Promise<ChatTurn> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  return ChatTurnSchema.parse(json);
}
