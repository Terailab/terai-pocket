"use client";

import React from "react";
import { PendingAttachmentItem } from "./PendingAttachmentItem";
import type { PendingAttachment } from "./types";

interface PendingAttachmentsBarProps {
  pendingAttachments: PendingAttachment[];
  attachError: string | null;
  onRemove: (id: string) => void;
  onClearError: () => void;
}

export function PendingAttachmentsBar({
  pendingAttachments,
  attachError,
  onRemove,
  onClearError,
}: PendingAttachmentsBarProps) {
  if (pendingAttachments.length === 0 && !attachError) return null;

  return (
    <div data-no-swipe className="mb-2 space-y-1.5">
      {pendingAttachments.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {pendingAttachments.map((att) => (
            <PendingAttachmentItem key={att.id} att={att} onRemove={onRemove} />
          ))}
        </div>
      )}

      {attachError && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200/80 bg-rose-50 px-3 py-1.5 text-[12px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
          <span>{attachError}</span>
          <button
            type="button"
            onClick={onClearError}
            className="shrink-0 text-[11px] font-medium hover:underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}
    </div>
  );
}
