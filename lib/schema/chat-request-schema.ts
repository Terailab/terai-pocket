import { z } from "zod";
import { PendingDraftRefSchema } from "./pending-draft-ref-schema";
import { SummarySnapshotSchema } from "./summary-schema";

export const ChatRequestSchema = z.object({
  message: z.string().trim().min(1, "Pesan tidak boleh kosong").max(600),
  selectedMonth: z.string().regex(/^\d{4}-\d{2}$/),
  todayIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pendingDraft: PendingDraftRefSchema.nullable().optional(),
  summarySnapshot: SummarySnapshotSchema,
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;
