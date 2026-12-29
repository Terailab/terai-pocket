"use client";

import React from "react";
import type { ChatMessage } from "@/lib/schema";
import type { LightboxState } from "./types";
import { UserAttachmentList } from "./UserAttachmentList";

interface UserMessageBubbleProps {
  msg: ChatMessage;
  attachmentPreviews: Record<string, string>;
  onOpenLightbox: (state: LightboxState) => void;
}

export function UserMessageBubble({
  msg,
  attachmentPreviews,
  onOpenLightbox,
}: UserMessageBubbleProps) {
  return (
    <div className="space-y-2">
      {msg.attachments && msg.attachments.length > 0 && (
        <UserAttachmentList
          attachments={msg.attachments}
          attachmentPreviews={attachmentPreviews}
          onOpenLightbox={onOpenLightbox}
        />
      )}
      {msg.content && (
        <p className="whitespace-pre-wrap text-[14px] leading-relaxed">
          {msg.content}
        </p>
      )}
    </div>
  );
}
