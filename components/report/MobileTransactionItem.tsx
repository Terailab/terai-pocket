"use client";

import React from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import type { Transaction } from "@/lib/schema";
import { formatDateId, formatRupiah } from "@/lib/finance";
import { CATEGORY_COLORS } from "@/lib/report";
import { DraftBadge } from "./DraftBadge";

interface MobileTransactionItemProps {
  tx: Transaction;
  onStartEdit: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
}

export function MobileTransactionItem({
  tx,
  onStartEdit,
  onDeleteTransaction,
  onUpdateTransaction,
}: MobileTransactionItemProps) {
  const isIncome = tx.type === "income";
  const isDraft = tx.status === "draft";
  const dotColor = CATEGORY_COLORS[tx.category] ?? "#64748b";

  return (
    <div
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
              {isDraft && <DraftBadge />}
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
          onClick={() => onStartEdit(tx)}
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
}
