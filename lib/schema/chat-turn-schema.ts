import { z } from "zod";
import { CustomChartDraftSchema } from "./chart-schema";
import { ChatIntentSchema } from "./chat-intent-schema";
import { ProviderSchema } from "./provider-schema";
import { TransactionDraftSchema } from "./transaction-schema";

export const ChatTurnSchema = z.object({
  intent: ChatIntentSchema,
  reply: z.string().trim().min(1).max(2000),
  transactions: z.array(TransactionDraftSchema).max(10).default([]),
  chartsToAdd: z.array(CustomChartDraftSchema).max(3).optional(),
  removeChartQuery: z.string().trim().max(80).optional(),
  clarificationQuestion: z.string().trim().max(300).optional(),
  resolvesPendingDraft: z.boolean().optional(),
  adviceTags: z.array(z.string().max(60)).max(5).optional(),
  suggestedFollowUps: z.array(z.string().max(100)).max(3).optional(),
  providerUsed: ProviderSchema.default("rule-based"),
  fallbackReason: z.string().max(240).optional(),
});

export type ChatTurn = z.infer<typeof ChatTurnSchema>;
