import type {
  CategoryBreakdownItem,
  SummarySnapshot,
  Transaction,
  TransactionCategory,
} from "./schema";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const rounded = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(rounded);
  return `${isNegative ? "-" : ""}Rp${formatted}`;
}

export function formatShortRupiah(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  let text: string;
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    text = `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1).replace(".", ",")}jt`;
  } else if (abs >= 1_000) {
    const val = abs / 1_000;
    text = `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(0)}rb`;
  } else {
    text = String(Math.round(abs));
  }
  return `${isNegative ? "-" : ""}Rp${text}`;
}

export function formatDateId(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;
  return `${day} ${MONTH_NAMES_ID[month - 1]?.slice(0, 3) ?? month}`;
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIdx = Number(monthStr) - 1;
  if (monthIdx < 0 || monthIdx > 11) return monthKey;
  return `${MONTH_NAMES_ID[monthIdx]} ${yearStr}`;
}

export function getMonthOptions(
  transactions: Transaction[],
  currentMonthKey: string,
): Array<{ key: string; label: string }> {
  const keys = new Set<string>([currentMonthKey]);
  for (const tx of transactions) {
    const mk = getMonthKey(tx.occurredAt);
    if (/^\d{4}-\d{2}$/.test(mk)) {
      keys.add(mk);
    }
  }
  return Array.from(keys)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => ({ key, label: formatMonthLabel(key) }));
}

export function getDaysInMonth(monthKey: string): number {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return 30;
  return new Date(year, month, 0).getDate();
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthKey: string,
): Transaction[] {
  return transactions
    .filter((tx) => getMonthKey(tx.occurredAt) === monthKey)
    .sort((a, b) => {
      const dateCmp = b.occurredAt.localeCompare(a.occurredAt);
      if (dateCmp !== 0) return dateCmp;
      return b.createdAt.localeCompare(a.createdAt);
    });
}

function detectRecurringHints(expenses: Transaction[]): string[] {
  const noteGroups = new Map<string, { count: number; total: number; label: string }>();

  for (const tx of expenses) {
    if (tx.amount <= 0) continue;
    const tokens = tx.note
      .toLowerCase()
      .replace(/\b(qris|cash|tunai|transfer|tf|gopay|ovo|dana|shopeepay|debit|pagi|siang|sore|malam)\b/g, "")
      .replace(/[^\p{L}\s]/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) continue;

    // Group by first 2 meaningful tokens so "Kopi susu pagi/sore/gula aren" detects small leaks
    const key = tokens.slice(0, 2).join(" ");
    if (key.length < 3) continue;

    const existing = noteGroups.get(key);
    if (existing) {
      existing.count += 1;
      existing.total += tx.amount;
    } else {
      const displayLabel =
        tokens.slice(0, 2).join(" ").replace(/^./, (c) => c.toUpperCase());
      noteGroups.set(key, { count: 1, total: tx.amount, label: displayLabel });
    }
  }

  const hints: string[] = [];
  for (const group of noteGroups.values()) {
    if (group.count >= 2 && group.total >= 30_000) {
      hints.push(
        `"${group.label}" muncul ${group.count}× bulan ini (total ${formatRupiah(group.total)}).`,
      );
    }
  }
  return hints.slice(0, 3);
}

function detectAnomalies(
  breakdown: CategoryBreakdownItem[],
  budgetBase: number,
  expense: number,
): string[] {
  const anomalies: string[] = [];
  if (expense <= 0) return anomalies;

  const fnb = breakdown.find((b) => b.category === "Makanan & Minuman");
  if (fnb && fnb.sharePercent >= 40) {
    anomalies.push(
      `Pengeluaran Makanan & Minuman mencapai ${fnb.sharePercent.toFixed(0)}% dari total keluar bulan ini.`,
    );
  }

  const hiburan = breakdown.find((b) => b.category === "Hiburan");
  if (hiburan && hiburan.sharePercent >= 20) {
    anomalies.push(
      `Pos Hiburan sudah menyentuh ${hiburan.sharePercent.toFixed(0)}% (${formatRupiah(hiburan.total)}).`,
    );
  }

  const belanja = breakdown.find((b) => b.category === "Belanja");
  if (belanja && belanja.sharePercent >= 30) {
    anomalies.push(
      `Belanja mendominasi ${belanja.sharePercent.toFixed(0)}% pengeluaran (${formatRupiah(belanja.total)}).`,
    );
  }

  if (budgetBase > 0 && expense > budgetBase * 0.9) {
    anomalies.push(
      `Total pengeluaran sudah melewati ${Math.round((expense / budgetBase) * 100)}% dari anggaran bulan ini.`,
    );
  }

  return anomalies.slice(0, 3);
}

