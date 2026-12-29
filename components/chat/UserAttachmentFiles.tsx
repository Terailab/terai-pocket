"use client";

import React from "react";
import { Camera, FileText } from "lucide-react";
import type { ChatAttachment } from "@/lib/schema";
import { formatFileSize } from "./utils/format-file-size";

interface UserAttachmentFilesProps {
  attachments: ChatAttachment[];
  attachmentPreviews: Record<string, string>;
}

export function UserAttachmentFiles({
  attachments,
  attachmentPreviews,
}: UserAttachmentFilesProps) {
  return (
    <>
      {attachments
        .filter((a) => a.kind === "file" || !attachmentPreviews[a.id])
        .map((att) => (
          <div
            key={att.id}
            className="flex items-center gap-2.5 rounded-xl bg-white/15 px-2.5 py-2 text-caption"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20">
              {att.source === "camera" ? (
                <Camera className="h-4 w-4 text-white" />
              ) : (
                <FileText className="h-4 w-4 text-white" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium leading-tight text-white">
                {att.name}
              </p>
              <p className="mt-0.5 text-caption text-white/80">
                {formatFileSize(att.size)} ·{" "}
                {att.source === "camera" ? "Foto kamera" : "File lampiran"}
              </p>
            </div>
          </div>
        ))}
    </>
  );
}
