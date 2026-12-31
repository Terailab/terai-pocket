"use client";

import React from "react";

interface FollowUpChipsProps {
  prompts: string[];
  isSending: boolean;
  isOffline: boolean;
  onSelect: (prompt: string) => void;
}

export function FollowUpChips({
  prompts,
  isSending,
  isOffline,
  onSelect,
}: FollowUpChipsProps) {
  if (prompts.length === 0) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={isSending || isOffline}
          onClick={() => onSelect(prompt)}
          className="min-h-11 rounded-full bg-surface px-3.5 py-2 text-label text-ink ring-1 ring-line transition hover:bg-brand-soft hover:text-brand-700 hover:ring-brand-200 active:scale-[0.98] disabled:opacity-50 cursor-pointer dark:hover:text-foreground dark:hover:ring-line-strong"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
