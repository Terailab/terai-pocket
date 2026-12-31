"use client";

import React from "react";
import type { SummarySnapshot, Transaction } from "@/lib/schema";
import { DesktopLedgerTable } from "./DesktopLedgerTable";
import { LedgerEmptyState } from "./LedgerEmptyState";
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
  dateFilter: string;
  onClearDate: () => void;
  paymentMethodFilter: string;
  onClearPaymentMethod: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  onResetFilters: () => void;
  editingId: string | null;
  editDraft: EditDraftState | null;
  setEditDraft: EditDraftSetter;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onStartEdit: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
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
  dateFilter,
  onClearDate,
  paymentMethodFilter,
  onClearPaymentMethod,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  onResetFilters,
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
      className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
    >
      <LedgerHeader
        categoryFilter={categoryFilter}
        onClearCategory={onClearCategory}
        dateFilter={dateFilter}
        onClearDate={onClearDate}
        paymentMethodFilter={paymentMethodFilter}
        onClearPaymentMethod={onClearPaymentMethod}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        statusFilter={statusFilter}
        onStatusChange={onStatusChange}
        transactionsLength={transactionsLength}
        confirmedCount={summary.confirmedCount}
        draftCount={summary.draftCount}
      />

      {filteredTransactions.length === 0 ? (
        <LedgerEmptyState
          hasAnyTransactions={transactionsLength > 0}
          hasActiveFilters={
            searchQuery.trim() !== "" ||
            categoryFilter !== "all" ||
            dateFilter !== "all" ||
            paymentMethodFilter !== "all" ||
            statusFilter !== "all"
          }
          onResetFilters={onResetFilters}
        />
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
