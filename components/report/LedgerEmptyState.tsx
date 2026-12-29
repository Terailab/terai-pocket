"use client";

import React from "react";
import { Search, X } from "lucide-react";

interface LedgerEmptyStateProps {
  hasAnyTransactions: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function LedgerEmptyState({
  hasAnyTransactions,
  hasActiveFilters,
  onResetFilters,
}: LedgerEmptyStateProps) {
  const title = !hasAnyTransactions
    ? "Belum ada catatan"
    : hasActiveFilters
      ? "Tidak ada catatan yang cocok"
      : "Belum ada catatan";

  const hint = !hasAnyTransactions
    ? "Catat transaksi lewat Chat untuk mulai mengisi daftar."
    : hasActiveFilters
      ? "Coba kata kunci lain atau hapus saringan yang sedang aktif."
      : "Catat transaksi lewat Chat untuk mulai mengisi daftar.";

  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-muted"
      >
        <Search className="h-4 w-4" />
      </span>
      <p className="mt-2.5 text-body font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-xs text-label text-muted">{hint}</p>
      {hasAnyTransactions && hasActiveFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-label font-medium text-ink transition hover:bg-surface-muted active:scale-[0.98] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Hapus saringan
        </button>
      )}
    </div>
  );
}
