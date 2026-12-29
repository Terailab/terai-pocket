"use client";

import React from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { Transaction } from "@/lib/schema";
import { formatDateId, formatRupiah } from "@/lib/finance";
import { CATEGORY_COLORS } from "@/lib/report";

interface TransactionResultCardProps {
  transaction: Transaction;
}

export function TransactionResultCard({
  transaction: tx,
}: TransactionResultCardProps) {
  const isIncome = tx.type === "income";
  const isDraft = tx.status === "draft";

  return (
    <div className="rounded-xl border border-line bg-background p-2.5">
      <div className="flex items-start gap-2.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
            isIncome
              ? "bg-success-soft text-success"
              : "bg-surface-muted text-ink"
          }`}
        >
          {isIncome ? (
            <ArrowDownLeft className="h-4 w-4" />
          ) : (
            <ArrowUpRight className="h-4 w-4" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-label font-semibold text-ink">
            {tx.note}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-caption text-muted">
            <span className="inline-flex items-center gap-1">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[tx.category] }}
              />
              {tx.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{tx.paymentMethod}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateId(tx.occurredAt)}</span>
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p
            className={`text-label font-semibold tabular-nums ${
              isIncome ? "text-success" : "text-ink"
            }`}
          >
            {isIncome ? "+" : "−"}
            {formatRupiah(tx.amount)}
          </p>
          <span
            className={`mt-1 inline-flex rounded-full px-1.5 py-0.5 text-caption font-medium leading-none ring-1 ${
              isDraft
                ? "bg-warning-soft text-warning ring-warning-border"
                : "bg-success-soft text-success ring-success-border"
            }`}
          >
            {isDraft ? "Perlu dicek" : "Tercatat"}
          </span>
        </div>
      </div>
    </div>
  );
}
