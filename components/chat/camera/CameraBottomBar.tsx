"use client";

import React from "react";
import { Check, ImagePlus, RotateCcw } from "lucide-react";
import type { CameraStatus } from "./types";

interface CameraBottomBarProps {
  previewUrl: string | null;
  status: CameraStatus;
  onRetake: () => void;
  onUsePhoto: () => void;
  onShutter: () => void;
  onPickFromDevice: () => void;
}

export function CameraBottomBar({
  previewUrl,
  status,
  onRetake,
  onUsePhoto,
  onShutter,
  onPickFromDevice,
}: CameraBottomBarProps) {
  return (
    <div className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
      {previewUrl ? (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-[13px] font-medium text-white transition hover:bg-white/20 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi
          </button>
          <button
            type="button"
            onClick={onUsePhoto}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-[13px] font-medium text-white transition hover:bg-brand-700 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            Pakai foto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 items-center">
          <div className="flex justify-start">
            <button
              type="button"
              onClick={onPickFromDevice}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
              title="Pilih foto dari perangkat"
              aria-label="Pilih foto dari perangkat"
            >
              <ImagePlus className="h-5 w-5" />
            </button>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onShutter}
              disabled={status !== "ready"}
              aria-label="Ambil foto"
              className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/90 p-1 transition active:scale-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="h-full w-full rounded-full bg-white transition hover:bg-brand-100" />
            </button>
          </div>

          <div />
        </div>
      )}
    </div>
  );
}
