"use client";

import React from "react";
import type { ChatAttachment } from "@/lib/schema";
import type { LightboxState } from "./types";
import { UserAttachmentFiles } from "./UserAttachmentFiles";
import { UserAttachmentImages } from "./UserAttachmentImages";

interface UserAttachmentListProps {
  attachments: ChatAttachment[];
  attachmentPreviews: Record<string, string>;
  onOpenLightbox: (state: LightboxState) => void;
}

export function UserAttachmentList({
  attachments,
  attachmentPreviews,
  onOpenLightbox,
}: UserAttachmentListProps) {
  if (attachments.length === 0) return null;

  const images = attachments.filter((a) => a.kind === "image");
  const hasVisibleImages = images.some((a) => attachmentPreviews[a.id]);

  return (
    <div className="space-y-1.5">
      {hasVisibleImages && (
        <UserAttachmentImages
          images={images}
          attachmentPreviews={attachmentPreviews}
          onOpenLightbox={onOpenLightbox}
        />
      )}
      <UserAttachmentFiles
        attachments={attachments}
        attachmentPreviews={attachmentPreviews}
      />
    </div>
  );
}
