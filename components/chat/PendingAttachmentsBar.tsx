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
        <div className="flex items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-1.5 text-caption text-danger">
          <span>{attachError}</span>
          <button
            type="button"
            onClick={onClearError}
            className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-2.5 py-1 text-label font-medium text-muted transition hover:underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}
    </div>
  );
}
