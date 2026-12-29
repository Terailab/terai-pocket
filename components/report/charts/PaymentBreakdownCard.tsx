"use client";

import React from "react";
import { ChartEmptyState } from "@/components/charts/ChartEmptyState";
import { formatShortRupiah } from "@/lib/finance";
import type { PaymentBreakdownItem } from "@/lib/report";

export function PaymentBreakdownCard({
  items,
}: {
  items: PaymentBreakdownItem[];
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 md:col-span-2">
      <h2 className="text-body font-semibold tracking-tight text-ink">
        Cara bayar favorit
      </h2>
      <p className="mt-0.5 text-caption text-muted">
        Yang paling sering kamu pakai
      </p>

      {items.length === 0 ? (
        <ChartEmptyState
          className="mt-4 h-[180px]"
          title="Belum ada transaksi keluar"
          hint="Cara bayar favorit akan muncul setelah ada pengeluaran."
        />
      ) : (
        <div className="mt-4 space-y-3.5">
          {items.map((item) => (
            <div key={item.method}>
              <div className="flex items-center justify-between text-caption">
                <span className="font-medium text-ink">
                  {item.method === "Tidak diketahui" ? "Belum diisi" : item.method}{" "}
                  <span className="font-normal text-muted">
                    ({item.count}×)
                  </span>
                </span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatShortRupiah(item.total)}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(4, item.sharePercent)}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
