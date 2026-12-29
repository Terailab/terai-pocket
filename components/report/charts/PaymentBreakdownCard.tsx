"use client";

import React from "react";
import { formatShortRupiah } from "@/lib/finance";
import type { PaymentBreakdownItem } from "@/lib/report";

export function PaymentBreakdownCard({
  items,
}: {
  items: PaymentBreakdownItem[];
}) {
  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5 md:col-span-2 dark:border-zinc-800 dark:bg-[#18181f]">
      <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Cara bayar favorit
      </h2>
      <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
        Yang paling sering kamu pakai
      </p>

      {items.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center text-[13px] text-zinc-400">
          Belum ada transaksi keluar.
        </div>
      ) : (
        <div className="mt-4 space-y-3.5">
          {items.map((item) => (
            <div key={item.method}>
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {item.method === "Tidak diketahui" ? "Belum diisi" : item.method}{" "}
                  <span className="font-normal text-zinc-400 dark:text-zinc-500">
                    ({item.count}×)
                  </span>
                </span>
                <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                  {formatShortRupiah(item.total)}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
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
