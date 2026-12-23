"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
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
  Wallet,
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
        pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
        dot: "bg-emerald-500",
        barColor: "bg-emerald-500",
      };
    case "waspada":
      return {
        label: "Mulai ngebut",
        message: "Pemakaian mulai mendahului tanggal hari ini, yuk rem pelan-pelan.",
        pill: "bg-amber-50 text-amber-800 ring-amber-200/80",
        dot: "bg-amber-500",
        barColor: "bg-amber-500",
      };
    case "defisit":
      return {
        label: "Lewat batas",
        message: "Pengeluaran sudah melewati anggaran bulan ini. Fokus kebutuhan utama dulu ya.",
        pill: "bg-rose-50 text-rose-700 ring-rose-200/80",
        dot: "bg-rose-500",
        barColor: "bg-rose-500",
      };
    default:
      return {
        label: "Mulai catat",
        message: "Tambahkan uang masuk atau atur anggaran sendiri supaya progresnya terlihat.",
        pill: "bg-zinc-100 text-zinc-600 ring-zinc-200/80",
        dot: "bg-zinc-400",
        barColor: "bg-zinc-300",
      };
  }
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
    <section className="h-full overflow-y-auto bg-[#f7f7f5]">
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[22px] font-semibold tracking-tight text-zinc-900">
                Laporan {summary.monthLabel}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${mood.pill}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${mood.dot}`} />
                {mood.label}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-zinc-500">{mood.message}</p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => onSelectMonth(e.target.value)}
              className="rounded-xl bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-zinc-200/80 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[13px] font-medium text-zinc-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-zinc-200/80 transition hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70 transition hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-zinc-500">
                Uang masuk
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <ArrowDownLeft className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 text-[20px] font-semibold tracking-tight text-emerald-700 tabular-nums">
              {formatRupiah(summary.income)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              {insights.incomeCount} catatan bulan ini
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70 transition hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-zinc-500">
                Uang keluar
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 text-[20px] font-semibold tracking-tight text-zinc-900 tabular-nums">
              {formatRupiah(summary.expense)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
              Rata-rata {formatShortRupiah(insights.avgDailyExpense)}/hari
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70 transition hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-zinc-500">
                Sisa anggaran
              </span>
              <button
                type="button"
                onClick={openBudgetEditor}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
              >
                <Pencil className="h-2.5 w-2.5" />
                Ubah
              </button>
            </div>
            <p
              className={`mt-2.5 text-[20px] font-semibold tracking-tight tabular-nums ${
                summary.remainingBudget < 0 ? "text-rose-600" : "text-zinc-900"
              }`}
            >
              {formatRupiah(summary.remainingBudget)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              {summary.budgetSource === "manual"
                ? `Dari target ${formatShortRupiah(summary.budgetBase)}`
                : summary.budgetSource === "income"
                  ? "Ikut uang masuk"
                  : "Belum diatur"}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70 transition hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-zinc-500">
                Jatah harian
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 text-[20px] font-semibold tracking-tight text-zinc-900 tabular-nums">
              {formatRupiah(summary.dailySafeSpend)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              Untuk sisa {summary.daysLeftInMonth} hari lagi
            </p>
          </div>
        </div>

        {/* Inline Manual Budget Editor */}
        {isEditingBudget && (
          <form
            onSubmit={saveBudgetEditor}
            className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3.5 text-[13px] shadow-xs ring-1 ring-emerald-200"
          >
            <span className="font-medium text-zinc-700">
              Batas anggaran {summary.monthLabel}:
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="Misal: 4500000"
              className="w-40 rounded-lg bg-zinc-50 px-3 py-1.5 font-medium tabular-nums ring-1 ring-zinc-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-emerald-700 cursor-pointer"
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
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[12px] text-zinc-600 hover:bg-zinc-200 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Ikut uang masuk
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditingBudget(false)}
              className="ml-auto text-[12px] text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              Batal
            </button>
          </form>
        )}

        {/* Budget Progress Track with Today Marker */}
        {summary.budgetBase > 0 && (
          <div className="rounded-2xl bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="text-zinc-600">
                Terpakai{" "}
                <strong className="font-semibold text-zinc-900 tabular-nums">
                  {summary.spentPercent.toFixed(0)}%
                </strong>{" "}
                dari {formatRupiah(summary.budgetBase)}
              </span>
              <span className="text-zinc-400 tabular-nums">
                Garis penanda = hari ke-{summary.daysElapsed} ({summary.expectedSpendPercent}%)
              </span>
            </div>

            <div className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${mood.barColor}`}
                style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-zinc-900/70"
                style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
                title={`Posisi hari ini: ${summary.expectedSpendPercent}% bulan berjalan`}
              />
            </div>
          </div>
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

        {/* Fun Deterministic Highlight Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70">
            <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              Pengeluaran terbesar
            </div>
            <p className="mt-1.5 truncate text-[14px] font-semibold text-zinc-900">
              {insights.biggestExpense
                ? insights.biggestExpense.note
                : "Belum ada"}
            </p>
            <p className="mt-0.5 text-[12px] text-zinc-500 tabular-nums">
              {insights.biggestExpense
                ? `${formatRupiah(insights.biggestExpense.amount)} · ${formatDateId(insights.biggestExpense.occurredAt)}`
                : "—"}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70">
            <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
              <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-600" />
              Hari tanpa jajan
            </div>
            <p className="mt-1.5 text-[14px] font-semibold text-zinc-900 tabular-nums">
              {insights.zeroSpendDays} dari {insights.activeDaysCount} hari
            </p>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              {insights.zeroSpendDays >= 5
                ? "Mantap, konsisten banget!"
                : "Lumayan, terus pertahankan"}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70">
            <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
              <Repeat className="h-3.5 w-3.5 text-amber-500" />
              Sering muncul
            </div>
            <p className="mt-1.5 text-[13px] font-medium text-zinc-800 leading-snug">
              {summary.recurringHints[0]
                ? summary.recurringHints[0]
                : "Belum ada yang berulang"}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70">
            <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
              {insights.savingsRatePercent !== null ? (
                <PiggyBank className="h-3.5 w-3.5 text-indigo-500" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              )}
              {insights.savingsRatePercent !== null
                ? "Tersisa dari pemasukan"
                : "Tips cepat"}
            </div>
            <p className="mt-1.5 text-[14px] font-semibold text-zinc-900 tabular-nums">
              {insights.savingsRatePercent !== null
                ? `${insights.savingsRatePercent}% tersimpan`
                : "Catat uang masuk"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-zinc-500">
              {summary.adviceTips[1] ?? summary.adviceTips[0] ?? "Tetap santai dan terukur"}
            </p>
          </div>
        </div>

        {/* Clean Transactions Table */}
        <div
          ref={tableSectionRef}
          className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900">
                Daftar catatan
              </h2>
              {categoryFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-white cursor-pointer"
                >
                  {categoryFilter}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari catatan..."
                  className="w-44 rounded-xl bg-zinc-50 py-1.5 pl-8 pr-3 text-[12px] text-zinc-800 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | TransactionStatus)
                }
                className="rounded-xl bg-zinc-50 px-2.5 py-1.5 text-[12px] text-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 cursor-pointer"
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

          <div className="overflow-x-auto">
            {filteredTransactions.length === 0 ? (
              <div className="px-6 py-12 text-center text-[13px] text-zinc-400">
                Belum ada catatan yang cocok dengan saringan ini.
              </div>
            ) : (
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-zinc-100 text-[11px] font-medium text-zinc-400">
                  <tr>
                    <th className="px-5 py-2.5">Catatan</th>
                    <th className="hidden sm:table-cell px-3 py-2.5">
                      Cara bayar
                    </th>
                    <th className="px-3 py-2.5 text-right">Jumlah</th>
                    <th className="px-4 py-2.5 text-right w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredTransactions.map((tx) => {
                    const isEditing = editingId === tx.id && editDraft !== null;

                    if (isEditing && editDraft) {
                      return (
                        <tr key={tx.id} className="bg-zinc-50/80">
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
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300"
                              />
                              <select
                                value={editDraft.type}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    type: e.target.value as TransactionType,
                                  })
                                }
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300"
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
                                className="col-span-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300"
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
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] tabular-nums ring-1 ring-zinc-300"
                              />
                              <select
                                value={editDraft.status}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    status: e.target.value as TransactionStatus,
                                  })
                                }
                                className="col-span-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300"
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
                                className="col-span-1 sm:col-span-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300"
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
                                className="col-span-1 sm:col-span-2 rounded-lg bg-white px-2.5 py-1.5 text-[12px] ring-1 ring-zinc-300"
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
                                  className="rounded-lg bg-white px-3 py-1.5 text-[12px] text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 cursor-pointer"
                                >
                                  Batal
                                </button>
                                <button
                                  type="button"
                                  onClick={saveEdit}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-emerald-700 cursor-pointer"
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
                        className={`transition hover:bg-zinc-50/80 ${
                          isDraft ? "bg-amber-50/35" : ""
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
                                <span className="font-medium text-zinc-900">
                                  {tx.note}
                                </span>
                                {isDraft && (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                                    Perlu dicek
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[12px] text-zinc-500">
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

                        <td className="hidden sm:table-cell whitespace-nowrap px-3 py-3 text-[12px] text-zinc-500">
                          {tx.paymentMethod === "Tidak diketahui"
                            ? "—"
                            : tx.paymentMethod}
                        </td>

                        <td
                          className={`whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums ${
                            tx.amount <= 0
                              ? "text-amber-700 font-medium"
                              : isIncome
                                ? "text-emerald-700"
                                : "text-zinc-900"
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
                                className="rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50 cursor-pointer"
                                title="Konfirmasi catatan"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => startEdit(tx)}
                              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer"
                              title="Ubah catatan"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTransaction(tx.id)}
                              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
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
