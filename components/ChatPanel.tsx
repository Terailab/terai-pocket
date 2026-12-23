"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Mic, MicOff, Send, Undo2 } from "lucide-react";
import type { ChatMessage } from "@/lib/schema";
import { formatShortRupiah } from "@/lib/finance-engine";
import { useSpeechRecognition } from "@/lib/use-speech-recognition";
import { RichText } from "./RichText";

interface ChatPanelProps {
  messages: ChatMessage[];
  isSending: boolean;
  draftCount: number;
  remainingBudget: number;
  dailySafeSpend: number;
  monthLabel: string;
  onSend: (message: string) => void;
  onUndo: (messageId: string, transactionIds: string[]) => void;
  onUndoCharts: (messageId: string, chartIds: string[]) => void;
  onOpenReport: () => void;
}

const SAMPLE_PROMPTS = [
  "kopi 24rb qris",
  "beli makan siang",
  "tambah chart top 5 pengeluaran terbesar",
  "Bulan ini paling boros di mana?",
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ChatPanel({
  messages,
  isSending,
  draftCount,
  remainingBudget,
  dailySafeSpend,
  monthLabel,
  onSend,
  onUndo,
  onUndoCharts,
  onOpenReport,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const handleVoiceResult = useCallback((transcript: string) => {
    setInput((prev) => {
      const base = prev.trim();
      return base ? `${base} ${transcript}` : transcript;
    });
    inputRef.current?.focus();
  }, []);

  const {
    isSupported: isVoiceSupported,
    isListening,
    interimTranscript,
    error: voiceError,
    stop: stopVoice,
    toggle: toggleVoice,
    clearError: clearVoiceError,
  } = useSpeechRecognition({
    lang: "id-ID",
    onFinalTranscript: handleVoiceResult,
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isListening) {
      stopVoice();
    }
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput("");
    clearVoiceError();
    onSend(trimmed);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <section className="flex h-full flex-col bg-[#f7f6f2]">
      {/* Compact Financial Context Strip */}
      <div className="border-b border-zinc-200/70 bg-white/70 px-3 py-2 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 text-[12px]">
          <div className="flex min-w-0 items-center gap-2 text-zinc-600">
            <span className="truncate font-medium text-zinc-900">
              {monthLabel}
            </span>
            <span className="text-zinc-300">·</span>
            <span className="truncate tabular-nums">
              Sisa{" "}
              <strong
                className={`font-semibold ${
                  remainingBudget < 0 ? "text-rose-600" : "text-zinc-900"
                }`}
              >
                {formatShortRupiah(remainingBudget)}
              </strong>
            </span>
            {dailySafeSpend > 0 && (
              <span className="hidden text-zinc-500 tabular-nums sm:inline">
                · Aman {formatShortRupiah(dailySafeSpend)}/hari
              </span>
            )}
          </div>

          {draftCount > 0 ? (
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80 transition hover:bg-amber-100 cursor-pointer"
            >
              <span>{draftCount} perlu dicek</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              <span>Laporan</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Clean Message Timeline */}
      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 sm:gap-5">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const hasUndo =
              !isUser &&
              msg.undoTransactionIds &&
              msg.undoTransactionIds.length > 0;
            const hasChartUndo =
              !isUser && msg.undoChartIds && msg.undoChartIds.length > 0;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 sm:max-w-[78%] sm:px-4 sm:py-3 ${
                    isUser
                      ? "rounded-br-xs bg-emerald-700 text-white"
                      : "rounded-bl-xs border border-zinc-200/90 bg-white text-zinc-800"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap text-[14px] leading-relaxed">
                      {msg.content}
                    </p>
                  ) : (
                    <RichText content={msg.content} />
                  )}

                  {/* Clean inline actions after logging or adding chart */}
                  {(hasUndo || hasChartUndo) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-2 text-[12px]">
                      {msg.undone ? (
                        <span className="text-zinc-400">Dibatalkan</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={onOpenReport}
                            className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline cursor-pointer"
                          >
                            Lihat di Laporan
                            <ArrowRight className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              hasChartUndo
                                ? onUndoCharts(msg.id, msg.undoChartIds ?? [])
                                : onUndo(msg.id, msg.undoTransactionIds ?? [])
                            }
                            className="inline-flex items-center gap-1 text-zinc-500 transition hover:text-rose-600 cursor-pointer"
                          >
                            <Undo2 className="h-3 w-3" />
                            Batalkan
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <span className="mt-1 px-1 text-[11px] text-zinc-500">
                  {formatTime(msg.timestamp)}
                </span>

                {/* Gentle follow-up pills */}
                {!isUser &&
                  msg.suggestedFollowUps &&
                  msg.suggestedFollowUps.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.suggestedFollowUps.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={isSending}
                          onClick={() => onSend(prompt)}
                          className="min-h-[36px] rounded-full bg-white px-3 py-1.5 text-[12px] text-zinc-700 ring-1 ring-zinc-200/80 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-[13px] text-zinc-500 ring-1 ring-zinc-200/70">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Sedang mencatat...
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {/* Minimal Floating Composer */}
      <div className="border-t border-zinc-200/70 bg-[#f7f6f2]/95 px-3 pb-3 pt-2 sm:border-t-0 sm:bg-transparent sm:px-6 sm:pb-5">
        <div className="mx-auto max-w-2xl">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
            {SAMPLE_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isSending}
                onClick={() => onSend(chip)}
                className="min-h-[34px] shrink-0 rounded-lg border border-zinc-200/90 bg-white px-3 py-1.5 text-[12px] text-zinc-600 transition hover:border-emerald-300 hover:text-zinc-900 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {(isListening || voiceError) && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-[12px]">
              {isListening ? (
                <div className="flex min-w-0 items-center gap-2 text-zinc-700">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-rose-500" />
                  <span className="truncate">
                    {interimTranscript
                      ? `"${interimTranscript}"`
                      : "Mendengarkan suara (Bahasa Indonesia)..."}
                  </span>
                </div>
              ) : (
                <span className="text-rose-600">{voiceError}</span>
              )}
              {voiceError && !isListening && (
                <button
                  type="button"
                  onClick={clearVoiceError}
                  className="shrink-0 text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer"
                >
                  Tutup
                </button>
              )}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-1.5 rounded-xl border border-zinc-200 bg-white p-1.5 transition focus-within:border-emerald-600"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Contoh: "kopi 24rb qris" atau "bulan ini habis berapa?"'
              className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent px-3 py-2 text-[14px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={toggleVoice}
              disabled={!isVoiceSupported || isSending}
              title={
                !isVoiceSupported
                  ? "Browser tidak mendukung Voice-to-Text"
                  : isListening
                    ? "Hentikan rekam suara"
                    : "Bicara untuk mengetik (Voice-to-Text)"
              }
              aria-label={
                isListening ? "Hentikan rekam suara" : "Mulai rekam suara"
              }
              aria-pressed={isListening}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                isListening
                  ? "bg-rose-500 text-white hover:bg-rose-600"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900"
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
              disabled={!input.trim() || isSending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 active:scale-95 disabled:bg-zinc-200 disabled:text-zinc-400 cursor-pointer"
              aria-label="Kirim pesan"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

          <p className="mt-2 hidden text-center text-[11px] text-zinc-500 sm:block">
            Catatan tersimpan di perangkat ini · Hanya untuk atur uang harian
          </p>
        </div>
      </div>
    </section>
  );
}
