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
          className="min-h-[36px] rounded-full bg-white px-3 py-1.5 text-[12px] text-zinc-700 ring-1 ring-zinc-200/80 transition hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200 active:scale-[0.98] disabled:opacity-50 cursor-pointer dark:bg-[#18181f] dark:text-zinc-300 dark:ring-zinc-800 dark:hover:bg-brand-600/20 dark:hover:text-[#b4a9ff] dark:hover:ring-brand-500/40"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
