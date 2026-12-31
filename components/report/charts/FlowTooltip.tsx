"use client";

import React from "react";
import { formatDateId, formatRupiah } from "@/lib/finance";
import { FLOW_COLORS } from "./flow-colors";
import type { CustomTooltipPayloadItem, FlowMode } from "./types";

interface FlowTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  mode: FlowMode;
  dailyTarget?: number;
}

function formatSignedRupiah(amount: number): string {
  if (amount === 0) return formatRupiah(0);
  return `${amount > 0 ? "+" : "−"}${formatRupiah(Math.abs(amount))}`;
}

function TooltipRow({
  swatch,
  label,
  value,
  emphasize = false,
}: {
  swatch: React.ReactNode;
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="inline-flex items-center gap-1.5 text-muted">
        {swatch}
        {label}
      </span>
      <span
        className={`text-ink tabular-nums ${
          emphasize ? "font-semibold" : "font-medium"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function FlowTooltip({
  active,
  payload,
  mode,
  dailyTarget = 0,
}: FlowTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const target = mode === "cumulative" ? point.idealBudgetPace : dailyTarget;
  const expenseForTarget =
    mode === "cumulative" ? point.cumulativeExpense : point.expense;
  const hasTarget = target > 0;
  const difference = expenseForTarget - target;
  const differenceLabel =
    difference > 0
      ? "Di atas target"
      : difference < 0
        ? "Di bawah target"
        : "Sesuai target";

  return (
    <div className="pointer-events-none min-w-[196px] rounded-xl border border-line bg-background px-3 py-2.5 text-caption shadow-card dark:bg-surface">
      <p className="font-semibold text-ink">{formatDateId(point.isoDate)}</p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <TooltipRow
          swatch={
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: FLOW_COLORS.income }}
            />
          }
          label="Masuk"
          value={formatRupiah(point.income)}
        />
        <TooltipRow
          swatch={
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: FLOW_COLORS.expense }}
            />
          }
          label="Keluar"
          value={formatRupiah(point.expense)}
        />

        {mode === "cumulative" && (
          <>
            <div className="my-1 border-t border-line" />
            <TooltipRow
              swatch={
                <span
                  aria-hidden="true"
                  className="h-0.5 w-3 rounded-full"
                  style={{ backgroundColor: FLOW_COLORS.cumulative }}
                />
              }
              label="Total keluar"
              value={formatRupiah(point.cumulativeExpense)}
              emphasize
            />
          </>
        )}

        {hasTarget ? (
          <>
            <div className="my-1 border-t border-line" />
            <TooltipRow
              swatch={
                <span
                  aria-hidden="true"
                  className="inline-block w-3 border-t border-dashed"
                  style={{ borderTopColor: "var(--chart-tick)" }}
                />
              }
              label={
                mode === "cumulative" ? "Batas ideal" : "Target harian"
              }
              value={formatRupiah(target)}
            />
            <TooltipRow
              swatch={<span aria-hidden="true" className="inline-block w-3" />}
              label="Selisih dari target"
              value={formatSignedRupiah(difference)}
              emphasize
            />
            <p className="text-right text-[11px] text-subtle">
              {differenceLabel}
            </p>
          </>
        ) : (
          <p className="pt-1 text-subtle">Target belum diatur</p>
        )}
      </div>
    </div>
  );
}
