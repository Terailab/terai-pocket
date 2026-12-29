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
    <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-[12px] dark:border-zinc-800 dark:bg-[#18181f]">
      {isListening ? (
        <div className="flex min-w-0 items-center gap-2 text-zinc-700 dark:text-zinc-200">
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-rose-500" />
          <span className="truncate">
            {interimTranscript
              ? `"${interimTranscript}"`
              : "Mendengarkan suara (Bahasa Indonesia)..."}
          </span>
        </div>
      ) : (
        <span className="text-rose-600 dark:text-rose-400">{voiceError}</span>
      )}
      {voiceError && !isListening && (
        <button
          type="button"
          onClick={onClearError}
          className="shrink-0 text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          Tutup
        </button>
      )}
    </div>
  );
}
