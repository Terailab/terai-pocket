"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartEmptyState } from "@/components/charts/ChartEmptyState";
import type { SummarySnapshot } from "@/lib/schema";
import { formatShortRupiah } from "@/lib/finance";
import { CategoryIcon } from "./CategoryIcon";
import { getCategoryVisual } from "./category-visuals";
import { DonutTooltip } from "./DonutTooltip";
import { formatSharePercent } from "./format-share-percent";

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
    color: getCategoryVisual(item.category).segment,
  }));

  return (
    <div className="rounded-2xl border border-line bg-background p-4 sm:p-5 md:col-span-3 dark:bg-surface">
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
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="relative h-[185px] w-[185px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="total"
                  nameKey="category"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={donutData.length > 1 ? 1.5 : 0}
                  cornerRadius={donutData.length > 1 ? 4 : 0}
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

          <div className="w-full flex-1 space-y-1">
            {donutData.map((item) => {
              const isActive = activeCategory === item.category;
              const isDimmed = activeCategory !== "all" && !isActive;
              return (
                <button
                  key={item.category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    onSelectCategory(isActive ? "all" : item.category)
                  }
                  className={`group grid min-h-12 w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2 rounded-xl px-2 py-1.5 text-left text-label transition cursor-pointer sm:gap-x-2.5 sm:px-2.5 ${
                    isActive
                      ? "bg-surface-muted ring-1 ring-inset ring-line-strong"
                      : "hover:bg-surface-muted"
                  } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                >
                  <CategoryIcon category={item.category} />
                  <span
                    className="min-w-0 truncate font-medium text-ink"
                    title={item.category}
                  >
                    {item.category}
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-0.5 tabular-nums">
                    <span className="text-label font-semibold leading-tight text-ink">
                      {formatShortRupiah(item.total)}
                    </span>
                    <span className="text-caption leading-tight text-muted">
                      {formatSharePercent(item.sharePercent)}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isActive
                        ? "text-ink"
                        : "text-subtle group-hover:translate-x-0.5 group-hover:text-ink"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
