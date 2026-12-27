"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  CalendarCheck2,
  Check,
  Download,
  Flame,
  Pencil,
  PiggyBank,
  Repeat,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  PAYMENT_METHODS,
  TRANSACTION_CATEGORIES,
  type CustomChartConfig,
  type CustomChartType,
  type PaymentMethod,
  type SummarySnapshot,
  type Transaction,
  type TransactionCategory,
  type TransactionStatus,
  type TransactionType,
} from "@/lib/schema";
import {
  formatDateId,
  formatRupiah,
  formatShortRupiah,
  transactionsToCsv,
} from "@/lib/finance-engine";
import { CATEGORY_COLORS, buildReportInsights } from "@/lib/report-insights";
import { ReportCharts } from "./ReportCharts";
import { CustomChartGrid } from "./CustomChartGrid";

interface ReportDrawerTableProps {
  transactions: Transaction[];
  customCharts: CustomChartConfig[];
  summary: SummarySnapshot;
  todayIso: string;
  monthOptions: Array<{ key: string; label: string }>;
  selectedMonth: string;
  manualBudget?: number;
  onSelectMonth: (monthKey: string) => void;
  onUpdateManualBudget: (budget: number | undefined) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
  onChangeCustomChartType: (id: string, nextType: CustomChartType) => void;
  onRemoveCustomChart: (id: string) => void;
  onAskChatForChart: (prompt?: string) => void;
}

interface EditDraftState {
  occurredAt: string;
  type: TransactionType;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  note: string;
  amount: string;
  status: TransactionStatus;
}

function moodMeta(status: SummarySnapshot["paceStatus"]) {
  switch (status) {
    case "aman":
      return {
        label: "Masih aman",
        message: "Belanjamu masih lebih santai dibanding tanggal hari ini.",
        pill: "bg-brand-50 text-brand-700 ring-brand-200/80 dark:bg-brand-600/20 dark:text-[#b4a9ff] dark:ring-brand-500/35",
        dot: "bg-brand-500",
        barColor: "bg-brand-500",
      };
    case "waspada":
      return {
        label: "Mulai ngebut",
        message: "Pemakaian mulai mendahului tanggal hari ini, yuk rem pelan-pelan.",
        pill: "bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
        dot: "bg-amber-500",
        barColor: "bg-amber-500",
      };
    case "defisit":
      return {
        label: "Lewat batas",
        message: "Pengeluaran sudah melewati anggaran bulan ini. Fokus kebutuhan utama dulu ya.",
        pill: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
        dot: "bg-rose-500",
        barColor: "bg-rose-500",
      };
    default:
      return {
        label: "Mulai catat",
        message: "Tambahkan uang masuk atau atur anggaran sendiri supaya progresnya terlihat.",
        pill: "bg-zinc-100 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700",
        dot: "bg-zinc-400",
        barColor: "bg-zinc-300 dark:bg-zinc-600",
      };
  }
}

