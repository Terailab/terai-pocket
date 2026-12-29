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
      className="relative flex items-end gap-1.5 rounded-xl border border-zinc-200 bg-white p-1.5 transition focus-within:border-brand-600 dark:border-zinc-800 dark:bg-[#18181f] dark:focus-within:border-brand-500"
    >
      <div ref={attachMenuRef} data-no-swipe className="relative shrink-0">
        <button
          type="button"
          onClick={() => setAttachMenuOpen((prev) => !prev)}
          disabled={isSending || isOffline}
          aria-label="Lampirkan file atau kamera"
          aria-expanded={attachMenuOpen}
          aria-haspopup="menu"
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer disabled:opacity-40 sm:h-11 sm:w-11 ${
            attachMenuOpen
              ? "bg-brand-50 text-brand-600 dark:bg-brand-600/20 dark:text-[#b4a9ff]"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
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
          isOffline ? "Chat AI butuh koneksi internet" : "Catat di sini..."
        }
        disabled={isOffline}
        className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[14px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:px-3 dark:text-zinc-100 dark:placeholder:text-zinc-500"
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
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 sm:w-11 ${
          isListening
            ? "bg-rose-500 text-white hover:bg-rose-600"
            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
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
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 active:scale-95 disabled:bg-zinc-200 disabled:text-zinc-400 cursor-pointer sm:h-11 sm:w-11 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
        aria-label="Kirim pesan"
      >
        <Send className="h-4.5 w-4.5" />
      </button>
    </form>
  );
}
