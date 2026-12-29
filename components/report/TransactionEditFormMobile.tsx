"use client";

import React from "react";
import { Check } from "lucide-react";
import {
  PAYMENT_METHODS,
  TRANSACTION_CATEGORIES,
  type PaymentMethod,
  type TransactionCategory,
  type TransactionStatus,
  type TransactionType,
} from "@/lib/schema";
import type { EditDraftState, EditDraftSetter } from "./types";

interface TransactionEditFormMobileProps {
  editDraft: EditDraftState;
  setEditDraft: EditDraftSetter;
  onCancel: () => void;
  onSave: () => void;
}

const FIELD_CLASS =
  "col-span-1 min-h-11 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-label text-ink placeholder:text-subtle focus:border-brand-500 focus:outline-none";

export function TransactionEditFormMobile({
  editDraft,
  setEditDraft,
  onCancel,
  onSave,
}: TransactionEditFormMobileProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <input
        type="date"
        value={editDraft.occurredAt}
        onChange={(e) =>
          setEditDraft({ ...editDraft, occurredAt: e.target.value })
        }
        className={FIELD_CLASS}
      />
      <select
        value={editDraft.type}
        onChange={(e) =>
          setEditDraft({ ...editDraft, type: e.target.value as TransactionType })
        }
        className={FIELD_CLASS}
      >
        <option value="expense">Uang keluar</option>
        <option value="income">Uang masuk</option>
      </select>
      <input
        type="text"
        value={editDraft.note}
        onChange={(e) => setEditDraft({ ...editDraft, note: e.target.value })}
        placeholder="Catatan"
        className="col-span-2 min-h-11 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-label text-ink placeholder:text-subtle focus:border-brand-500 focus:outline-none"
      />
      <input
        type="text"
        inputMode="numeric"
        value={editDraft.amount}
        onChange={(e) => setEditDraft({ ...editDraft, amount: e.target.value })}
        placeholder="Nominal"
        className="col-span-1 min-h-11 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-label tabular-nums text-ink placeholder:text-subtle focus:border-brand-500 focus:outline-none"
      />
      <select
        value={editDraft.status}
        onChange={(e) =>
          setEditDraft({
            ...editDraft,
            status: e.target.value as TransactionStatus,
          })
        }
        className={FIELD_CLASS}
      >
        <option value="confirmed">Tercatat</option>
        <option value="draft">Perlu dicek</option>
      </select>
      <select
        value={editDraft.category}
        onChange={(e) =>
          setEditDraft({
            ...editDraft,
            category: e.target.value as TransactionCategory,
          })
        }
        className={FIELD_CLASS}
      >
        {TRANSACTION_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
      <select
        value={editDraft.paymentMethod}
        onChange={(e) =>
          setEditDraft({
            ...editDraft,
            paymentMethod: e.target.value as PaymentMethod,
          })
        }
        className={FIELD_CLASS}
      >
        {PAYMENT_METHODS.map((pm) => (
          <option key={pm} value={pm}>
            {pm}
          </option>
        ))}
      </select>
      <div className="col-span-2 mt-1 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-xl border border-line bg-surface px-3.5 py-1.5 text-label text-ink cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-1.5 text-label font-medium text-white cursor-pointer"
        >
          <Check className="h-3.5 w-3.5" />
          Simpan
        </button>
      </div>
    </div>
  );
}
