"use client";

import React from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import type { Transaction } from "@/lib/schema";
import { formatDateId, formatRupiah } from "@/lib/finance";
import { CATEGORY_COLORS } from "@/lib/report";
import { DraftBadge } from "./DraftBadge";

interface DesktopTransactionItemProps {
  tx: Transaction;
  onStartEdit: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
}

export function DesktopTransactionItem({
  tx,
  onStartEdit,
  onDeleteTransaction,
  onUpdateTransaction,
}: DesktopTransactionItemProps) {
  const isIncome = tx.type === "income";
  const isDraft = tx.status === "draft";
  const dotColor = CATEGORY_COLORS[tx.category] ?? "#64748b";

  return (
    <tr
      className={`transition hover:bg-surface-muted ${
        isDraft ? "bg-warning-soft/40" : ""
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
              <span className="font-medium text-ink">
                {tx.note}
              </span>
              {isDraft && <DraftBadge />}
            </div>
            <div className="mt-0.5 text-caption text-muted">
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

      <td className="hidden sm:table-cell whitespace-nowrap px-3 py-3 text-caption text-muted">
        {tx.paymentMethod === "Tidak diketahui" ? "—" : tx.paymentMethod}
      </td>

      <td
        className={`whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums ${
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-brand-600 transition hover:bg-brand-soft cursor-pointer dark:text-brand-400"
              title="Konfirmasi catatan"
            >
              <Check className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartEdit(tx)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-subtle transition hover:bg-surface-muted hover:text-ink cursor-pointer"
            title="Ubah catatan"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteTransaction(tx)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-subtle transition hover:bg-danger-soft hover:text-danger cursor-pointer"
            title="Hapus catatan"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
