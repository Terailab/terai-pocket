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
  onDeleteTransaction: (id: string) => void;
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
      {filteredTransactions.length === 0 ? (
        <div className="px-6 py-12 text-center text-[13px] text-zinc-400">
          Belum ada catatan yang cocok dengan saringan ini.
        </div>
      ) : (
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-zinc-100 text-[11px] font-medium text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
            <tr>
              <th className="px-5 py-2.5">Catatan</th>
              <th className="hidden sm:table-cell px-3 py-2.5">Cara bayar</th>
              <th className="px-3 py-2.5 text-right">Jumlah</th>
              <th className="px-4 py-2.5 text-right w-24"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filteredTransactions.map((tx) => {
              const isEditing = editingId === tx.id && editDraft !== null;
              if (isEditing && editDraft) {
                return (
                  <tr
                    key={tx.id}
                    className="bg-zinc-50/80 dark:bg-zinc-900/70"
                  >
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
      )}
    </div>
  );
}
