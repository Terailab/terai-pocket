"use client";

import React from "react";
import { Mic, MicOff, Plus, Send } from "lucide-react";
import { AttachMenu } from "./AttachMenu";

interface ComposerFormProps {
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
  pendingCount: number;
  toggleVoice: () => void;
  isVoiceSupported: boolean;
  isListening: boolean;
}

export function ComposerForm({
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
  pendingCount,
  toggleVoice,
  isVoiceSupported,
  isListening,
}: ComposerFormProps) {
  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex items-end gap-1.5 rounded-xl border border-line bg-surface p-1.5 shadow-card transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15"
    >
      <div ref={attachMenuRef} data-no-swipe className="relative shrink-0">
        <button
          type="button"
          onClick={() => setAttachMenuOpen((prev) => !prev)}
          disabled={isSending || isOffline}
          aria-label="Lampirkan file atau kamera"
          aria-expanded={attachMenuOpen}
          aria-haspopup="menu"
          className={`flex h-11 w-11 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer disabled:opacity-40 ${
            attachMenuOpen
              ? "bg-brand-soft text-brand-600 dark:text-brand-400"
              : "bg-surface-muted text-muted hover:bg-line hover:text-ink"
          }`}
        >
          <Plus
            className={`h-4.5 w-4.5 transition-transform duration-200 ${
              attachMenuOpen ? "rotate-45" : ""
            }`}
          />
        </button>

        {attachMenuOpen && !isOffline && (
          <AttachMenu
            onOpenCamera={() => {
              setAttachMenuOpen(false);
              onOpenCamera();
            }}
            onPickFile={() => {
              setAttachMenuOpen(false);
              onPickFile();
            }}
          />
        )}
      </div>

      <textarea
        ref={inputRef}
        rows={1}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={
          isOffline ? "Chat butuh koneksi internet" : "Catat transaksi..."
        }
        aria-label="Tulis pesan"
        disabled={isOffline}
        className="max-h-28 min-h-11 flex-1 resize-none bg-transparent px-2 py-2 text-base text-ink placeholder:text-subtle focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:px-3 sm:text-body"
      />
      <button
        type="button"
        onClick={toggleVoice}
        disabled={!isVoiceSupported || isSending || isOffline}
        title={
          !isVoiceSupported
            ? "Browser tidak mendukung Voice-to-Text"
            : isListening
              ? "Hentikan rekam suara"
              : "Bicara untuk mengetik (Voice-to-Text)"
        }
        aria-label={isListening ? "Hentikan rekam suara" : "Mulai rekam suara"}
        aria-pressed={isListening}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
          isListening
            ? "bg-danger text-white hover:opacity-90"
            : "bg-surface-muted text-muted hover:bg-line hover:text-ink"
        }`}
      >
        {isListening ? (
          <MicOff className="h-4.5 w-4.5" />
        ) : (
          <Mic className="h-4.5 w-4.5" />
        )}
      </button>
      <button
        type="submit"
        disabled={isOffline || (!input.trim() && pendingCount === 0) || isSending}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 active:scale-95 disabled:bg-surface-muted disabled:text-subtle cursor-pointer"
        aria-label="Kirim pesan"
      >
        <Send className="h-4.5 w-4.5" />
      </button>
    </form>
  );
}
