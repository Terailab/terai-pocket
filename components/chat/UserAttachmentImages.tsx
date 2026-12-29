"use client";

import React from "react";
import { Camera } from "lucide-react";
import type { ChatAttachment } from "@/lib/schema";
import type { LightboxState } from "./types";

interface UserAttachmentImagesProps {
  images: ChatAttachment[];
  attachmentPreviews: Record<string, string>;
  onOpenLightbox: (state: LightboxState) => void;
}

export function UserAttachmentImages({
  images,
  attachmentPreviews,
  onOpenLightbox,
}: UserAttachmentImagesProps) {
  const visibleImages = images.filter((a) => attachmentPreviews[a.id]);
  if (visibleImages.length === 0) return null;

  return (
    <div
      className={`grid gap-1.5 ${
        visibleImages.length > 1 ? "grid-cols-2" : "grid-cols-1"
      }`}
    >
      {visibleImages.map((att) => {
        const url = attachmentPreviews[att.id];
        return (
          <button
            key={att.id}
            type="button"
            onClick={() =>
              onOpenLightbox({
                url,
                name: att.name,
                size: att.size,
                source: att.source,
              })
            }
            className="group relative overflow-hidden rounded-xl bg-white/10 text-left cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={att.name}
              className="max-h-48 w-full object-cover transition group-hover:opacity-95"
            />
            {att.source === "camera" && (
              <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-caption font-medium text-white backdrop-blur-xs">
                <Camera className="h-2.5 w-2.5" />
                Kamera
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
