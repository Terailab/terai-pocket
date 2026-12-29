import { z } from "zod";
import {
  PaymentMethodSchema,
  TransactionCategorySchema,
  TransactionTypeSchema,
} from "./transaction-schema";

export const PendingDraftRefSchema = z.object({
  id: z.string(),
  type: TransactionTypeSchema,
  amount: z.number().nonnegative(),
  category: TransactionCategorySchema,
  paymentMethod: PaymentMethodSchema,
  note: z.string(),
  occurredAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type PendingDraftRef = z.infer<typeof PendingDraftRefSchema>;
