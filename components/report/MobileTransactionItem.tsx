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
  onDeleteTransaction: (tx: Transaction) => void;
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
      className={`px-4 py-3 ${isDraft ? "bg-warning-soft/40" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: dotColor }}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-body font-medium text-ink">
                {tx.note}
              </span>
              {isDraft && <DraftBadge />}
            </div>
            <p className="mt-0.5 text-caption text-muted">
              {formatDateId(tx.occurredAt)} · {tx.category}
              {tx.paymentMethod !== "Tidak diketahui"
                ? ` · ${tx.paymentMethod}`
                : ""}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 text-body font-semibold tabular-nums ${
            tx.amount <= 0
              ? "text-warning font-medium"
              : isIncome
                ? "text-brand-600 dark:text-brand-400"
                : "text-ink"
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
            className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-brand-soft px-2.5 py-1 text-label font-medium text-brand-700 cursor-pointer dark:text-brand-300"
          >
            <Check className="h-4 w-4" />
            Konfirmasi
          </button>
        )}
        <button
          type="button"
          onClick={() => onStartEdit(tx)}
          aria-label={`Ubah catatan ${tx.note}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface-muted px-2.5 text-caption text-muted ring-1 ring-line cursor-pointer"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDeleteTransaction(tx)}
          aria-label={`Hapus catatan ${tx.note}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface-muted px-2.5 text-caption text-danger ring-1 ring-line cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
