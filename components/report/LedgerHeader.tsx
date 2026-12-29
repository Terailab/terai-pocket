"use client";

import React from "react";
import { Search, X } from "lucide-react";
import type { TransactionStatus } from "@/lib/schema";
import type { StatusFilter } from "./types";

interface LedgerHeaderProps {
  categoryFilter: string;
  onClearCategory: () => void;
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
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  transactionsLength,
  confirmedCount,
  draftCount,
}: LedgerHeaderProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-zinc-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-zinc-800">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Daftar catatan
        </h2>
        {categoryFilter !== "all" && (
          <button
            type="button"
            onClick={onClearCategory}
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
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari catatan..."
            aria-label="Cari catatan transaksi"
            className="min-h-[38px] w-full rounded-xl bg-zinc-50 py-1.5 pl-8 pr-3 text-[12px] text-zinc-800 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:w-44 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as "all" | TransactionStatus)}
          aria-label="Saring status catatan"
          className="min-h-[38px] shrink-0 rounded-xl bg-zinc-50 px-2.5 py-1.5 text-[12px] text-zinc-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 cursor-pointer dark:bg-zinc-900 dark:text-zinc-200"
        >
          <option value="all">Semua ({transactionsLength})</option>
          <option value="confirmed">Tercatat ({confirmedCount})</option>
          <option value="draft">Perlu dicek ({draftCount})</option>
        </select>
      </div>
    </div>
  );
}
