"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";

interface CameraCaptureModalProps {
  onClose: () => void;
  onCapture: (file: File) => void;
  onPickFromDevice: () => void;
}

type FacingMode = "environment" | "user";

function buildReceiptFilename(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `struk-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.jpg`;
}

export function CameraCaptureModal({
  onClose,
  onCapture,
  onPickFromDevice,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const capturedBlobRef = useRef<Blob | null>(null);

  const [facingMode, setFacingMode] = useState<FacingMode>("environment");
  const [status, setStatus] = useState<"starting" | "ready" | "error">("starting");
  const [errorText, setErrorText] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const clearPreview = useCallback(() => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    capturedBlobRef.current = null;
  }, []);

  useEffect(() => {
    if (previewUrl) return;

    let cancelled = false;
    stopStream();

    const initCamera = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        if (!cancelled) {
          setStatus("error");
          setErrorText(
            "Kamera tidak tersedia di browser ini. Kamu masih bisa memilih foto struk dari perangkat.",
          );
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 1600 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        if (!cancelled) setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : "";
        setStatus("error");
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setErrorText(
            "Izin kamera ditolak. Aktifkan izin kamera di browser atau pilih foto dari perangkat.",
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setErrorText(
            "Perangkat kamera tidak ditemukan. Kamu bisa memilih foto struk dari galeri atau file.",
          );
        } else {
          setErrorText(
            "Gagal membuka kamera. Kamu tetap bisa memilih foto struk langsung dari perangkat.",
          );
        }
      }
    };

    void initCamera();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
      stopStream();
    };
  }, [facingMode, previewUrl, stopStream, onClose]);

  useEffect(() => {
    return () => {
      stopStream();
      capturedBlobRef.current = null;
    };
  }, [stopStream]);

  const handleClose = () => {
    stopStream();
    clearPreview();
    onClose();
  };

  const handleShutter = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        stopStream();
        capturedBlobRef.current = blob;
        setPreviewUrl(URL.createObjectURL(blob));
      },
      "image/jpeg",
      0.88,
    );
  };

  const handleRetake = () => {
    setStatus("starting");
    setErrorText("");
    clearPreview();
  };

  const handleUsePhoto = () => {
    const blob = capturedBlobRef.current;
    if (!blob) return;
    const file = new File([blob], buildReceiptFilename(), {
      type: "image/jpeg",
    });
    clearPreview();
    onCapture(file);
    onClose();
  };

  const handleSwitchFacing = () => {
    setStatus("starting");
    setErrorText("");
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  return (
    <div
      data-no-swipe
      role="dialog"
      aria-modal="true"
      aria-label="Kamera foto struk"
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950/95 text-white sm:items-center sm:justify-center sm:p-4"
    >
      <div className="flex h-full w-full flex-col overflow-hidden bg-zinc-950 sm:h-[min(640px,90dvh)] sm:max-w-md sm:rounded-2xl sm:border sm:border-white/10 sm:shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 pb-3 pt-[max(0.875rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            aria-label="Tutup kamera"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          <div className="text-center">
            <p className="text-[14px] font-semibold leading-tight">
              Foto struk
            </p>
            <p className="text-[11px] text-white/60">Mode prototype</p>
          </div>

          {!previewUrl && status === "ready" ? (
            <button
              type="button"
              onClick={handleSwitchFacing}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
              aria-label="Ganti kamera"
              title="Ganti kamera"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          ) : (
            <div className="h-9 w-9" />
          )}
        </div>

        {/* Viewfinder / Captured Preview */}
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

              {/* Subtle receipt framing brackets */}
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
                  <p className="text-[13px] leading-relaxed text-white/80">
                    {errorText}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onPickFromDevice();
                    }}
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

        {/* Bottom Shutter / Confirm Bar */}
        <div className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          {previewUrl ? (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-[13px] font-medium text-white transition hover:bg-white/20 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Ulangi
              </button>
              <button
                type="button"
                onClick={handleUsePhoto}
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
                  onClick={() => {
                    handleClose();
                    onPickFromDevice();
                  }}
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
                  onClick={handleShutter}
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
      </div>
    </div>
  );
}
