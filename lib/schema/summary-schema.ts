import { z } from "zod";
import { TransactionCategorySchema } from "./transaction-schema";

export const CategoryBreakdownItemSchema = z.object({
  category: TransactionCategorySchema,
  total: z.number().nonnegative(),
  count: z.number().int().nonnegative(),
  sharePercent: z.number().min(0).max(100),
});

export type CategoryBreakdownItem = z.infer<typeof CategoryBreakdownItemSchema>;

export const SummarySnapshotSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/),
  monthLabel: z.string(),
  income: z.number().nonnegative(),
  expense: z.number().nonnegative(),
  net: z.number(),
  budgetBase: z.number().nonnegative(),
  budgetSource: z.enum(["manual", "income", "none"]),
  remainingBudget: z.number(),
  spentPercent: z.number().min(0),
  expectedSpendPercent: z.number().min(0).max(100),
  dailySafeSpend: z.number().nonnegative(),
  daysElapsed: z.number().int().positive(),
  daysLeftInMonth: z.number().int().positive(),
  totalDaysInMonth: z.number().int().positive(),
  paceStatus: z.enum(["aman", "waspada", "defisit", "belum_ada_anggaran"]),
  draftCount: z.number().int().nonnegative(),
  confirmedCount: z.number().int().nonnegative(),
  categoryBreakdown: z.array(CategoryBreakdownItemSchema),
  topCategory: CategoryBreakdownItemSchema.nullable(),
  anomalies: z.array(z.string()),
  recurringHints: z.array(z.string()),
  adviceTips: z.array(z.string()),
});

export type SummarySnapshot = z.infer<typeof SummarySnapshotSchema>;
