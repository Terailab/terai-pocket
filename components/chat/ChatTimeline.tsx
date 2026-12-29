"use client";

import React from "react";
import type { ChatMessage } from "@/lib/schema";
import { ChatMessageItem } from "./ChatMessageItem";
import type { LightboxState } from "./types";

interface ChatTimelineProps {
  timelineRef: React.RefObject<HTMLDivElement | null>;
  messages: ChatMessage[];
  attachmentPreviews: Record<string, string>;
  isSending: boolean;
  isOffline: boolean;
  onUndo: (messageId: string, transactionIds: string[]) => void;
  onUndoCharts: (messageId: string, chartIds: string[]) => void;
  onOpenReport: () => void;
  onSelectFollowUp: (prompt: string) => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function ChatTimeline({
  timelineRef,
  messages,
  attachmentPreviews,
  isSending,
  isOffline,
  onUndo,
  onUndoCharts,
  onOpenReport,
  onSelectFollowUp,
  onOpenLightbox,
}: ChatTimelineProps) {
  return (
    <div
      ref={timelineRef}
      className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4 sm:gap-5">
        {messages.map((msg) => (
          <ChatMessageItem
            key={msg.id}
            msg={msg}
            attachmentPreviews={attachmentPreviews}
            isSending={isSending}
            isOffline={isOffline}
            onOpenReport={onOpenReport}
            onUndo={onUndo}
            onUndoCharts={onUndoCharts}
            onSelectFollowUp={onSelectFollowUp}
            onOpenLightbox={onOpenLightbox}
          />
        ))}

        {isSending && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-[13px] text-zinc-500 ring-1 ring-zinc-200/70 dark:bg-[#18181f] dark:text-zinc-400 dark:ring-zinc-800">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              Sedang mencatat...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
