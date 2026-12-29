"use client";

import React from "react";
import { Camera, FileText, X } from "lucide-react";
import type { PendingAttachment } from "./types";
import { formatFileSize } from "./utils/format-file-size";

interface PendingAttachmentItemProps {
  att: PendingAttachment;
  onRemove: (id: string) => void;
}

export function PendingAttachmentItem({ att, onRemove }: PendingAttachmentItemProps) {
  if (att.kind === "image" && att.previewUrl) {
    return (
      <div className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-700 dark:bg-[#18181f]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={att.previewUrl}
          alt={att.name}
          className="h-full w-full object-cover"
        />
        {att.source === "camera" && (
          <span className="absolute bottom-1 left-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/65 text-white">
            <Camera className="h-2.5 w-2.5" />
          </span>
        )}
        <button
          type="button"
          onClick={() => onRemove(att.id)}
          aria-label={`Hapus ${att.name}`}
          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900/75 text-white transition hover:bg-zinc-900 cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-16 max-w-[200px] shrink-0 items-center gap-2 rounded-xl border border-zinc-200 bg-white pl-2.5 pr-2 shadow-xs dark:border-zinc-700 dark:bg-[#18181f]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-600/20 dark:text-[#9f91ff]">
        <FileText className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-medium text-zinc-800 dark:text-zinc-100">
          {att.name}
        </p>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
          {formatFileSize(att.size)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onRemove(att.id)}
        aria-label={`Hapus ${att.name}`}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
