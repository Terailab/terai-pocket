"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildReceiptFilename } from "./build-receipt-filename";
import { getCameraErrorText } from "./get-camera-error-text";
import type { CameraStatus, FacingMode } from "./types";

export function useCameraCapture(options: {
  onClose: () => void;
  onCapture: (file: File) => void;
}) {
  const { onClose, onCapture } = options;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const capturedBlobRef = useRef<Blob | null>(null);

  const [facingMode, setFacingMode] = useState<FacingMode>("environment");
  const [status, setStatus] = useState<CameraStatus>("starting");
  const [errorText, setErrorText] = useState("");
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
        setStatus("error");
        setErrorText(getCameraErrorText(err));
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

  return {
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
  };
}
