"use client";

import React from "react";

interface VoiceStatusBannerProps {
  isListening: boolean;
  interimTranscript: string;
  voiceError: string | null;
  onClearError: () => void;
}

export function VoiceStatusBanner({
  isListening,
  interimTranscript,
  voiceError,
  onClearError,
}: VoiceStatusBannerProps) {
  if (!isListening && !voiceError) return null;

  return (
    <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-caption shadow-card">
      {isListening ? (
        <div className="flex min-w-0 items-center gap-2 text-ink">
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-danger" />
          <span className="truncate">
            {interimTranscript
              ? `"${interimTranscript}"`
              : "Mendengarkan suara (Bahasa Indonesia)..."}
          </span>
        </div>
      ) : (
        <span className="text-danger">{voiceError}</span>
      )}
      {voiceError && !isListening && (
        <button
          type="button"
          onClick={onClearError}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-2.5 py-1 text-label font-medium text-muted transition hover:underline cursor-pointer"
        >
          Tutup
        </button>
      )}
    </div>
  );
}
