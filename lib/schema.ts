import { z } from "zod";

export const TRANSACTION_TYPES = ["income", "expense"] as const;
export const TRANSACTION_STATUSES = ["draft", "confirmed"] as const;

export const TRANSACTION_CATEGORIES = [
  "Makanan & Minuman",
  "Transportasi",
  "Tagihan & Kos",
  "Belanja",
  "Hiburan",
  "Kesehatan",
  "Pendidikan",
  "Gaji & Bonus",
  "Lainnya",
] as const;

export const PAYMENT_METHODS = [
  "QRIS",
  "Tunai",
  "Transfer",
  "E-Wallet",
  "Debit",
  "Kartu Kredit",
  "Tidak diketahui",
] as const;

export const CHAT_INTENTS = [
  "log_transaction",
  "clarify_transaction",
  "query_summary",
  "advice",
  "add_chart",
  "remove_chart",
  "refuse_investment",
  "chitchat",
] as const;

export const CUSTOM_CHART_TYPES = ["bar", "line", "area", "donut"] as const;
export const CUSTOM_CHART_METRICS = [
  "expense_by_category",
  "expense_by_payment",
  "expense_daily",
  "expense_weekly",
  "income_vs_expense_daily",
  "top_expenses",
] as const;

export const LLM_PROVIDERS = ["gemini", "groq", "rule-based"] as const;

export const TransactionTypeSchema = z.enum(TRANSACTION_TYPES);
export const TransactionStatusSchema = z.enum(TRANSACTION_STATUSES);
export const TransactionCategorySchema = z.enum(TRANSACTION_CATEGORIES);
export const PaymentMethodSchema = z.enum(PAYMENT_METHODS);
export const ChatIntentSchema = z.enum(CHAT_INTENTS);
export const ProviderSchema = z.enum(LLM_PROVIDERS);

export type TransactionType = z.infer<typeof TransactionTypeSchema>;
export type TransactionStatus = z.infer<typeof TransactionStatusSchema>;
export type TransactionCategory = z.infer<typeof TransactionCategorySchema>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type ChatIntent = z.infer<typeof ChatIntentSchema>;
export type LlmProvider = z.infer<typeof ProviderSchema>;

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

export const CustomChartTypeSchema = z.enum(CUSTOM_CHART_TYPES);
export const CustomChartMetricSchema = z.enum(CUSTOM_CHART_METRICS);

export type CustomChartType = z.infer<typeof CustomChartTypeSchema>;
export type CustomChartMetric = z.infer<typeof CustomChartMetricSchema>;

export const CustomChartDraftSchema = z.object({
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(120).optional(),
  chartType: CustomChartTypeSchema,
  metric: CustomChartMetricSchema,
  categoryFilter: TransactionCategorySchema.optional(),
  limit: z.number().int().min(3).max(12).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export type CustomChartDraft = z.infer<typeof CustomChartDraftSchema>;

export const CustomChartConfigSchema = CustomChartDraftSchema.extend({
  id: z.string().min(1),
  createdAt: z.string(),
});

export type CustomChartConfig = z.infer<typeof CustomChartConfigSchema>;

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

export const ChatRequestSchema = z.object({
  message: z.string().trim().min(1, "Pesan tidak boleh kosong").max(600),
  selectedMonth: z.string().regex(/^\d{4}-\d{2}$/),
  todayIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pendingDraft: PendingDraftRefSchema.nullable().optional(),
  summarySnapshot: SummarySnapshotSchema,
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export const ChatAttachmentSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(200),
  size: z.number().nonnegative(),
  mimeType: z.string().max(120),
  kind: z.enum(["image", "file"]),
  source: z.enum(["camera", "file"]),
});

export type ChatAttachment = z.infer<typeof ChatAttachmentSchema>;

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

export const StoredAppStateSchema = z.object({
  version: z.literal(1),
  transactions: z.array(TransactionSchema),
  messages: z.array(ChatMessageSchema),
  manualBudgets: z.record(z.string(), z.number().nonnegative()),
  customCharts: z.array(CustomChartConfigSchema).default([]),
});

export type StoredAppState = z.infer<typeof StoredAppStateSchema>;
