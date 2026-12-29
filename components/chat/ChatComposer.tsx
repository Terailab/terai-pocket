"use client";

import React from "react";
import { ComposerForm } from "./ComposerForm";
import { PendingAttachmentsBar } from "./PendingAttachmentsBar";
import { VoiceStatusBanner } from "./VoiceStatusBanner";
import type { PendingAttachment } from "./types";

interface ChatComposerProps {
  input: string;
  setInput: (value: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  handleSubmit: (e?: React.FormEvent) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  attachMenuOpen: boolean;
  setAttachMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  attachMenuRef: React.RefObject<HTMLDivElement | null>;
  onOpenCamera: () => void;
  onPickFile: () => void;
  isSending: boolean;
  isOffline: boolean;
  pendingAttachments: PendingAttachment[];
  attachError: string | null;
  onRemoveAttachment: (id: string) => void;
  onClearAttachError: () => void;
  isListening: boolean;
  interimTranscript: string;
  voiceError: string | null;
  onClearVoiceError: () => void;
  toggleVoice: () => void;
  isVoiceSupported: boolean;
}

export function ChatComposer({
  input,
  setInput,
  inputRef,
  handleSubmit,
  handleKeyDown,
  attachMenuOpen,
  setAttachMenuOpen,
  attachMenuRef,
  onOpenCamera,
  onPickFile,
  isSending,
  isOffline,
  pendingAttachments,
  attachError,
  onRemoveAttachment,
  onClearAttachError,
  isListening,
  interimTranscript,
  voiceError,
  onClearVoiceError,
  toggleVoice,
  isVoiceSupported,
}: ChatComposerProps) {
  return (
    <div className="border-t border-zinc-200/70 bg-[#f7f6f2]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:border-t-0 sm:bg-transparent sm:px-6 sm:pb-5 dark:border-zinc-800/80 dark:bg-[#0f0f13]/95 sm:dark:bg-transparent">
      <div className="mx-auto max-w-2xl">
        <VoiceStatusBanner
          isListening={isListening}
          interimTranscript={interimTranscript}
          voiceError={voiceError}
          onClearError={onClearVoiceError}
        />

        <PendingAttachmentsBar
          pendingAttachments={pendingAttachments}
          attachError={attachError}
          onRemove={onRemoveAttachment}
          onClearError={onClearAttachError}
        />

        <ComposerForm
          input={input}
          setInput={setInput}
          inputRef={inputRef}
          handleSubmit={handleSubmit}
          handleKeyDown={handleKeyDown}
          attachMenuOpen={attachMenuOpen}
          setAttachMenuOpen={setAttachMenuOpen}
          attachMenuRef={attachMenuRef}
          onOpenCamera={onOpenCamera}
          onPickFile={onPickFile}
          isSending={isSending}
          isOffline={isOffline}
          pendingCount={pendingAttachments.length}
          toggleVoice={toggleVoice}
          isVoiceSupported={isVoiceSupported}
          isListening={isListening}
        />

        <p className="mt-2 hidden text-center text-[11px] text-zinc-500 sm:block dark:text-zinc-500">
          Catatan tersimpan di perangkat ini · Hanya untuk atur uang harian
        </p>
      </div>
    </div>
  );
}
