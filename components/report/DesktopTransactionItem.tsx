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
  onDeleteTransaction: (id: string) => void;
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
              {isDraft && <DraftBadge />}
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
        {tx.paymentMethod === "Tidak diketahui" ? "—" : tx.paymentMethod}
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
            onClick={() => onStartEdit(tx)}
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
}
