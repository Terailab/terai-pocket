/**
 * Standardized follow-up recommendation labels and expandable prompt templates.
 * Labels are kept concise and free of hardcoded amounts; clicking a chip fills
 * the chat composer with the full structured prompt so the user can edit it
 * before sending.
 */
export const FOLLOW_UP_TEMPLATES = {
  logExpense: {
    label: "Catat pengeluaran",
    prompt: "Catat pengeluaran [nama] [nominal] [metode]",
  },
  logIncome: {
    label: "Catat pemasukan",
    prompt: "Catat pemasukan [sumber] [nominal] [metode]",
  },
  monthlySummary: {
    label: "Rekap bulan ini",
    prompt: "Rekap keuangan bulan ini",
  },
  topSpending: {
    label: "Paling boros di mana?",
    prompt: "Bulan ini paling boros di mana?",
  },
  savingAdvice: {
    label: "Saran hemat",
    prompt: "Kasih saran supaya lebih hemat",
  },
  addChart: {
    label: "Tambah chart",
    prompt: "Tambah chart [mingguan / kategori / top 5]",
  },
  fillAmount: {
    label: "Isi nominal",
    prompt: "[nominal] [metode]",
  },
  markExpense: {
    label: "Pengeluaran",
    prompt: "Pengeluaran",
  },
  markIncome: {
    label: "Pemasukan",
    prompt: "Pemasukan",
  },
} as const;

export const STANDARD_FOLLOW_UP_LABELS = Object.values(FOLLOW_UP_TEMPLATES).map(
  (item) => item.label,
);

const TEMPLATE_BY_LABEL = new Map<string, string>(
  Object.values(FOLLOW_UP_TEMPLATES).map((item) => [
    item.label.toLowerCase(),
    item.prompt,
  ]),
);

export const DEFAULT_FOLLOW_UPS = [
  FOLLOW_UP_TEMPLATES.logExpense.label,
  FOLLOW_UP_TEMPLATES.topSpending.label,
  FOLLOW_UP_TEMPLATES.savingAdvice.label,
];

/**
 * Expands a short recommendation chip label into the full structured prompt
 * for the chat composer input. Unknown labels (e.g. from older saved messages
 * or custom LLM text) are returned verbatim so they can still be edited safely.
 */
export function expandFollowUpPrompt(label: string): string {
  const key = label.trim().toLowerCase();
  return TEMPLATE_BY_LABEL.get(key) ?? label;
}
