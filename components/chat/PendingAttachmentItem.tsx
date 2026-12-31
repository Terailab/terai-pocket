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
      <div className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface shadow-card">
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
          className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900/75 text-white transition hover:bg-zinc-900 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-16 max-w-[200px] shrink-0 items-center gap-2 rounded-xl border border-line bg-surface pl-2.5 pr-2 shadow-card">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-600 dark:text-foreground">
        <FileText className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-caption font-medium text-ink">
          {att.name}
        </p>
        <p className="text-caption text-muted">
          {formatFileSize(att.size)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onRemove(att.id)}
        aria-label={`Hapus ${att.name}`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-surface-muted hover:text-ink cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
