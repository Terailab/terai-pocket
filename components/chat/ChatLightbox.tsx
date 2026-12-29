"use client";

import React from "react";
import { X } from "lucide-react";
import type { LightboxState } from "./types";
import { formatFileSize } from "./utils/format-file-size";

interface ChatLightboxProps {
  lightbox: LightboxState;
  onClose: () => void;
}

export function ChatLightbox({ lightbox, onClose }: ChatLightboxProps) {
  return (
    <div
      data-no-swipe
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau ${lightbox.name}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950/90 p-4 backdrop-blur-xs"
    >
      <div className="flex items-center justify-between text-white">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium">{lightbox.name}</p>
          <p className="text-[11px] text-white/65">
            {formatFileSize(lightbox.size)} ·{" "}
            {lightbox.source === "camera" ? "Foto kamera" : "File gambar"}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>
      <div
        className="flex min-h-0 flex-1 items-center justify-center py-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={lightbox.url}
          alt={lightbox.name}
          className="max-h-full max-w-full rounded-xl object-contain"
        />
      </div>
    </div>
  );
}
