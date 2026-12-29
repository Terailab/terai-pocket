"use client";

import type { Dispatch, SetStateAction } from "react";
import type {
  ChatMessage,
  PendingDraftRef,
  StoredAppState,
  SummarySnapshot,
} from "@/lib/schema";
import type { PendingAttachment } from "@/components/chat/types";
import { applyChatTurn } from "../utils/apply-chat-turn";
import { buildAttachmentPrototypeReply } from "../utils/build-attachment-prototype-reply";
import { buildUserMessage } from "../utils/build-user-message";
import { makeId } from "../utils/make-id";
import { requestChatTurn } from "../utils/request-chat-turn";

interface UseChatSenderParams {
  setState: Dispatch<SetStateAction<StoredAppState>>;
  setAttachmentPreviews: Dispatch<SetStateAction<Record<string, string>>>;
  isSending: boolean;
  setIsSending: Dispatch<SetStateAction<boolean>>;
  isOffline: boolean;
  selectedMonth: string;
  todayIso: string;
  latestPendingDraft: PendingDraftRef | null;
  summary: SummarySnapshot;
}

export function useChatSender({
  setState,
  setAttachmentPreviews,
  isSending,
  setIsSending,
  isOffline,
  selectedMonth,
  todayIso,
  latestPendingDraft,
  summary,
}: UseChatSenderParams) {
  const handleSend = async (rawText: string, attachments?: PendingAttachment[]) => {
    if (isOffline || isSending) return;
    const text = rawText.trim();
    const hasAttachments = Boolean(attachments && attachments.length > 0);
    if (!text && !hasAttachments) return;

    const attachmentMeta = attachments?.map((att) => ({
      id: att.id,
      name: att.name,
      size: att.size,
      mimeType: att.mimeType,
      kind: att.kind,
      source: att.source,
    }));

    if (attachments && attachments.length > 0) {
      setAttachmentPreviews((prev) => {
        const next = { ...prev };
        for (const att of attachments) {
          if (att.previewUrl) next[att.id] = att.previewUrl;
        }
        return next;
      });
    }

    const userMsg = buildUserMessage(text, attachmentMeta);

    if (hasAttachments && attachments) {
      const prototypeReply = buildAttachmentPrototypeReply(attachments);
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMsg, prototypeReply],
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMsg],
    }));
    setIsSending(true);

    try {
      const parsedTurn = await requestChatTurn({
        message: text,
        selectedMonth,
        todayIso,
        pendingDraft: latestPendingDraft,
        summarySnapshot: summary,
      });
      const nowIso = new Date().toISOString();

      setState((prev) =>
        applyChatTurn({ prev, parsedTurn, latestPendingDraft, text, nowIso }),
      );
    } catch {
      const errorMsg: ChatMessage = {
        id: makeId("msg"),
        role: "assistant",
        content: "Maaf, pesan belum bisa diproses. Coba kirim ulang sebentar lagi.",
        timestamp: new Date().toISOString(),
        providerUsed: "rule-based",
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, errorMsg],
      }));
    } finally {
      setIsSending(false);
    }
  };

  return handleSend;
}

export type HandleSend = ReturnType<typeof useChatSender>;
