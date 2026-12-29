"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import type { SummarySnapshot } from "@/lib/schema";

interface BudgetEditorProps {
  summary: SummarySnapshot;
  budgetInput: string;
  setBudgetInput: (value: string) => void;
  showReset: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onResetToIncome: () => void;
  onClose: () => void;
}

export function BudgetEditor({
  summary,
  budgetInput,
  setBudgetInput,
  showReset,
  onSubmit,
  onResetToIncome,
  onClose,
}: BudgetEditorProps) {
  return (
    <form
      onSubmit={onSubmit}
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
      {showReset && (
        <button
          type="button"
          onClick={onResetToIncome}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[12px] text-zinc-600 hover:bg-zinc-200 cursor-pointer dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          <RotateCcw className="h-3 w-3" />
          Ikut uang masuk
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="ml-auto text-[12px] text-zinc-500 hover:text-zinc-900 cursor-pointer dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        Batal
      </button>
    </form>
  );
}