export function generateCashflowAdvice(params: {
  budgetBase: number;
  remainingBudget: number;
  dailySafeSpend: number;
  daysLeftInMonth: number;
  spentPercent: number;
  expectedSpendPercent: number;
  topCategory: CategoryBreakdownItem | null;
  recurringHints: string[];
  paceStatus: SummarySnapshot["paceStatus"];
}): string[] {
  const tips: string[] = [];
  const {
    budgetBase,
    remainingBudget,
    dailySafeSpend,
    daysLeftInMonth,
    spentPercent,
    topCategory,
    recurringHints,
    paceStatus,
  } = params;

  if (budgetBase <= 0) {
    tips.push(
      "Catat uang masuk bulan ini atau atur anggaran sendiri supaya jatah aman harian bisa dihitung.",
    );
    return tips;
  }

  if (paceStatus === "defisit") {
    tips.push(
      `Pengeluaran sudah lewat anggaran sebesar ${formatRupiah(Math.abs(remainingBudget))}. Kurangi jajan dulu selama ${daysLeftInMonth} hari ke depan.`,
    );
  } else if (paceStatus === "waspada") {
    tips.push(
      `Pemakaian (${spentPercent.toFixed(0)}%) agak cepat untuk hari ini. Coba jaga belanja di bawah ${formatRupiah(dailySafeSpend)}/hari.`,
    );
  } else {
    tips.push(
      `Keuangan masih aman. Jatah amanmu sekitar ${formatRupiah(dailySafeSpend)}/hari untuk ${daysLeftInMonth} hari tersisa.`,
    );
  }

  if (topCategory && topCategory.total > 0) {
    const potentialCut = Math.round((topCategory.total * 0.15) / 1000) * 1000;
    if (potentialCut >= 10_000) {
      tips.push(
        `Kalau kategori ${topCategory.category} dikurangi 15%, kamu bisa hemat sekitar ${formatRupiah(potentialCut)} bulan ini.`,
      );
    }
  }

  if (recurringHints.length > 0) {
    tips.push(`Pengeluaran berulang: ${recurringHints[0]}`);
  }

  return tips.slice(0, 3);
}

export function computeMonthlySummary(
  transactions: Transaction[],
  monthKey: string,
  manualBudget?: number,
  referenceDateIso?: string,
): SummarySnapshot {
  const monthTxs = filterTransactionsByMonth(transactions, monthKey);
  const confirmed = monthTxs.filter((tx) => tx.status === "confirmed");
  const draftCount = monthTxs.length - confirmed.length;

  // Deterministic math: only confirmed transactions affect official KPIs.
  let income = 0;
  let expense = 0;
  const catMap = new Map<TransactionCategory, { total: number; count: number }>();

  for (const tx of confirmed) {
    if (tx.type === "income") {
      income += tx.amount;
    } else {
      expense += tx.amount;
      const existing = catMap.get(tx.category);
      if (existing) {
        existing.total += tx.amount;
        existing.count += 1;
      } else {
        catMap.set(tx.category, { total: tx.amount, count: 1 });
      }
    }
  }

  const net = income - expense;
  const hasManualBudget = typeof manualBudget === "number" && manualBudget > 0;
  const budgetBase = hasManualBudget ? manualBudget : income;
  const budgetSource: SummarySnapshot["budgetSource"] = hasManualBudget
    ? "manual"
    : income > 0
      ? "income"
      : "none";

  const remainingBudget = budgetBase - expense;
  const totalDaysInMonth = getDaysInMonth(monthKey);

  const refIso = referenceDateIso ?? toIsoDate(new Date());
  const currentMonthKey = getMonthKey(refIso);

  let daysElapsed = totalDaysInMonth;
  let daysLeftInMonth = 1;
  if (monthKey === currentMonthKey) {
    const dayOfMonth = Number(refIso.slice(8, 10)) || 1;
    daysElapsed = Math.max(1, Math.min(dayOfMonth, totalDaysInMonth));
    daysLeftInMonth = Math.max(1, totalDaysInMonth - daysElapsed + 1);
  } else if (monthKey > currentMonthKey) {
    daysElapsed = 1;
    daysLeftInMonth = totalDaysInMonth;
  }

  const dailySafeSpend =
    budgetBase > 0 && remainingBudget > 0
      ? Math.floor(remainingBudget / daysLeftInMonth)
      : 0;

  const spentPercent = budgetBase > 0 ? (expense / budgetBase) * 100 : 0;
  const expectedSpendPercent = Math.round((daysElapsed / totalDaysInMonth) * 100);

  let paceStatus: SummarySnapshot["paceStatus"] = "belum_ada_anggaran";
  if (budgetBase > 0) {
    if (remainingBudget < 0) {
      paceStatus = "defisit";
    } else if (spentPercent > expectedSpendPercent + 10) {
      paceStatus = "waspada";
    } else {
      paceStatus = "aman";
    }
  }

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(catMap.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      sharePercent: expense > 0 ? (data.total / expense) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const topCategory = categoryBreakdown[0] ?? null;
  const expenseTxs = confirmed.filter((tx) => tx.type === "expense");
  const anomalies = detectAnomalies(categoryBreakdown, budgetBase, expense);
  const recurringHints = detectRecurringHints(expenseTxs);
  const adviceTips = generateCashflowAdvice({
    budgetBase,
    remainingBudget,
    dailySafeSpend,
    daysLeftInMonth,
    spentPercent,
    expectedSpendPercent,
    topCategory,
    recurringHints,
    paceStatus,
  });

  return {
    monthKey,
    monthLabel: formatMonthLabel(monthKey),
    income,
    expense,
    net,
    budgetBase,
    budgetSource,
    remainingBudget,
    spentPercent: Math.round(spentPercent * 10) / 10,
    expectedSpendPercent,
    dailySafeSpend,
    daysElapsed,
    daysLeftInMonth,
    totalDaysInMonth,
    paceStatus,
    draftCount,
    confirmedCount: confirmed.length,
    categoryBreakdown,
    topCategory,
    anomalies,
    recurringHints,
    adviceTips,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const headers = [
    "Tanggal",
    "Jenis",
    "Kategori",
    "Catatan",
    "Metode Pembayaran",
    "Nominal (IDR)",
    "Status",
    "Confidence",
  ];

  const rows = transactions.map((tx) => [
    tx.occurredAt,
    tx.type === "income" ? "Pemasukan" : "Pengeluaran",
    tx.category,
    tx.note,
    tx.paymentMethod,
    tx.amount,
    tx.status,
    tx.confidence.toFixed(2),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");
}
