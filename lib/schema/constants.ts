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
