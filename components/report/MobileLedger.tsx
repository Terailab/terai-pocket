"use client";

import React from "react";
import type { Transaction } from "@/lib/schema";
import { formatRupiah } from "@/lib/finance";
import { MobileTransactionItem } from "./MobileTransactionItem";
import { TransactionEditFormMobile } from "./TransactionEditFormMobile";
import type { EditDraftState, EditDraftSetter, TransactionGroup } from "./types";

interface MobileLedgerProps {
  groupedTransactions: TransactionGroup[];
  editingId: string | null;
  editDraft: EditDraftState | null;
  setEditDraft: EditDraftSetter;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onStartEdit: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
}

export function MobileLedger({
  groupedTransactions,
  editingId,
  editDraft,
  setEditDraft,
  onCancelEdit,
  onSaveEdit,
  onStartEdit,
  onDeleteTransaction,
  onUpdateTransaction,
}: MobileLedgerProps) {
  return (
    <>
      {groupedTransactions.map((group) => (
        <div
          key={group.dateIso}
          className="border-b border-line last:border-b-0"
        >
          <div className="flex items-center justify-between bg-surface-muted px-4 py-2 text-caption font-medium text-muted">
            <span>{group.label}</span>
            {group.expenseTotal > 0 && (
              <span className="tabular-nums">
                -{formatRupiah(group.expenseTotal)}
              </span>
            )}
          </div>
          <div className="divide-y divide-line">
            {group.items.map((tx) => {
              const isEditing = editingId === tx.id && editDraft !== null;
              if (isEditing && editDraft) {
                return (
                  <div
                    key={tx.id}
                    className="bg-surface-muted p-3.5"
                  >
                    <TransactionEditFormMobile
                      editDraft={editDraft}
                      setEditDraft={setEditDraft}
                      onCancel={onCancelEdit}
                      onSave={onSaveEdit}
                    />
                  </div>
                );
              }
              return (
                <MobileTransactionItem
                  key={tx.id}
                  tx={tx}
                  onStartEdit={onStartEdit}
                  onDeleteTransaction={onDeleteTransaction}
                  onUpdateTransaction={onUpdateTransaction}
                />
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
