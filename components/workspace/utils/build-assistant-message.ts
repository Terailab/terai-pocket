import type { ChatMessage, ChatTurn } from "@/lib/schema";
import { DEFAULT_FOLLOW_UPS } from "@/lib/chat/follow-up-prompts";
import { makeId } from "./make-id";

export function buildAssistantMessage(params: {
  parsedTurn: ChatTurn;
  nowIso: string;
  createdIds: string[];
  createdChartIds: string[];
  draftIds: string[];
}): ChatMessage {
  const { parsedTurn, nowIso, createdIds, createdChartIds, draftIds } = params;
  return {
    id: makeId("msg"),
    role: "assistant",
    content: parsedTurn.reply,
    timestamp: nowIso,
    intent: parsedTurn.intent,
    providerUsed: parsedTurn.providerUsed,
    fallbackReason: parsedTurn.fallbackReason,
    undoTransactionIds: createdIds.length > 0 ? createdIds : undefined,
    undoChartIds: createdChartIds.length > 0 ? createdChartIds : undefined,
    draftTransactionIds: draftIds.length > 0 ? draftIds : undefined,
    suggestedFollowUps:
      parsedTurn.suggestedFollowUps && parsedTurn.suggestedFollowUps.length > 0
        ? parsedTurn.suggestedFollowUps
        : DEFAULT_FOLLOW_UPS,
    adviceTags: parsedTurn.adviceTags,
  };
}
