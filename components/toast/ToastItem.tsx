"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { ToastItem as ToastItemType } from "./types";

interface ToastItemProps {
  toast: ToastItemType;
  onDismiss: (id: string) => void;
}

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const Icon =
    toast.tone === "success"
      ? CheckCircle2
      : toast.tone === "error"
        ? AlertCircle
        : Info;
  const iconClass =
    toast.tone === "error"
      ? "text-danger"
      : toast.tone === "success"
        ? "text-success"
        : "text-brand-600 dark:text-brand-400";

  return (
    <div
      className="animate-toast-in flex w-full max-w-sm items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-card"
      role={toast.tone === "error" ? "alert" : "status"}
    >
      <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} />
      <p className="flex-1 text-label text-ink">{toast.message}</p>
      {toast.actionLabel && (
        <button
          type="button"
          onClick={() => {
            toast.onAction?.();
            onDismiss(toast.id);
          }}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-2.5 text-label font-medium text-brand-600 transition hover:underline cursor-pointer dark:text-brand-400"
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-surface-muted hover:text-ink cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