function getYesterdayIso(todayIso: string): string {
  const [y, m, d] = todayIso.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function formatGroupDateLabel(dateIso: string, todayIso: string, yesterdayIso: string): string {
  if (dateIso === todayIso) return "Hari ini";
  if (dateIso === yesterdayIso) return "Kemarin";
  return formatDateId(dateIso);
}

export function ReportDrawerTable({
  transactions,
  customCharts,
  summary,
  todayIso,
  monthOptions,
  selectedMonth,
  manualBudget,
  onSelectMonth,
  onUpdateManualBudget,
  onUpdateTransaction,
  onDeleteTransaction,
  onChangeCustomChartType,
  onRemoveCustomChart,
  onAskChatForChart,
}: ReportDrawerTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TransactionStatus>("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<EditDraftState | null>(null);

  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");

  const tableSectionRef = useRef<HTMLDivElement | null>(null);
  const mood = moodMeta(summary.paceStatus);

  const insights = useMemo(
    () => buildReportInsights(transactions, summary, todayIso),
    [transactions, summary, todayIso],
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (categoryFilter !== "all" && tx.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "all" && tx.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${tx.note} ${tx.category} ${tx.paymentMethod}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, searchQuery, categoryFilter, statusFilter]);

  const groupedTransactions = useMemo(() => {
    const yesterdayIso = getYesterdayIso(todayIso);
    const groups = new Map<
      string,
      { dateIso: string; label: string; expenseTotal: number; items: Transaction[] }
    >();

    for (const tx of filteredTransactions) {
      let group = groups.get(tx.occurredAt);
      if (!group) {
        group = {
          dateIso: tx.occurredAt,
          label: formatGroupDateLabel(tx.occurredAt, todayIso, yesterdayIso),
          expenseTotal: 0,
          items: [],
        };
        groups.set(tx.occurredAt, group);
      }
      group.items.push(tx);
      if (tx.type === "expense" && tx.status === "confirmed") {
        group.expenseTotal += tx.amount;
      }
    }

    return Array.from(groups.values()).sort((a, b) =>
      b.dateIso.localeCompare(a.dateIso),
    );
  }, [filteredTransactions, todayIso]);

  const handleSelectCategoryFromChart = (category: string) => {
    setCategoryFilter(category);
    if (category !== "all") {
      tableSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  const startEdit = (tx: Transaction) => {
    setEditingId(tx.id);
    setEditDraft({
      occurredAt: tx.occurredAt,
      type: tx.type,
      category: tx.category,
      paymentMethod: tx.paymentMethod,
      note: tx.note,
      amount: String(tx.amount),
      status: tx.status,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(null);
  };

  const saveEdit = () => {
    if (!editingId || !editDraft) return;
    const numericAmount = Number(editDraft.amount.replace(/[^\d]/g, ""));
    if (!Number.isFinite(numericAmount) || numericAmount < 0) return;

    onUpdateTransaction(editingId, {
      occurredAt: editDraft.occurredAt,
      type: editDraft.type,
      category: editDraft.category,
      paymentMethod: editDraft.paymentMethod,
      note: editDraft.note.trim() || "Catatan",
      amount: numericAmount,
      status: numericAmount > 0 ? editDraft.status : "draft",
      needsConfirmation: numericAmount <= 0 || editDraft.status === "draft",
    });
    cancelEdit();
  };

  const openBudgetEditor = () => {
    setBudgetInput(manualBudget ? String(manualBudget) : String(summary.budgetBase || ""));
    setIsEditingBudget(true);
  };

  const saveBudgetEditor = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = Number(budgetInput.replace(/[^\d]/g, ""));
    if (!cleaned || cleaned <= 0) {
      onUpdateManualBudget(undefined);
    } else {
      onUpdateManualBudget(cleaned);
    }
    setIsEditingBudget(false);
  };

  const handleExportCsv = () => {
    const csv = transactionsToCsv(transactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `terai-pocket-${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="h-full overflow-y-auto bg-[#f7f6f2] transition-colors duration-200 dark:bg-[#0f0f13]">
      <div className="mx-auto max-w-5xl space-y-4 px-3.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:space-y-5 sm:px-6 sm:py-6">
        {/* Header Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900 sm:text-[22px] dark:text-zinc-100">
                Laporan {summary.monthLabel}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ${mood.pill}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${mood.dot}`} />
                {mood.label}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">{mood.message}</p>
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <select
              value={selectedMonth}
              onChange={(e) => onSelectMonth(e.target.value)}
              aria-label="Pilih bulan laporan"
              className="min-h-[40px] flex-1 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 focus:border-brand-600 focus:outline-none cursor-pointer sm:flex-none dark:border-zinc-800 dark:bg-[#18181f] dark:text-zinc-200"
            >
              {monthOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={transactions.length === 0}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 transition hover:bg-zinc-50 active:scale-[0.98] disabled:opacity-40 cursor-pointer dark:border-zinc-800 dark:bg-[#18181f] dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {/* Hero Balance Summary Block (Copilot / Monzo / Wise Inspired) */}
        <div className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-[#18181f]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Sisa anggaran {summary.monthLabel}
              </span>
              <p
                className={`mt-1 text-[30px] font-semibold leading-none tracking-tight tabular-nums sm:text-[38px] ${
                  summary.remainingBudget < 0 ? "text-rose-600 dark:text-rose-400" : "text-zinc-900 dark:text-zinc-100"
                }`}
              >
                {formatRupiah(summary.remainingBudget)}
              </p>
              <p className="mt-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                {summary.budgetSource === "manual"
                  ? `Dari target manual ${formatRupiah(summary.budgetBase)}`
                  : summary.budgetSource === "income"
                    ? `Mengikuti total uang masuk (${formatRupiah(summary.budgetBase)})`
                    : "Anggaran belum diatur — catat uang masuk atau atur target"}
              </p>
            </div>

            <button
              type="button"
              onClick={openBudgetEditor}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 cursor-pointer dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-600/20 dark:hover:text-[#b4a9ff]"
            >
              <Pencil className="h-3 w-3" />
              Ubah target
            </button>
          </div>

          {/* Slim Budget Progress Track */}
          {summary.budgetBase > 0 && (
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Terpakai{" "}
                  <strong className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                    {summary.spentPercent.toFixed(0)}%
                  </strong>
                </span>
                <span className="text-zinc-500 tabular-nums dark:text-zinc-400">
                  Posisi hari ke-{summary.daysElapsed} ({summary.expectedSpendPercent}%)
                </span>
              </div>

              <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${mood.barColor}`}
                  style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-zinc-900/75 dark:bg-white/75"
                  style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
                  title={`Posisi hari ini: ${summary.expectedSpendPercent}% bulan berjalan`}
                />
              </div>
            </div>
          )}

          {/* Sub-metrics Row separated by hairline */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-zinc-100 border-t border-zinc-100 pt-4 dark:divide-zinc-800 dark:border-zinc-800">
            <div className="pr-2 sm:pr-4">
              <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Uang masuk
              </span>
              <p className="mt-1 truncate text-[15px] font-semibold text-brand-600 tabular-nums sm:text-[18px] dark:text-[#9f91ff]">
                +{formatShortRupiah(summary.income)}
              </p>
              <span className="hidden text-[11px] text-zinc-400 sm:block dark:text-zinc-500">
                {insights.incomeCount} catatan
              </span>
            </div>

            <div className="px-2.5 sm:px-4">
              <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Uang keluar
              </span>
              <p className="mt-1 truncate text-[15px] font-semibold text-zinc-900 tabular-nums sm:text-[18px] dark:text-zinc-100">
                -{formatShortRupiah(summary.expense)}
              </p>
              <span className="hidden text-[11px] text-zinc-400 tabular-nums sm:block dark:text-zinc-500">
                ~{formatShortRupiah(insights.avgDailyExpense)}/hari
              </span>
            </div>

            <div className="pl-2.5 sm:pl-4">
              <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Jatah harian
              </span>
              <p className="mt-1 truncate text-[15px] font-semibold text-zinc-900 tabular-nums sm:text-[18px] dark:text-zinc-100">
                {formatShortRupiah(summary.dailySafeSpend)}
              </p>
              <span className="hidden text-[11px] text-zinc-400 sm:block dark:text-zinc-500">
                {summary.daysLeftInMonth} hari tersisa
              </span>
            </div>
          </div>
        </div>

        {/* Inline Manual Budget Editor */}
        {isEditingBudget && (
          <form
            onSubmit={saveBudgetEditor}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-200 bg-white p-3.5 text-[13px] dark:border-brand-500/40 dark:bg-[#18181f]"
          >
            <span className="font-medium text-zinc-700 dark:text-zinc-200">
              Batas anggaran {summary.monthLabel}:
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="Misal: 4500000"
              className="w-40 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 font-medium tabular-nums focus:border-brand-600 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:bg-zinc-900"
            />
            <button
              type="submit"
              className="min-h-[34px] rounded-lg bg-brand-600 px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-brand-700 cursor-pointer"
            >
              Simpan
            </button>
            {manualBudget !== undefined && (
              <button
                type="button"
                onClick={() => {
                  onUpdateManualBudget(undefined);
                  setIsEditingBudget(false);
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[12px] text-zinc-600 hover:bg-zinc-200 cursor-pointer dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <RotateCcw className="h-3 w-3" />
                Ikut uang masuk
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditingBudget(false)}
              className="ml-auto text-[12px] text-zinc-500 hover:text-zinc-900 cursor-pointer dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Batal
            </button>
          </form>
        )}

        {/* Interactive Charts Section */}
        <ReportCharts
          summary={summary}
          insights={insights}
          activeCategory={categoryFilter}
          onSelectCategory={handleSelectCategoryFromChart}
        />

        {/* User Custom Charts Added via Chat */}
        <CustomChartGrid
          charts={customCharts}
          transactions={transactions}
          selectedMonth={selectedMonth}
          todayIso={todayIso}
          onChangeType={onChangeCustomChartType}
          onRemoveChart={onRemoveCustomChart}
          onAskChatForChart={onAskChatForChart}
        />

        {/* Hairline Highlight Strip */}
        <div className="grid grid-cols-1 divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200/90 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#18181f]">
          <div className="p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              Pengeluaran terbesar
            </div>
            <p className="mt-1.5 truncate text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
              {insights.biggestExpense
                ? insights.biggestExpense.note
                : "Belum ada"}
            </p>
            <p className="mt-0.5 text-[12px] text-zinc-500 tabular-nums dark:text-zinc-400">
              {insights.biggestExpense
                ? `${formatRupiah(insights.biggestExpense.amount)} · ${formatDateId(insights.biggestExpense.occurredAt)}`
                : "—"}
            </p>
          </div>

          <div className="p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <CalendarCheck2 className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              Hari tanpa jajan
            </div>
            <p className="mt-1.5 text-[14px] font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {insights.zeroSpendDays} dari {insights.activeDaysCount} hari
            </p>
            <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
              {insights.zeroSpendDays >= 5
                ? "Mantap, konsisten banget!"
                : "Lumayan, terus pertahankan"}
            </p>
          </div>

          <div className="p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <Repeat className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              Sering muncul
            </div>
            <p className="mt-1.5 text-[13px] font-medium leading-snug text-zinc-800 dark:text-zinc-200">
              {summary.recurringHints[0]
                ? summary.recurringHints[0]
                : "Belum ada yang berulang"}
            </p>
          </div>

          <div className="p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {insights.savingsRatePercent !== null ? (
                <PiggyBank className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
              )}
              {insights.savingsRatePercent !== null
                ? "Tersisa dari pemasukan"
                : "Tips cepat"}
            </div>
            <p className="mt-1.5 text-[14px] font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {insights.savingsRatePercent !== null
                ? `${insights.savingsRatePercent}% tersimpan`
                : "Catat uang masuk"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-zinc-500 dark:text-zinc-400">
              {summary.adviceTips[1] ?? summary.adviceTips[0] ?? "Tetap santai dan terukur"}
            </p>
          </div>
        </div>

        {/* Date-Grouped Transactions Ledger */}
        <div
          ref={tableSectionRef}
          className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-[#18181f]"
        >
          <div className="flex flex-col gap-3 border-b border-zinc-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Daftar catatan
              </h2>
              {categoryFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-white cursor-pointer dark:bg-zinc-200 dark:text-zinc-900"
                >
                  {categoryFilter}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari catatan..."
                  aria-label="Cari catatan transaksi"
                  className="min-h-[38px] w-full rounded-xl bg-zinc-50 py-1.5 pl-8 pr-3 text-[12px] text-zinc-800 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:w-44 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | TransactionStatus)
                }
                aria-label="Saring status catatan"
                className="min-h-[38px] shrink-0 rounded-xl bg-zinc-50 px-2.5 py-1.5 text-[12px] text-zinc-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 cursor-pointer dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="all">Semua ({transactions.length})</option>
                <option value="confirmed">
                  Tercatat ({summary.confirmedCount})
                </option>
                <option value="draft">
                  Perlu dicek ({summary.draftCount})
                </option>
              </select>
            </div>
          </div>

          {/* Date-Grouped Mobile Ledger */}
          <div className="sm:hidden">
            {groupedTransactions.length === 0 ? (
              <div className="px-6 py-12 text-center text-[13px] text-zinc-500 dark:text-zinc-400">
                Belum ada catatan yang cocok dengan saringan ini.
              </div>
            ) : (
              groupedTransactions.map((group) => (
                <div key={group.dateIso} className="border-b border-zinc-100 last:border-b-0 dark:border-zinc-800">
                  <div className="flex items-center justify-between bg-zinc-50/80 px-4 py-2 text-[11px] font-medium text-zinc-500 dark:bg-zinc-900/70 dark:text-zinc-400">
                    <span>{group.label}</span>
                    {group.expenseTotal > 0 && (
                      <span className="tabular-nums">
                        -{formatRupiah(group.expenseTotal)}
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {group.items.map((tx) => {
                const isEditing = editingId === tx.id && editDraft !== null;
                if (isEditing && editDraft) {
                  return (
                    <div key={tx.id} className="bg-zinc-50/90 p-3.5 dark:bg-zinc-900/70">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          value={editDraft.occurredAt}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              occurredAt: e.target.value,
                            })
                          }
                          className="col-span-1 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        />
                        <select
                          value={editDraft.type}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              type: e.target.value as TransactionType,
                            })
                          }
                          className="col-span-1 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        >
                          <option value="expense">Uang keluar</option>
                          <option value="income">Uang masuk</option>
                        </select>
                        <input
                          type="text"
                          value={editDraft.note}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, note: e.target.value })
                          }
                          placeholder="Catatan"
                          className="col-span-2 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editDraft.amount}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              amount: e.target.value,
                            })
                          }
                          placeholder="Nominal"
                          className="col-span-1 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] tabular-nums ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        />
                        <select
                          value={editDraft.status}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              status: e.target.value as TransactionStatus,
                            })
                          }
                          className="col-span-1 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        >
                          <option value="confirmed">Tercatat</option>
                          <option value="draft">Perlu dicek</option>
                        </select>
                        <select
                          value={editDraft.category}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              category: e.target.value as TransactionCategory,
                            })
                          }
                          className="col-span-1 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        >
                          {TRANSACTION_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <select
                          value={editDraft.paymentMethod}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              paymentMethod: e.target.value as PaymentMethod,
                            })
                          }
                          className="col-span-1 min-h-[38px] rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                        >
                          {PAYMENT_METHODS.map((pm) => (
                            <option key={pm} value={pm}>
                              {pm}
                            </option>
                          ))}
                        </select>
                        <div className="col-span-2 mt-1 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="min-h-[38px] rounded-lg bg-white px-3.5 py-1.5 text-[12px] text-zinc-600 ring-1 ring-zinc-200 cursor-pointer dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={saveEdit}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-brand-600 px-3.5 py-1.5 text-[12px] font-medium text-white cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Simpan
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                const isIncome = tx.type === "income";
                const isDraft = tx.status === "draft";
                const dotColor = CATEGORY_COLORS[tx.category] ?? "#64748b";

                return (
                  <div
                    key={tx.id}
                    className={`px-4 py-3 ${isDraft ? "bg-amber-50/35 dark:bg-amber-500/10" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-[14px] font-medium text-zinc-900 dark:text-zinc-100">
                              {tx.note}
                            </span>
                            {isDraft && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                Perlu dicek
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                            {formatDateId(tx.occurredAt)} · {tx.category}
                            {tx.paymentMethod !== "Tidak diketahui"
                              ? ` · ${tx.paymentMethod}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-[14px] font-semibold tabular-nums ${
                          tx.amount <= 0
                            ? "text-amber-700 font-medium dark:text-amber-300"
                            : isIncome
                              ? "text-brand-600 dark:text-[#9f91ff]"
                              : "text-zinc-900 dark:text-zinc-100"
                        }`}
                      >
                        {tx.amount <= 0
                          ? "Isi jumlah"
                          : `${isIncome ? "+" : "-"}${formatRupiah(tx.amount)}`}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      {isDraft && tx.amount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTransaction(tx.id, {
                              status: "confirmed",
                              needsConfirmation: false,
                            })
                          }
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[12px] font-medium text-brand-700 cursor-pointer dark:bg-brand-600/20 dark:text-[#b4a9ff]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Konfirmasi
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(tx)}
                        aria-label={`Ubah catatan ${tx.note}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-50 px-2.5 text-[12px] text-zinc-600 ring-1 ring-zinc-200/70 cursor-pointer dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`Hapus catatan ${tx.note}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-50 px-2.5 text-[12px] text-rose-600 ring-1 ring-zinc-200/70 cursor-pointer dark:bg-zinc-800 dark:text-rose-400 dark:ring-zinc-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden overflow-x-auto sm:block">
            {filteredTransactions.length === 0 ? (
              <div className="px-6 py-12 text-center text-[13px] text-zinc-400">
                Belum ada catatan yang cocok dengan saringan ini.
              </div>
            ) : (
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-zinc-100 text-[11px] font-medium text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
                  <tr>
                    <th className="px-5 py-2.5">Catatan</th>
                    <th className="hidden sm:table-cell px-3 py-2.5">
                      Cara bayar
                    </th>
                    <th className="px-3 py-2.5 text-right">Jumlah</th>
                    <th className="px-4 py-2.5 text-right w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {filteredTransactions.map((tx) => {
                    const isEditing = editingId === tx.id && editDraft !== null;

                    if (isEditing && editDraft) {
                      return (
                        <tr key={tx.id} className="bg-zinc-50/80 dark:bg-zinc-900/70">
                          <td colSpan={4} className="p-4">
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
                              <input
                                type="date"
                                value={editDraft.occurredAt}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    occurredAt: e.target.value,
                                  })
                                }
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              />
                              <select
                                value={editDraft.type}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    type: e.target.value as TransactionType,
                                  })
                                }
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              >
                                <option value="expense">Uang keluar</option>
                                <option value="income">Uang masuk</option>
                              </select>
                              <input
                                type="text"
                                value={editDraft.note}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    note: e.target.value,
                                  })
                                }
                                placeholder="Catatan"
                                className="col-span-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              />
                              <input
                                type="text"
                                inputMode="numeric"
                                value={editDraft.amount}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    amount: e.target.value,
                                  })
                                }
                                placeholder="Nominal"
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] tabular-nums ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              />
                              <select
                                value={editDraft.status}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    status: e.target.value as TransactionStatus,
                                  })
                                }
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              >
                                <option value="confirmed">Tercatat</option>
                                <option value="draft">Perlu dicek</option>
                              </select>

                              <select
                                value={editDraft.category}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    category: e.target.value as TransactionCategory,
                                  })
                                }
                                className="col-span-1 sm:col-span-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              >
                                {TRANSACTION_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={editDraft.paymentMethod}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    paymentMethod: e.target.value as PaymentMethod,
                                  })
                                }
                                className="col-span-1 sm:col-span-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
                              >
                                {PAYMENT_METHODS.map((pm) => (
                                  <option key={pm} value={pm}>
                                    {pm}
                                  </option>
                                ))}
                              </select>
                              <div className="col-span-2 flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={cancelEdit}
                                  className="rounded-lg bg-white px-3 py-1.5 text-[12px] text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 cursor-pointer dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-700"
                                >
                                  Batal
                                </button>
                                <button
                                  type="button"
                                  onClick={saveEdit}
                                  className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-brand-700 cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  Simpan
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    const isIncome = tx.type === "income";
                    const isDraft = tx.status === "draft";
                    const dotColor = CATEGORY_COLORS[tx.category] ?? "#64748b";

                    return (
                      <tr
                        key={tx.id}
                        className={`transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 ${
                          isDraft ? "bg-amber-50/35 dark:bg-amber-500/10" : ""
                        }`}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: dotColor }}
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                                  {tx.note}
                                </span>
                                {isDraft && (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                    Perlu dicek
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                                {formatDateId(tx.occurredAt)} · {tx.category}
                                <span className="sm:hidden">
                                  {tx.paymentMethod !== "Tidak diketahui"
                                    ? ` · ${tx.paymentMethod}`
                                    : ""}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="hidden sm:table-cell whitespace-nowrap px-3 py-3 text-[12px] text-zinc-500 dark:text-zinc-400">
                          {tx.paymentMethod === "Tidak diketahui"
                            ? "—"
                            : tx.paymentMethod}
                        </td>

                        <td
                          className={`whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums ${
                            tx.amount <= 0
                              ? "text-amber-700 font-medium dark:text-amber-300"
                              : isIncome
                                ? "text-brand-600 dark:text-[#9f91ff]"
                                : "text-zinc-900 dark:text-zinc-100"
                          }`}
                        >
                          {tx.amount <= 0
                            ? "Isi jumlah"
                            : `${isIncome ? "+" : "-"}${formatRupiah(tx.amount)}`}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            {isDraft && tx.amount > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateTransaction(tx.id, {
                                    status: "confirmed",
                                    needsConfirmation: false,
                                  })
                                }
                                className="rounded-lg p-1.5 text-brand-600 transition hover:bg-brand-50 cursor-pointer dark:text-[#9f91ff] dark:hover:bg-brand-600/20"
                                title="Konfirmasi catatan"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => startEdit(tx)}
                              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                              title="Ubah catatan"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTransaction(tx.id)}
                              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                              title="Hapus catatan"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
