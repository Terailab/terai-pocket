"use client";

import React from "react";
import { Sparkles } from "lucide-react";

export function AssistantAvatar() {
  return (
    <span
      aria-hidden="true"
      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-600 ring-1 ring-brand-200/80 dark:text-brand-400 dark:ring-brand-500/30"
    >
      <Sparkles className="h-4 w-4" />
    </span>
  );
}
