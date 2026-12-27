"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  FileText,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  Send,
  Undo2,
  X,
} from "lucide-react";
import type { ChatAttachment, ChatMessage } from "@/lib/schema";
import { expandFollowUpPrompt } from "@/lib/follow-up-prompts";
import { useSpeechRecognition } from "@/lib/use-speech-recognition";
import { CameraCaptureModal } from "./CameraCaptureModal";
import { RichText } from "./RichText";

export interface PendingAttachment extends ChatAttachment {
  previewUrl?: string;
}

const MAX_ATTACHMENTS = 4;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function makeAttachmentId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `att-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  attachmentPreviews: Record<string, string>;
  isSending: boolean;
  onSend: (message: string, attachments?: PendingAttachment[]) => void;
  onUndo: (messageId: string, transactionIds: string[]) => void;
  onUndoCharts: (messageId: string, chartIds: string[]) => void;
  onOpenReport: () => void;
}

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
  attachmentPreviews,
  isSending,
  onSend,
  onUndo,
  onUndoCharts,
  onOpenReport,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [lightbox, setLightbox] = useState<{
    url: string;
    name: string;
    size: number;
    source: "camera" | "file";
  } | null>(null);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement | null>(null);
  const attachMenuRef = useRef<HTMLDivElement | null>(null);
  const dragDepthRef = useRef(0);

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
    const el = timelineRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, isSending]);

  useEffect(() => {
    if (!attachMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(e.target as Node)
      ) {
        setAttachMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAttachMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [attachMenuOpen]);

  useEffect(() => {
    if (!lightbox) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightbox]);

  const addFiles = useCallback(
    (fileList: FileList | File[], source: "camera" | "file") => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      setAttachError(null);
      setPendingAttachments((prev) => {
        const remaining = MAX_ATTACHMENTS - prev.length;
        if (remaining <= 0) {
          setAttachError(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
          return prev;
        }

        const next: PendingAttachment[] = [];
        let skippedOversize = 0;

        for (const file of files) {
          if (next.length >= remaining) {
            setAttachError(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
            break;
          }
          if (file.size > MAX_FILE_BYTES) {
            skippedOversize += 1;
            continue;
          }
          const isImage =
            file.type.startsWith("image/") ||
            /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(file.name);
          next.push({
            id: makeAttachmentId(),
            name: file.name || (source === "camera" ? "foto-struk.jpg" : "lampiran"),
            size: file.size,
            mimeType: file.type || (isImage ? "image/jpeg" : "application/octet-stream"),
            kind: isImage ? "image" : "file",
            source,
            previewUrl: isImage ? URL.createObjectURL(file) : undefined,
          });
        }

        if (skippedOversize > 0) {
          setAttachError(
            `${skippedOversize} file melebihi batas 10 MB dan tidak ditambahkan.`,
          );
        }

        return next.length > 0 ? [...prev, ...next] : prev;
      });
    },
    [],
  );

  const removePendingAttachment = (id: string) => {
    setPendingAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setAttachError(null);
  };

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
    if ((!trimmed && pendingAttachments.length === 0) || isSending) return;
    const toSend = pendingAttachments;
    setInput("");
    setPendingAttachments([]);
    setAttachMenuOpen(false);
    setAttachError(null);
    clearVoiceError();
    onSend(trimmed, toSend.length > 0 ? toSend : undefined);
    inputRef.current?.focus();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLElement>) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDraggingFile(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLElement>) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
  };

  const handleDragLeave = (e: React.DragEvent<HTMLElement>) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDraggingFile(false);
    addFiles(e.dataTransfer.files, "file");
  };

  const handleSelectFollowUp = (label: string) => {
    const template = expandFollowUpPrompt(label);
    setInput(template);
    clearVoiceError();

    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      const firstTokenStart = template.indexOf("[");
      const firstTokenEnd = template.indexOf("]", firstTokenStart);
      if (firstTokenStart !== -1 && firstTokenEnd !== -1) {
        el.setSelectionRange(firstTokenStart, firstTokenEnd + 1);
      } else {
        el.setSelectionRange(template.length, template.length);
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <section
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex h-full flex-col bg-[#f7f6f2] transition-colors duration-200 dark:bg-[#0f0f13]"
    >
      {/* Hidden File & Camera Fallback Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.csv,.txt"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files, "file");
          e.target.value = "";
        }}
      />
      <input
        ref={cameraFallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files, "camera");
          e.target.value = "";
        }}
      />

      {/* Drag & Drop Overlay */}
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-[#f7f6f2]/85 p-6 backdrop-blur-xs dark:bg-[#0f0f13]/85">
          <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand-500 bg-brand-50/90 px-6 py-10 text-center dark:bg-brand-600/15">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white">
              <Paperclip className="h-5 w-5" />
            </div>
            <p className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
              Lepaskan file di sini
            </p>
            <p className="text-[12px] text-zinc-600 dark:text-zinc-300">
              Foto struk, gambar, PDF, atau CSV (maks. 4 lampiran)
            </p>
          </div>
        </div>
      )}
      {/* Clean Message Timeline */}
      <div
        ref={timelineRef}
        className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
      >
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
                      ? "rounded-br-xs bg-brand-600 text-white"
                      : "rounded-bl-xs border border-zinc-200/90 bg-white text-zinc-800 dark:border-zinc-800 dark:bg-[#18181f] dark:text-zinc-200"
                  }`}
                >
                  {isUser ? (
                    <div className="space-y-2">
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="space-y-1.5">
                          {msg.attachments.some(
                            (a) => a.kind === "image" && attachmentPreviews[a.id],
                          ) && (
                            <div
                              className={`grid gap-1.5 ${
                                msg.attachments.filter(
                                  (a) =>
                                    a.kind === "image" && attachmentPreviews[a.id],
                                ).length > 1
                                  ? "grid-cols-2"
                                  : "grid-cols-1"
                              }`}
                            >
                              {msg.attachments
                                .filter(
                                  (a) =>
                                    a.kind === "image" && attachmentPreviews[a.id],
                                )
                                .map((att) => {
                                  const url = attachmentPreviews[att.id];
                                  return (
                                    <button
                                      key={att.id}
                                      type="button"
                                      onClick={() =>
                                        setLightbox({
                                          url,
                                          name: att.name,
                                          size: att.size,
                                          source: att.source,
                                        })
                                      }
                                      className="group relative overflow-hidden rounded-lg bg-white/10 text-left cursor-pointer"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={url}
                                        alt={att.name}
                                        className="max-h-48 w-full object-cover transition group-hover:opacity-95"
                                      />
                                      {att.source === "camera" && (
                                        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                                          <Camera className="h-2.5 w-2.5" />
                                          Kamera
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                            </div>
                          )}

                          {msg.attachments
                            .filter(
                              (a) =>
                                a.kind === "file" || !attachmentPreviews[a.id],
                            )
                            .map((att) => (
                              <div
                                key={att.id}
                                className="flex items-center gap-2.5 rounded-lg bg-white/15 px-2.5 py-2 text-[12px]"
                              >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/20">
                                  {att.source === "camera" ? (
                                    <Camera className="h-4 w-4 text-white" />
                                  ) : (
                                    <FileText className="h-4 w-4 text-white" />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-medium leading-tight text-white">
                                    {att.name}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-white/75">
                                    {formatFileSize(att.size)} ·{" "}
                                    {att.source === "camera"
                                      ? "Foto kamera"
                                      : "File lampiran"}
                                  </p>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}

                      {msg.content && (
                        <p className="whitespace-pre-wrap text-[14px] leading-relaxed">
                          {msg.content}
                        </p>
                      )}
                    </div>
                  ) : (
                    <RichText content={msg.content} />
                  )}

                  {/* Clean inline actions after logging or adding chart */}
                  {(hasUndo || hasChartUndo) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-2 text-[12px] dark:border-zinc-800">
                      {msg.undone ? (
                        <span className="text-zinc-400 dark:text-zinc-500">Dibatalkan</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={onOpenReport}
                            className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline cursor-pointer dark:text-[#9f91ff]"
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
                            className="inline-flex items-center gap-1 text-zinc-500 transition hover:text-rose-600 cursor-pointer dark:text-zinc-400 dark:hover:text-rose-400"
                          >
                            <Undo2 className="h-3 w-3" />
                            Batalkan
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <span className="mt-1 px-1 text-[11px] text-zinc-500 dark:text-zinc-400">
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
                          onClick={() => handleSelectFollowUp(prompt)}
                          className="min-h-[36px] rounded-full bg-white px-3 py-1.5 text-[12px] text-zinc-700 ring-1 ring-zinc-200/80 transition hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200 active:scale-[0.98] disabled:opacity-50 cursor-pointer dark:bg-[#18181f] dark:text-zinc-300 dark:ring-zinc-800 dark:hover:bg-brand-600/20 dark:hover:text-[#b4a9ff] dark:hover:ring-brand-500/40"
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
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-[13px] text-zinc-500 ring-1 ring-zinc-200/70 dark:bg-[#18181f] dark:text-zinc-400 dark:ring-zinc-800">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
                Sedang mencatat...
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Minimal Floating Composer */}
      <div className="border-t border-zinc-200/70 bg-[#f7f6f2]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:border-t-0 sm:bg-transparent sm:px-6 sm:pb-5 dark:border-zinc-800/80 dark:bg-[#0f0f13]/95 sm:dark:bg-transparent">
        <div className="mx-auto max-w-2xl">
          {(isListening || voiceError) && (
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
                  onClick={clearVoiceError}
                  className="shrink-0 text-[11px] font-medium text-zinc-500 hover:text-zinc-800 cursor-pointer dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Tutup
                </button>
              )}
            </div>
          )}

          {(pendingAttachments.length > 0 || attachError) && (
            <div data-no-swipe className="mb-2 space-y-1.5">
              {pendingAttachments.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {pendingAttachments.map((att) =>
                    att.kind === "image" && att.previewUrl ? (
                      <div
                        key={att.id}
                        className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-700 dark:bg-[#18181f]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.previewUrl}
                          alt={att.name}
                          className="h-full w-full object-cover"
                        />
                        {att.source === "camera" && (
                          <span className="absolute bottom-1 left-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/65 text-white">
                            <Camera className="h-2.5 w-2.5" />
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removePendingAttachment(att.id)}
                          aria-label={`Hapus ${att.name}`}
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900/75 text-white transition hover:bg-zinc-900 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        key={att.id}
                        className="flex h-16 max-w-[200px] shrink-0 items-center gap-2 rounded-xl border border-zinc-200 bg-white pl-2.5 pr-2 shadow-xs dark:border-zinc-700 dark:bg-[#18181f]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-600/20 dark:text-[#9f91ff]">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-medium text-zinc-800 dark:text-zinc-100">
                            {att.name}
                          </p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {formatFileSize(att.size)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePendingAttachment(att.id)}
                          aria-label={`Hapus ${att.name}`}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ),
                  )}
                </div>
              )}

              {attachError && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200/80 bg-rose-50 px-3 py-1.5 text-[12px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                  <span>{attachError}</span>
                  <button
                    type="button"
                    onClick={() => setAttachError(null)}
                    className="shrink-0 text-[11px] font-medium hover:underline cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              )}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="relative flex items-end gap-1.5 rounded-xl border border-zinc-200 bg-white p-1.5 transition focus-within:border-brand-600 dark:border-zinc-800 dark:bg-[#18181f] dark:focus-within:border-brand-500"
          >
            {/* Attachment Popover Button */}
            <div ref={attachMenuRef} data-no-swipe className="relative shrink-0">
              <button
                type="button"
                onClick={() => setAttachMenuOpen((prev) => !prev)}
                disabled={isSending}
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

              {attachMenuOpen && (
                <div
                  role="menu"
                  className="absolute bottom-[calc(100%+10px)] left-0 z-30 w-60 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-[#18181f] dark:shadow-black/50"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAttachMenuOpen(false);
                      setCameraOpen(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-brand-50 cursor-pointer dark:hover:bg-brand-600/15"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-600/20 dark:text-[#9f91ff]">
                      <Camera className="h-4.5 w-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                        Kamera
                      </span>
                      <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                        Foto struk atau nota
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAttachMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-zinc-50 cursor-pointer dark:hover:bg-zinc-800/80"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      <Paperclip className="h-4.5 w-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                        Unggah file
                      </span>
                      <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                        Gambar, PDF, atau CSV
                      </span>
                    </span>
                  </button>

                  <p className="mt-1 border-t border-zinc-100 px-2.5 pb-1 pt-1.5 text-[10px] text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
                    Prototype UI · maks. {MAX_ATTACHMENTS} file (10 MB)
                  </p>
                </div>
              )}
            </div>

            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Catat di sini..."
              className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[14px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none sm:px-3 dark:text-zinc-100 dark:placeholder:text-zinc-500"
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
              disabled={
                (!input.trim() && pendingAttachments.length === 0) || isSending
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 active:scale-95 disabled:bg-zinc-200 disabled:text-zinc-400 cursor-pointer sm:h-11 sm:w-11 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
              aria-label="Kirim pesan"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

          <p className="mt-2 hidden text-center text-[11px] text-zinc-500 sm:block dark:text-zinc-500">
            Catatan tersimpan di perangkat ini · Hanya untuk atur uang harian
          </p>
        </div>
      </div>

      {/* Camera Capture Modal */}
      {cameraOpen && (
        <CameraCaptureModal
          onClose={() => setCameraOpen(false)}
          onCapture={(file) => addFiles([file], "camera")}
          onPickFromDevice={() => cameraFallbackInputRef.current?.click()}
        />
      )}

      {/* Image Preview Lightbox */}
      {lightbox && (
        <div
          data-no-swipe
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${lightbox.name}`}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col bg-zinc-950/90 p-4 backdrop-blur-xs"
        >
          <div className="flex items-center justify-between text-white">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium">{lightbox.name}</p>
              <p className="text-[11px] text-white/65">
                {formatFileSize(lightbox.size)} ·{" "}
                {lightbox.source === "camera" ? "Foto kamera" : "File gambar"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Tutup pratinjau"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.url}
              alt={lightbox.name}
              className="max-h-full max-w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
