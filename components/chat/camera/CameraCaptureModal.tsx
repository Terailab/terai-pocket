"use client";

import React from "react";
import { CameraBottomBar } from "./CameraBottomBar";
import { CameraTopBar } from "./CameraTopBar";
import { CameraViewfinder } from "./CameraViewfinder";
import type { CameraCaptureModalProps } from "./types";
import { useCameraCapture } from "./use-camera-capture";

export function CameraCaptureModal({
  onClose,
  onCapture,
  onPickFromDevice,
}: CameraCaptureModalProps) {
  const {
    videoRef,
    facingMode,
    status,
    errorText,
    previewUrl,
    handleClose,
    handleShutter,
    handleRetake,
    handleUsePhoto,
    handleSwitchFacing,
  } = useCameraCapture({ onClose, onCapture });

  const handlePickFromDevice = () => {
    handleClose();
    onPickFromDevice();
  };

  return (
    <div
      data-no-swipe
      role="dialog"
      aria-modal="true"
      aria-label="Kamera foto struk"
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950/95 text-white sm:items-center sm:justify-center sm:p-4"
    >
      <div className="flex h-full w-full flex-col overflow-hidden bg-zinc-950 sm:h-[min(640px,90dvh)] sm:max-w-md sm:rounded-2xl sm:border sm:border-white/10 sm:shadow-float">
        <CameraTopBar
          previewUrl={previewUrl}
          status={status}
          onClose={handleClose}
          onSwitchFacing={handleSwitchFacing}
        />

        <CameraViewfinder
          videoRef={videoRef}
          previewUrl={previewUrl}
          status={status}
          errorText={errorText}
          facingMode={facingMode}
          onPickFromDevice={handlePickFromDevice}
        />

        <CameraBottomBar
          previewUrl={previewUrl}
          status={status}
          onRetake={handleRetake}
          onUsePhoto={handleUsePhoto}
          onShutter={handleShutter}
          onPickFromDevice={handlePickFromDevice}
        />
      </div>
    </div>
  );
}
