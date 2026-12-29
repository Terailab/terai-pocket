"use client";

import React from "react";
import type { ChatMessage, Transaction } from "@/lib/schema";
import { ChatMessageItem } from "./ChatMessageItem";
import { ChatQuickStart } from "./ChatQuickStart";
import { TypingIndicator } from "./TypingIndicator";
import type { LightboxState } from "./types";

interface ChatTimelineProps {
  timelineRef: React.RefObject<HTMLDivElement | null>;
  messages: ChatMessage[];
  transactions: Transaction[];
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
  transactions,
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
        {messages.length === 0 && !isSending && (
          <ChatQuickStart
            isOffline={isOffline}
            onSelect={onSelectFollowUp}
          />
        )}

        {messages.map((msg) => (
          <ChatMessageItem
            key={msg.id}
            msg={msg}
            transactions={transactions}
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

        {isSending && <TypingIndicator />}
      </div>
    </div>
  );
}
