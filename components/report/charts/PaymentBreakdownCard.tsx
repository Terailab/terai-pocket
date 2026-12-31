"use client";

import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import { ChartEmptyState } from "@/components/charts/ChartEmptyState";
import { formatShortRupiah } from "@/lib/finance";
import type { PaymentBreakdownItem } from "@/lib/report";
import { formatSharePercent } from "./format-share-percent";
import { PaymentMethodIcon } from "./PaymentMethodIcon";

type SortMode = "total" | "count";

interface PaymentBreakdownCardProps {
  items: PaymentBreakdownItem[];
  activeMethod: string;
  onSelectMethod: (method: string) => void;
}

export function PaymentBreakdownCard({
  items,
  activeMethod,
  onSelectMethod,
}: PaymentBreakdownCardProps) {
  const [sortMode, setSortMode] = useState<SortMode>("total");

  const validItems = items.filter((item) => item.method !== "Tidak diketahui");
  const incompleteItems = items.filter(
    (item) => item.method === "Tidak diketahui",
  );
  const sortedValidItems = [...validItems].sort((a, b) => {
    if (sortMode === "count") {
      return b.count - a.count || b.total - a.total;
    }
    return b.total - a.total || b.count - a.count;
  });
  const sortedItems = [...sortedValidItems, ...incompleteItems];

  return (
    <div className="rounded-2xl border border-line bg-background p-4 sm:p-5 md:col-span-2 dark:bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-body font-semibold tracking-tight text-ink">
            Cara bayar favorit
          </h2>
          <p className="mt-0.5 text-caption text-muted">
            {sortMode === "total"
              ? "Urut dari nominal terbesar"
              : "Urut dari frekuensi terbanyak"}
          </p>
        </div>

        <div
          role="group"
          aria-label="Urutkan cara bayar"
          className="inline-grid h-9 shrink-0 grid-cols-2 rounded-full border border-line bg-surface p-0.5"
        >
          <button
            type="button"
            aria-pressed={sortMode === "total"}
            onClick={() => setSortMode("total")}
            className={`inline-flex h-full items-center justify-center rounded-full px-2.5 text-caption font-medium transition-colors cursor-pointer ${
              sortMode === "total"
                ? "bg-ink text-background"
                : "text-muted hover:text-ink"
            }`}
          >
            Nominal
          </button>
          <button
            type="button"
            aria-pressed={sortMode === "count"}
            onClick={() => setSortMode("count")}
            className={`inline-flex h-full items-center justify-center rounded-full px-2.5 text-caption font-medium transition-colors cursor-pointer ${
              sortMode === "count"
                ? "bg-ink text-background"
                : "text-muted hover:text-ink"
            }`}
          >
            Frekuensi
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <ChartEmptyState
          className="mt-4 h-[180px]"
          title="Belum ada transaksi keluar"
          hint="Cara bayar favorit akan muncul setelah ada pengeluaran."
        />
      ) : (
        <div className="mt-4 space-y-1">
          {sortedItems.map((item) => {
            const isIncomplete = item.method === "Tidak diketahui";
            const label = isIncomplete ? "Belum diisi" : item.method;
            const isActive = activeMethod === item.method;
            const isDimmed = activeMethod !== "all" && !isActive;
            const average =
              item.count > 0 ? Math.round(item.total / item.count) : 0;
            const fillPercent =
              item.total > 0
                ? Math.min(100, Math.max(4, item.sharePercent))
                : 0;

            return (
              <button
                key={item.method}
                type="button"
                aria-pressed={isActive}
                title={
                  isIncomplete
                    ? "Lengkapi transaksi yang belum diisi"
                    : `Saring transaksi dengan ${item.method}`
                }
                onClick={() => onSelectMethod(item.method)}
                className={`group w-full rounded-xl px-2 py-2 text-left transition cursor-pointer ${
                  isActive
                    ? "bg-surface-muted ring-1 ring-inset ring-line-strong"
                    : "hover:bg-surface-muted"
                } ${isDimmed ? "opacity-45" : "opacity-100"}`}
              >
                <span className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2.5">
                  <PaymentMethodIcon method={item.method} />

                  <span className="min-w-0">
                    <span
                      className={`block truncate font-medium ${
                        isIncomplete ? "text-muted" : "text-ink"
                      }`}
                    >
                      {label}
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-caption tabular-nums ${
                        isIncomplete ? "text-subtle" : "text-muted"
                      }`}
                    >
                      {isIncomplete
                        ? "Lengkapi cara bayar"
                        : `Rata-rata ${formatShortRupiah(average)}`}
                    </span>
                  </span>

                  <span className="flex shrink-0 flex-col items-end gap-0.5 text-right tabular-nums">
                    <span
                      className={`text-label font-semibold leading-tight ${
                        isIncomplete ? "text-muted" : "text-ink"
                      }`}
                    >
                      {isIncomplete && item.total <= 0
                        ? "—"
                        : formatShortRupiah(item.total)}
                    </span>
                    <span className="text-caption leading-tight text-muted">
                      {formatSharePercent(item.sharePercent)} · {item.count}×
                    </span>
                  </span>

                  <ChevronRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isActive
                        ? "text-ink"
                        : isIncomplete
                          ? "text-subtle"
                          : "text-subtle group-hover:translate-x-0.5 group-hover:text-ink"
                    }`}
                  />
                </span>

                <span
                  aria-hidden="true"
                  className={`mt-2 block h-1.5 w-full overflow-hidden rounded-full ${
                    isIncomplete
                      ? "border border-dashed border-line-strong bg-transparent"
                      : isActive
                        ? "bg-background dark:bg-surface"
                        : "bg-surface-muted"
                  }`}
                >
                  <span
                    className={`block h-full rounded-full transition-[width] duration-500 ${
                      isIncomplete ? "bg-line-strong" : "bg-ink"
                    }`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
