"use client";

import React from "react";
import { Camera, Paperclip } from "lucide-react";
import { MAX_ATTACHMENTS } from "./constants";

interface AttachMenuProps {
  onOpenCamera: () => void;
  onPickFile: () => void;
}

export function AttachMenu({ onOpenCamera, onPickFile }: AttachMenuProps) {
  return (
    <div
      role="menu"
      className="absolute bottom-[calc(100%+10px)] left-0 z-30 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-float"
    >
      <button
        type="button"
        role="menuitem"
        onClick={onOpenCamera}
        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-brand-soft cursor-pointer"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-600 dark:text-foreground">
          <Camera className="h-4.5 w-4.5" />
        </span>
        <span className="min-w-0">
          <span className="block text-label font-semibold text-ink">
            Kamera
          </span>
          <span className="block text-caption text-muted">
            Foto struk atau nota
          </span>
        </span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={onPickFile}
        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-surface-muted cursor-pointer"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted">
          <Paperclip className="h-4.5 w-4.5" />
        </span>
        <span className="min-w-0">
          <span className="block text-label font-semibold text-ink">
            Unggah file
          </span>
          <span className="block text-caption text-muted">
            Gambar, PDF, atau CSV
          </span>
        </span>
      </button>

      <p className="mt-1 border-t border-line px-2.5 pb-1 pt-1.5 text-caption text-subtle">
        Maks. {MAX_ATTACHMENTS} file · 10 MB per file
      </p>
    </div>
  );
}
