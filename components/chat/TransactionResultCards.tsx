"use client";

import React from "react";
import type { Transaction } from "@/lib/schema";
import { TransactionResultCard } from "./TransactionResultCard";

interface TransactionResultCardsProps {
  transactions: Transaction[];
  transactionIds: string[];
}

export function TransactionResultCards({
  transactions,
  transactionIds,
}: TransactionResultCardsProps) {
  if (transactionIds.length === 0) return null;

  const byId = new Map(transactions.map((tx) => [tx.id, tx]));
  const seen = new Set<string>();
  const rows: Transaction[] = [];

  for (const id of transactionIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const tx = byId.get(id);
    if (tx) rows.push(tx);
  }

  if (rows.length === 0) return null;

  return (
    <div className="mt-2.5 space-y-1.5">
      {rows.map((tx) => (
        <TransactionResultCard key={tx.id} transaction={tx} />
      ))}
    </div>
  );
}
