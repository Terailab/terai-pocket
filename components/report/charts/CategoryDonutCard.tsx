"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { SummarySnapshot } from "@/lib/schema";
import { formatShortRupiah } from "@/lib/finance";
import { CATEGORY_COLORS } from "@/lib/report";
import { DonutTooltip } from "./DonutTooltip";

interface CategoryDonutCardProps {
  summary: SummarySnapshot;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryDonutCard({
  summary,
  activeCategory,
  onSelectCategory,
}: CategoryDonutCardProps) {
  const donutData = summary.categoryBreakdown.map((item) => ({
    ...item,
    color: CATEGORY_COLORS[item.category] ?? "#64748b",
  }));

  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5 md:col-span-3 dark:border-zinc-800 dark:bg-[#18181f]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Uangnya pergi ke mana?
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
            Klik kategori untuk menyaring daftar di bawah
          </p>
        </div>
        {activeCategory !== "all" && (
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:bg-zinc-200 cursor-pointer dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            Reset
          </button>
        )}
      </div>

      {donutData.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center text-[13px] text-zinc-400">
          Belum ada uang keluar bulan ini.
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-[185px] w-[185px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="total"
                  nameKey="category"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={2.5}
                  cornerRadius={5}
                  stroke="none"
                  onClick={(_data, index) => {
                    const target = donutData[index];
                    if (!target) return;
                    onSelectCategory(
                      activeCategory === target.category
                        ? "all"
                        : target.category,
                    );
                  }}
                >
                  {donutData.map((entry) => {
                    const isDimmed =
                      activeCategory !== "all" &&
                      activeCategory !== entry.category;
                    return (
                      <Cell
                        key={entry.category}
                        fill={entry.color}
                        opacity={isDimmed ? 0.25 : 1}
                        className="cursor-pointer transition-opacity duration-200 outline-none"
                      />
                    );
                  })}
                </Pie>
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-medium text-zinc-400">
                Total keluar
              </span>
              <span className="mt-0.5 text-[15px] font-bold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-100">
                {formatShortRupiah(summary.expense)}
              </span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-1.5">
            {donutData.map((item) => {
              const isActive = activeCategory === item.category;
              const isDimmed = activeCategory !== "all" && !isActive;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    onSelectCategory(isActive ? "all" : item.category)
                  }
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[12px] transition cursor-pointer ${
                    isActive
                      ? "bg-zinc-100 ring-1 ring-zinc-300 dark:bg-zinc-800 dark:ring-zinc-600"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                  } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
                      {item.category}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400">
                    <strong className="font-semibold text-zinc-800 dark:text-zinc-100">
                      {formatShortRupiah(item.total)}
                    </strong>{" "}
                    · {item.sharePercent.toFixed(0)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
