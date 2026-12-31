"use client";

import React from "react";
import type { ChatMessage, Transaction } from "@/lib/schema";
import { RichText } from "@/components/ui/RichText";
import type { LightboxState } from "./types";
import { AssistantAvatar } from "./AssistantAvatar";
import { FollowUpChips } from "./FollowUpChips";
import { MessageActions } from "./MessageActions";
import { TransactionResultCards } from "./TransactionResultCards";
import { UserMessageBubble } from "./UserMessageBubble";
import { formatTime } from "./utils/format-time";

interface ChatMessageItemProps {
  msg: ChatMessage;
  transactions: Transaction[];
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
  transactions,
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
  const resultTransactionIds = [
    ...(msg.undoTransactionIds ?? []),
    ...(msg.draftTransactionIds ?? []),
  ];

  return (
    <div
      className={`flex w-full gap-2.5 ${
        isUser ? "justify-end" : "items-start"
      }`}
    >
      {!isUser && <AssistantAvatar />}

      <div
        className={`flex min-w-0 flex-col ${
          isUser
            ? "max-w-[88%] items-end sm:max-w-[78%]"
            : "max-w-[calc(100%-2.625rem)] items-start sm:max-w-[78%]"
        }`}
      >
        <div
          className={`rounded-2xl px-3.5 py-2.5 shadow-card sm:px-4 sm:py-3 ${
            isUser
              ? "rounded-br-md bg-brand-600 text-white dark:border dark:border-line dark:bg-surface-muted dark:text-ink"
              : "rounded-bl-md border border-line bg-surface text-ink"
          }`}
        >
          {isUser ? (
            <UserMessageBubble
              msg={msg}
              attachmentPreviews={attachmentPreviews}
              onOpenLightbox={onOpenLightbox}
            />
          ) : (
            <>
              <RichText content={msg.content} />
              {!msg.undone && (
                <TransactionResultCards
                  transactions={transactions}
                  transactionIds={resultTransactionIds}
                />
              )}
            </>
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

        <span className="mt-1 px-1 text-caption text-muted">
          {formatTime(msg.timestamp)}
        </span>

        {!isUser &&
          msg.suggestedFollowUps &&
          msg.suggestedFollowUps.length > 0 && (
            <FollowUpChips
              prompts={msg.suggestedFollowUps}
              isSending={isSending}
              isOffline={isOffline}
              onSelect={onSelectFollowUp}
            />
          )}
      </div>
    </div>
  );
}
