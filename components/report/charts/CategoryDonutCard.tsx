"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartEmptyState } from "@/components/charts/ChartEmptyState";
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
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 md:col-span-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-body font-semibold tracking-tight text-ink">
            Uangnya pergi ke mana?
          </h2>
          <p className="mt-0.5 text-caption text-muted">
            Klik kategori untuk menyaring daftar di bawah
          </p>
        </div>
        {activeCategory !== "all" && (
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-label font-medium text-muted transition hover:bg-line hover:text-ink cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {donutData.length === 0 ? (
        <ChartEmptyState
          className="mt-4 h-[200px]"
          title="Belum ada uang keluar"
          hint="Catat pengeluaran lewat Chat agar rincian kategori muncul di sini."
        />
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
              <span className="text-caption font-medium text-muted">
                Total keluar
              </span>
              <span className="mt-0.5 text-base font-bold tracking-tight text-ink tabular-nums">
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
                  className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-label transition cursor-pointer ${
                    isActive
                      ? "bg-surface-muted ring-1 ring-line-strong"
                      : "hover:bg-surface-muted"
                  } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-ink">
                      {item.category}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">
                    <strong className="font-semibold text-ink">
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
