import { z } from "zod";
import { ChatAttachmentSchema } from "./chat-attachment-schema";
import { ChatIntentSchema } from "./chat-intent-schema";
import { ProviderSchema } from "./provider-schema";

export const ChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  timestamp: z.string(),
  attachments: z.array(ChatAttachmentSchema).max(4).optional(),
  intent: ChatIntentSchema.optional(),
  providerUsed: ProviderSchema.optional(),
  fallbackReason: z.string().optional(),
  undoTransactionIds: z.array(z.string()).optional(),
  undoChartIds: z.array(z.string()).optional(),
  undone: z.boolean().optional(),
  draftTransactionIds: z.array(z.string()).optional(),
  suggestedFollowUps: z.array(z.string()).optional(),
  adviceTags: z.array(z.string()).optional(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;
