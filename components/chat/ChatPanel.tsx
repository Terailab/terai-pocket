"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSpeechRecognition } from "@/lib/hooks/use-speech-recognition";
import { CameraCaptureModal } from "./camera/CameraCaptureModal";
import { ChatComposer } from "./ChatComposer";
import { ChatLightbox } from "./ChatLightbox";
import { ChatTimeline } from "./ChatTimeline";
import { DragOverlay } from "./DragOverlay";
import { HiddenFileInputs } from "./HiddenFileInputs";
import { useAttachments } from "./hooks/use-attachments";
import { useAttachmentMenu } from "./hooks/use-attachment-menu";
import { useComposerInput } from "./hooks/use-composer-input";
import { useFileDrop } from "./hooks/use-file-drop";
import { useLightbox } from "./hooks/use-lightbox";
import { useTimelineScroll } from "./hooks/use-timeline-scroll";
import type { ChatPanelProps } from "./types";

export function ChatPanel({
  messages,
  transactions,
  attachmentPreviews,
  isSending,
  isOffline,
  prefillPrompt,
  onPrefillConsumed,
  onSend,
  onUndo,
  onUndoCharts,
  onOpenReport,
}: ChatPanelProps) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement | null>(null);

  const {
    input,
    setInput,
    inputRef,
    handleVoiceResult,
    applyFollowUp,
    applyPrefill,
  } = useComposerInput();
  const {
    pendingAttachments,
    attachError,
    setAttachError,
    addFiles,
    removePendingAttachment,
    clearPendingAttachments,
  } = useAttachments();
  const { attachMenuOpen, setAttachMenuOpen, attachMenuRef } = useAttachmentMenu();
  const { lightbox, setLightbox } = useLightbox();
  const { isDraggingFile, handleDragEnter, handleDragOver, handleDragLeave, handleDrop } =
    useFileDrop(addFiles);
  const timelineRef = useTimelineScroll(messages.length, isSending);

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
    if (!isOffline) return;
    setAttachMenuOpen(false);
    if (isListening) {
      stopVoice();
    }
  }, [isOffline, isListening, setAttachMenuOpen, stopVoice]);

  useEffect(() => {
    if (!prefillPrompt) return;
    applyPrefill(prefillPrompt);
    onPrefillConsumed?.();
  }, [prefillPrompt, applyPrefill, onPrefillConsumed]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isOffline) return;
    if (isListening) {
      stopVoice();
    }
    const trimmed = input.trim();
    if ((!trimmed && pendingAttachments.length === 0) || isSending) return;
    const toSend = pendingAttachments;
    setInput("");
    clearPendingAttachments();
    setAttachMenuOpen(false);
    setAttachError(null);
    clearVoiceError();
    onSend(trimmed, toSend.length > 0 ? toSend : undefined);
    inputRef.current?.focus();
  };

  const handleSelectFollowUp = (label: string) => {
    if (isOffline) return;
    applyFollowUp(label);
    clearVoiceError();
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
      className="relative flex h-full flex-col bg-background transition-colors duration-200"
    >
      <HiddenFileInputs
        fileInputRef={fileInputRef}
        cameraFallbackInputRef={cameraFallbackInputRef}
        addFiles={addFiles}
      />

      {isDraggingFile && <DragOverlay />}

      <ChatTimeline
        timelineRef={timelineRef}
        messages={messages}
        transactions={transactions}
        attachmentPreviews={attachmentPreviews}
        isSending={isSending}
        isOffline={isOffline}
        onUndo={onUndo}
        onUndoCharts={onUndoCharts}
        onOpenReport={onOpenReport}
        onSelectFollowUp={handleSelectFollowUp}
        onOpenLightbox={setLightbox}
      />

      <ChatComposer
        input={input}
        setInput={setInput}
        inputRef={inputRef}
        handleSubmit={handleSubmit}
        handleKeyDown={handleKeyDown}
        attachMenuOpen={attachMenuOpen}
        setAttachMenuOpen={setAttachMenuOpen}
        attachMenuRef={attachMenuRef}
        onOpenCamera={() => setCameraOpen(true)}
        onPickFile={() => fileInputRef.current?.click()}
        isSending={isSending}
        isOffline={isOffline}
        pendingAttachments={pendingAttachments}
        attachError={attachError}
        onRemoveAttachment={removePendingAttachment}
        onClearAttachError={() => setAttachError(null)}
        isListening={isListening}
        interimTranscript={interimTranscript}
        voiceError={voiceError}
        onClearVoiceError={clearVoiceError}
        toggleVoice={toggleVoice}
        isVoiceSupported={isVoiceSupported}
      />

      {cameraOpen && (
        <CameraCaptureModal
          onClose={() => setCameraOpen(false)}
          onCapture={(file) => addFiles([file], "camera")}
          onPickFromDevice={() => cameraFallbackInputRef.current?.click()}
        />
      )}

      {lightbox && (
        <ChatLightbox lightbox={lightbox} onClose={() => setLightbox(null)} />
      )}
    </section>
  );
}
