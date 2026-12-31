"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { expandFollowUpPrompt } from "@/lib/chat/follow-up-prompts";

export function useComposerInput() {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  const handleVoiceResult = useCallback((transcript: string) => {
    setInput((prev) => {
      const base = prev.trim();
      return base ? `${base} ${transcript}` : transcript;
    });
    inputRef.current?.focus();
  }, []);

  const applyFollowUp = (label: string) => {
    const template = expandFollowUpPrompt(label);
    setInput(template);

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

  const applyPrefill = useCallback((text: string) => {
    setInput(text);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(text.length, text.length);
    });
  }, []);

  return {
    input,
    setInput,
    inputRef,
    handleVoiceResult,
    applyFollowUp,
    applyPrefill,
  };
}
