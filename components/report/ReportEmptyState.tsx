"use client";

import React from "react";
import { FileText, MessageCirclePlus } from "lucide-react";

interface ReportEmptyStateProps {
  monthLabel: string;
  onOpenChat: () => void;
}

export function ReportEmptyState({
  monthLabel,
  onOpenChat,
}: ReportEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface/70 px-5 py-10 text-center shadow-card">
      <span
        aria-hidden="true"
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-600 dark:text-brand-400"
      >
        <FileText className="h-5 w-5" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-ink">
        Belum ada catatan di {monthLabel}
      </h2>
      <p className="mx-auto mt-1 max-w-sm text-body text-muted">
        Tulis transaksi pertamamu di Chat, atau pilih bulan lain untuk melihat
        catatan yang sudah ada.
      </p>
      <button
        type="button"
        onClick={onOpenChat}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-label font-medium text-white transition hover:bg-brand-700 active:scale-[0.98] cursor-pointer"
      >
        <MessageCirclePlus className="h-4 w-4" />
        Catat lewat Chat
      </button>
    </div>
  );
}
