"use client";

import React from "react";
import type { FlowMode } from "./types";

interface FlowModeToggleProps {
  flowMode: FlowMode;
  onChange: (mode: FlowMode) => void;
}

export function FlowModeToggle({ flowMode, onChange }: FlowModeToggleProps) {
  return (
    <div className="inline-grid h-11 grid-cols-2 rounded-full border border-line bg-surface p-0.5">
      <button
        type="button"
        aria-pressed={flowMode === "cumulative"}
        onClick={() => onChange("cumulative")}
        className={`inline-flex h-full items-center justify-center rounded-full px-3.5 text-caption font-medium transition-colors cursor-pointer ${
          flowMode === "cumulative"
            ? "bg-ink text-background"
            : "text-muted hover:text-ink"
        }`}
      >
        Kumulatif
      </button>
      <button
        type="button"
        aria-pressed={flowMode === "daily"}
        onClick={() => onChange("daily")}
        className={`inline-flex h-full items-center justify-center rounded-full px-3.5 text-caption font-medium transition-colors cursor-pointer ${
          flowMode === "daily"
            ? "bg-ink text-background"
            : "text-muted hover:text-ink"
        }`}
      >
        Per hari
      </button>
    </div>
  );
}
