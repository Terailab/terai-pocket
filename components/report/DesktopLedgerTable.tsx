"use client";

import React from "react";
import type { Transaction } from "@/lib/schema";
import { DesktopTransactionItem } from "./DesktopTransactionItem";
import { TransactionEditFormDesktop } from "./TransactionEditFormDesktop";
import type { EditDraftState, EditDraftSetter } from "./types";

interface DesktopLedgerTableProps {
  filteredTransactions: Transaction[];
  editingId: string | null;
  editDraft: EditDraftState | null;
  setEditDraft: EditDraftSetter;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onStartEdit: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
}

export function DesktopLedgerTable({
  filteredTransactions,
  editingId,
  editDraft,
  setEditDraft,
  onCancelEdit,
  onSaveEdit,
  onStartEdit,
  onDeleteTransaction,
  onUpdateTransaction,
}: DesktopLedgerTableProps) {
  return (
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full text-left text-label">
        <thead className="border-b border-line text-caption font-medium text-subtle">
          <tr>
            <th className="px-5 py-2.5">Catatan</th>
            <th className="hidden sm:table-cell px-3 py-2.5">Cara bayar</th>
            <th className="px-3 py-2.5 text-right">Jumlah</th>
            <th className="px-4 py-2.5 text-right w-40"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {filteredTransactions.map((tx) => {
            const isEditing = editingId === tx.id && editDraft !== null;
            if (isEditing && editDraft) {
              return (
                <tr key={tx.id} className="bg-surface-muted">
                  <td colSpan={4} className="p-4">
                    <TransactionEditFormDesktop
                      editDraft={editDraft}
                      setEditDraft={setEditDraft}
                      onCancel={onCancelEdit}
                      onSave={onSaveEdit}
                    />
                  </td>
                </tr>
              );
            }
            return (
              <DesktopTransactionItem
                key={tx.id}
                tx={tx}
                onStartEdit={onStartEdit}
                onDeleteTransaction={onDeleteTransaction}
                onUpdateTransaction={onUpdateTransaction}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
