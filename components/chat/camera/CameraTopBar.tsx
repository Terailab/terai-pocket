"use client";

import React from "react";
import { RefreshCw, X } from "lucide-react";
import type { CameraStatus } from "./types";

interface CameraTopBarProps {
  previewUrl: string | null;
  status: CameraStatus;
  onClose: () => void;
  onSwitchFacing: () => void;
}

export function CameraTopBar({
  previewUrl,
  status,
  onClose,
  onSwitchFacing,
}: CameraTopBarProps) {
  return (
    <div className="flex items-center justify-between px-4 pb-3 pt-[max(0.875rem,env(safe-area-inset-top))]">
      <button
        type="button"
        onClick={onClose}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
        aria-label="Tutup kamera"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="text-center">
        <p className="text-body font-semibold leading-tight">Foto struk</p>
        <p className="text-caption text-white/75">Pastikan teks terbaca jelas</p>
      </div>

      {!previewUrl && status === "ready" ? (
        <button
          type="button"
          onClick={onSwitchFacing}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
          aria-label="Ganti kamera"
          title="Ganti kamera"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      ) : (
        <div className="h-11 w-11" />
      )}
    </div>
  );
}
