"use client";

import React from "react";
import type { ChatMessage } from "@/lib/schema";
import { RichText } from "@/components/ui/RichText";
import type { LightboxState } from "./types";
import { FollowUpChips } from "./FollowUpChips";
import { MessageActions } from "./MessageActions";
import { UserMessageBubble } from "./UserMessageBubble";
import { formatTime } from "./utils/format-time";

interface ChatMessageItemProps {
  msg: ChatMessage;
  attachmentPreviews: Record<string, string>;
  isSending: boolean;
  isOffline: boolean;
  onOpenReport: () => void;
  onUndo: (messageId: string, transactionIds: string[]) => void;
  onUndoCharts: (messageId: string, chartIds: string[]) => void;
  onSelectFollowUp: (prompt: string) => void;
  onOpenLightbox: (state: LightboxState) => void;
}

export function ChatMessageItem({
  msg,
  attachmentPreviews,
  isSending,
  isOffline,
  onOpenReport,
  onUndo,
  onUndoCharts,
  onSelectFollowUp,
  onOpenLightbox,
}: ChatMessageItemProps) {
  const isUser = msg.role === "user";
  const hasUndo =
    !isUser &&
    Boolean(msg.undoTransactionIds && msg.undoTransactionIds.length > 0);
  const hasChartUndo =
    !isUser && Boolean(msg.undoChartIds && msg.undoChartIds.length > 0);

  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[88%] rounded-xl px-3.5 py-2.5 sm:max-w-[78%] sm:px-4 sm:py-3 ${
          isUser
            ? "rounded-br-xs bg-brand-600 text-white"
            : "rounded-bl-xs border border-zinc-200/90 bg-white text-zinc-800 dark:border-zinc-800 dark:bg-[#18181f] dark:text-zinc-200"
        }`}
      >
        {isUser ? (
          <UserMessageBubble
            msg={msg}
            attachmentPreviews={attachmentPreviews}
            onOpenLightbox={onOpenLightbox}
          />
        ) : (
          <RichText content={msg.content} />
        )}

        {(hasUndo || hasChartUndo) && (
          <MessageActions
            messageId={msg.id}
            undone={msg.undone}
            undoTransactionIds={msg.undoTransactionIds}
            undoChartIds={msg.undoChartIds}
            onOpenReport={onOpenReport}
            onUndo={onUndo}
            onUndoCharts={onUndoCharts}
          />
        )}
      </div>

      <span className="mt-1 px-1 text-[11px] text-zinc-500 dark:text-zinc-400">
        {formatTime(msg.timestamp)}
      </span>

      {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
        <FollowUpChips
          prompts={msg.suggestedFollowUps}
          isSending={isSending}
          isOffline={isOffline}
          onSelect={onSelectFollowUp}
        />
      )}
    </div>
  );
}
