import { z } from "zod";
import {
  PAYMENT_METHODS,
  TRANSACTION_CATEGORIES,
  TRANSACTION_STATUSES,
  TRANSACTION_TYPES,
} from "./constants";

export const TransactionTypeSchema = z.enum(TRANSACTION_TYPES);
export const TransactionStatusSchema = z.enum(TRANSACTION_STATUSES);
export const TransactionCategorySchema = z.enum(TRANSACTION_CATEGORIES);
export const PaymentMethodSchema = z.enum(PAYMENT_METHODS);

export type TransactionType = z.infer<typeof TransactionTypeSchema>;
export type TransactionStatus = z.infer<typeof TransactionStatusSchema>;
export type TransactionCategory = z.infer<typeof TransactionCategorySchema>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const TransactionDraftSchema = z.object({
  type: TransactionTypeSchema,
  amount: z.preprocess(
    (val) => (val === null || val === undefined ? 0 : val),
    z.number().finite().nonnegative().max(1_000_000_000_000),
  ),
  category: TransactionCategorySchema,
  paymentMethod: PaymentMethodSchema,
  note: z.string().trim().min(1).max(160),
  occurredAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  confidence: z.number().min(0).max(1),
  needsConfirmation: z.boolean(),
});

export type TransactionDraft = z.infer<typeof TransactionDraftSchema>;

export const TransactionSchema = TransactionDraftSchema.extend({
  id: z.string().min(1),
  status: TransactionStatusSchema,
  sourceMessage: z.string().max(400).optional(),
  createdAt: z.string(),
});

export type Transaction = z.infer<typeof TransactionSchema>;
