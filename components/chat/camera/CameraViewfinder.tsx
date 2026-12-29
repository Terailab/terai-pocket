"use client";

import React from "react";
import { Camera, ImagePlus } from "lucide-react";
import type { CameraStatus, FacingMode } from "./types";

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  previewUrl: string | null;
  status: CameraStatus;
  errorText: string;
  facingMode: FacingMode;
  onPickFromDevice: () => void;
}

export function CameraViewfinder({
  videoRef,
  previewUrl,
  status,
  errorText,
  facingMode,
  onPickFromDevice,
}: CameraViewfinderProps) {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt="Pratinjau foto struk"
          className="h-full w-full object-contain"
        />
      ) : (
        <>
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`h-full w-full object-cover ${
              facingMode === "user" ? "-scale-x-100" : ""
            } ${status === "ready" ? "opacity-100" : "opacity-0"}`}
          />

          {status === "ready" && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-8">
              <div className="relative aspect-[3/4] w-full max-w-[260px]">
                <span className="absolute left-0 top-0 h-7 w-7 rounded-tl-xl border-l-3 border-t-3 border-white/90" />
                <span className="absolute right-0 top-0 h-7 w-7 rounded-tr-xl border-r-3 border-t-3 border-white/90" />
                <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-3 border-l-3 border-white/90" />
                <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-xl border-b-3 border-r-3 border-white/90" />
              </div>
              <p className="mt-4 rounded-full bg-black/55 px-3 py-1 text-[12px] text-white/90 backdrop-blur-sm">
                Posisikan struk atau nota di dalam bingkai
              </p>
            </div>
          )}

          {status === "starting" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/75">
              <Camera className="h-6 w-6 animate-pulse" />
              <p className="text-[13px]">Menyiapkan kamera...</p>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                <Camera className="h-6 w-6 text-white/75" />
              </div>
              <p className="text-[13px] leading-relaxed text-white/80">{errorText}</p>
              <button
                type="button"
                onClick={onPickFromDevice}
                className="mt-1 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-[13px] font-medium text-white transition hover:bg-brand-700 cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" />
                Pilih foto dari perangkat
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
