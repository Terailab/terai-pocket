"use client";

import { useCallback, useState } from "react";
import { MAX_ATTACHMENTS, MAX_FILE_BYTES } from "../constants";
import type { PendingAttachment } from "../types";
import { makeAttachmentId } from "../utils/make-attachment-id";

export function useAttachments() {
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
  const [attachError, setAttachError] = useState<string | null>(null);

  const addFiles = useCallback(
    (fileList: FileList | File[], source: "camera" | "file") => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      setAttachError(null);
      setPendingAttachments((prev) => {
        const remaining = MAX_ATTACHMENTS - prev.length;
        if (remaining <= 0) {
          setAttachError(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
          return prev;
        }

        const next: PendingAttachment[] = [];
        let skippedOversize = 0;

        for (const file of files) {
          if (next.length >= remaining) {
            setAttachError(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
            break;
          }
          if (file.size > MAX_FILE_BYTES) {
            skippedOversize += 1;
            continue;
          }
          const isImage =
            file.type.startsWith("image/") ||
            /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(file.name);
          next.push({
            id: makeAttachmentId(),
            name: file.name || (source === "camera" ? "foto-struk.jpg" : "lampiran"),
            size: file.size,
            mimeType: file.type || (isImage ? "image/jpeg" : "application/octet-stream"),
            kind: isImage ? "image" : "file",
            source,
            previewUrl: isImage ? URL.createObjectURL(file) : undefined,
          });
        }

        if (skippedOversize > 0) {
          setAttachError(
            `${skippedOversize} file melebihi batas 10 MB dan tidak ditambahkan.`,
          );
        }

        return next.length > 0 ? [...prev, ...next] : prev;
      });
    },
    [],
  );

  const removePendingAttachment = (id: string) => {
    setPendingAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setAttachError(null);
  };

  const clearPendingAttachments = useCallback(() => {
    setPendingAttachments([]);
  }, []);

  return {
    pendingAttachments,
    attachError,
    setAttachError,
    addFiles,
    removePendingAttachment,
    clearPendingAttachments,
  };
}
