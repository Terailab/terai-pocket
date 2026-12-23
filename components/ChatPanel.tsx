"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Send, Undo2 } from "lucide-react";
import type { ChatMessage } from "@/lib/schema";
import { RichText } from "./RichText";

interface ChatPanelProps {
  messages: ChatMessage[];
  isSending: boolean;
  draftCount: number;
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
  onSend,
  onUndo,
  onUndoCharts,
  onOpenReport,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput("");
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
    <section className="flex h-full flex-col bg-[#f7f7f5]">
      {/* Subtle reminder if there are unchecked items */}
      {draftCount > 0 && (
        <div className="mx-auto mt-3 w-full max-w-2xl px-4 sm:px-6">
          <button
            type="button"
            onClick={onOpenReport}
            className="flex w-full items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2 text-[12px] text-amber-800 ring-1 ring-amber-200/80 transition hover:bg-amber-100/70 cursor-pointer"
          >
            <span>
              Ada <strong>{draftCount} catatan</strong> yang perlu dicek
              nominalnya.
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-amber-900">
              Cek
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Clean Message Timeline */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-5">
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
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 ${
                    isUser
                      ? "rounded-br-sm bg-emerald-600 text-white shadow-xs"
                      : "rounded-bl-sm bg-white text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-zinc-200/70"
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

                <span className="mt-1 px-1 text-[10px] text-zinc-400">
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
                          className="rounded-full bg-white px-3 py-1 text-[12px] text-zinc-600 ring-1 ring-zinc-200/80 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 disabled:opacity-50 cursor-pointer"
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
      <div className="px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
        <div className="mx-auto max-w-2xl">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
            {SAMPLE_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isSending}
                onClick={() => onSend(chip)}
                className="shrink-0 rounded-full bg-white/80 px-2.5 py-1 text-[11px] text-zinc-500 ring-1 ring-zinc-200/70 transition hover:bg-white hover:text-zinc-900 disabled:opacity-50 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-zinc-200/90 transition focus-within:ring-2 focus-within:ring-emerald-500/40"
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
              type="submit"
              disabled={!input.trim() || isSending}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:bg-zinc-200 disabled:text-zinc-400 cursor-pointer"
              aria-label="Kirim pesan"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-2 text-center text-[11px] text-zinc-400">
            Catatan tersimpan di perangkat ini · Hanya untuk atur uang harian
          </p>
        </div>
      </div>
    </section>
  );
}
