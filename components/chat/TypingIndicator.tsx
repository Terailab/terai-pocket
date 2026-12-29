"use client";

import React from "react";
import { AssistantAvatar } from "./AssistantAvatar";

const DOT_DELAYS = [0, 150, 300];

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" role="status" aria-live="polite">
      <AssistantAvatar />
      <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3 text-body text-muted shadow-card">
        <span className="flex items-center gap-1" aria-hidden="true">
          {DOT_DELAYS.map((delay) => (
            <span
              key={delay}
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
        Sedang mencatat...
      </div>
    </div>
  );
}
