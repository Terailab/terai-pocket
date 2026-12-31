"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { formatDateId } from "@/lib/finance";
import type { TransactionStatus } from "@/lib/schema";
import type { StatusFilter } from "./types";

function formatDateFilterLabel(dateFilter: string): string {
  if (!dateFilter.includes("..")) return formatDateId(dateFilter);
  const [startIso, endIso] = dateFilter.split("..");
  return `${formatDateId(startIso)}–${formatDateId(endIso)}`;
}

interface LedgerHeaderProps {
  categoryFilter: string;
  onClearCategory: () => void;
  dateFilter: string;
  onClearDate: () => void;
  paymentMethodFilter: string;
  onClearPaymentMethod: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  transactionsLength: number;
  confirmedCount: number;
  draftCount: number;
}

export function LedgerHeader({
  categoryFilter,
  onClearCategory,
  dateFilter,
  onClearDate,
  paymentMethodFilter,
  onClearPaymentMethod,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  transactionsLength,
  confirmedCount,
  draftCount,
}: LedgerHeaderProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-body font-semibold tracking-tight text-ink">
          Daftar catatan
        </h2>
        {categoryFilter !== "all" && (
          <button
            type="button"
            onClick={onClearCategory}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-caption font-medium text-background cursor-pointer"
          >
            {categoryFilter}
            <X className="h-3 w-3" />
          </button>
        )}
        {dateFilter !== "all" && (
          <button
            type="button"
            onClick={onClearDate}
            aria-label={`Hapus saringan tanggal ${formatDateFilterLabel(dateFilter)}`}
            title={`Hapus saringan tanggal ${formatDateFilterLabel(dateFilter)}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-caption font-medium text-background tabular-nums cursor-pointer"
          >
            {formatDateFilterLabel(dateFilter)}
            <X className="h-3 w-3" />
          </button>
        )}
        {paymentMethodFilter !== "all" && (
          <button
            type="button"
            onClick={onClearPaymentMethod}
            aria-label={`Hapus saringan cara bayar ${
              paymentMethodFilter === "Tidak diketahui"
                ? "Belum diisi"
                : paymentMethodFilter
            }`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-caption font-medium text-background cursor-pointer"
          >
            {paymentMethodFilter === "Tidak diketahui"
              ? "Belum diisi"
              : paymentMethodFilter}
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <div className="relative flex-1 sm:flex-none">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari catatan..."
            aria-label="Cari catatan transaksi"
            className="min-h-11 w-full rounded-xl border border-line bg-surface-muted py-1.5 pl-8 pr-3 text-label text-ink placeholder:text-subtle focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500/25 sm:w-44"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as "all" | TransactionStatus)}
          aria-label="Saring status catatan"
          className="min-h-11 shrink-0 rounded-xl border border-line bg-surface-muted px-2.5 py-1.5 text-label text-ink focus:outline-none focus:ring-2 focus:ring-brand-500/25 cursor-pointer"
        >
          <option value="all">Semua ({transactionsLength})</option>
          <option value="confirmed">Tercatat ({confirmedCount})</option>
          <option value="draft">Perlu dicek ({draftCount})</option>
        </select>
      </div>
    </div>
  );
}
