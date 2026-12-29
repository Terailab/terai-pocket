"use client";

import React from "react";
import type { SummarySnapshot, Transaction } from "@/lib/schema";
import { DesktopLedgerTable } from "./DesktopLedgerTable";
import { LedgerHeader } from "./LedgerHeader";
import { MobileLedger } from "./MobileLedger";
import type {
  EditDraftState,
  EditDraftSetter,
  StatusFilter,
  TransactionGroup,
} from "./types";

interface LedgerSectionProps {
  tableSectionRef: React.RefObject<HTMLDivElement | null>;
  summary: SummarySnapshot;
  transactionsLength: number;
  filteredTransactions: Transaction[];
  groupedTransactions: TransactionGroup[];
  categoryFilter: string;
  onClearCategory: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  editingId: string | null;
  editDraft: EditDraftState | null;
  setEditDraft: EditDraftSetter;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onStartEdit: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
}

export function LedgerSection({
  tableSectionRef,
  summary,
  transactionsLength,
  filteredTransactions,
  groupedTransactions,
  categoryFilter,
  onClearCategory,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  editingId,
  editDraft,
  setEditDraft,
  onCancelEdit,
  onSaveEdit,
  onStartEdit,
  onDeleteTransaction,
  onUpdateTransaction,
}: LedgerSectionProps) {
  return (
    <div
      ref={tableSectionRef}
      className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-[#18181f]"
    >
      <LedgerHeader
        categoryFilter={categoryFilter}
        onClearCategory={onClearCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        statusFilter={statusFilter}
        onStatusChange={onStatusChange}
        transactionsLength={transactionsLength}
        confirmedCount={summary.confirmedCount}
        draftCount={summary.draftCount}
      />

      <div className="sm:hidden">
        <MobileLedger
          groupedTransactions={groupedTransactions}
          editingId={editingId}
          editDraft={editDraft}
          setEditDraft={setEditDraft}
          onCancelEdit={onCancelEdit}
          onSaveEdit={onSaveEdit}
          onStartEdit={onStartEdit}
          onDeleteTransaction={onDeleteTransaction}
          onUpdateTransaction={onUpdateTransaction}
        />
      </div>

      <DesktopLedgerTable
        filteredTransactions={filteredTransactions}
        editingId={editingId}
        editDraft={editDraft}
        setEditDraft={setEditDraft}
        onCancelEdit={onCancelEdit}
        onSaveEdit={onSaveEdit}
        onStartEdit={onStartEdit}
        onDeleteTransaction={onDeleteTransaction}
        onUpdateTransaction={onUpdateTransaction}
      />
    </div>
  );
}
