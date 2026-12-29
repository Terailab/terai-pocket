import { z } from "zod";
import { ChatMessageSchema } from "./chat-message-schema";
import { CustomChartConfigSchema } from "./chart-schema";
import { TransactionSchema } from "./transaction-schema";

export const StoredAppStateSchema = z.object({
  version: z.literal(1),
  transactions: z.array(TransactionSchema),
  messages: z.array(ChatMessageSchema),
  manualBudgets: z.record(z.string(), z.number().nonnegative()),
  customCharts: z.array(CustomChartConfigSchema).default([]),
});

export type StoredAppState = z.infer<typeof StoredAppStateSchema>;
