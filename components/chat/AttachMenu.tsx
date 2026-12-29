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
      className="absolute bottom-[calc(100%+10px)] left-0 z-30 w-60 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-[#18181f] dark:shadow-black/50"
    >
      <button
        type="button"
        role="menuitem"
        onClick={onOpenCamera}
        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-brand-50 cursor-pointer dark:hover:bg-brand-600/15"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-600/20 dark:text-[#9f91ff]">
          <Camera className="h-4.5 w-4.5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
            Kamera
          </span>
          <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
            Foto struk atau nota
          </span>
        </span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={onPickFile}
        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-zinc-50 cursor-pointer dark:hover:bg-zinc-800/80"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          <Paperclip className="h-4.5 w-4.5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
            Unggah file
          </span>
          <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
            Gambar, PDF, atau CSV
          </span>
        </span>
      </button>

      <p className="mt-1 border-t border-zinc-100 px-2.5 pb-1 pt-1.5 text-[10px] text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
        Prototype UI · maks. {MAX_ATTACHMENTS} file (10 MB)
      </p>
    </div>
  );
}
