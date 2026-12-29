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
  onDeleteTransaction: (id: string) => void;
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
  if (groupedTransactions.length === 0) {
    return (
      <div className="px-6 py-12 text-center text-[13px] text-zinc-500 dark:text-zinc-400">
        Belum ada catatan yang cocok dengan saringan ini.
      </div>
    );
  }

  return (
    <>
      {groupedTransactions.map((group) => (
        <div
          key={group.dateIso}
          className="border-b border-zinc-100 last:border-b-0 dark:border-zinc-800"
        >
          <div className="flex items-center justify-between bg-zinc-50/80 px-4 py-2 text-[11px] font-medium text-zinc-500 dark:bg-zinc-900/70 dark:text-zinc-400">
            <span>{group.label}</span>
            {group.expenseTotal > 0 && (
              <span className="tabular-nums">
                -{formatRupiah(group.expenseTotal)}
              </span>
            )}
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {group.items.map((tx) => {
              const isEditing = editingId === tx.id && editDraft !== null;
              if (isEditing && editDraft) {
                return (
                  <div
                    key={tx.id}
                    className="bg-zinc-50/90 p-3.5 dark:bg-zinc-900/70"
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
