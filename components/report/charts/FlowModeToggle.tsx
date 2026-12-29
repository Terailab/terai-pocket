"use client";

import React from "react";
import type { FlowMode } from "./types";

interface FlowModeToggleProps {
  flowMode: FlowMode;
  onChange: (mode: FlowMode) => void;
}

export function FlowModeToggle({ flowMode, onChange }: FlowModeToggleProps) {
  return (
    <div className="inline-flex rounded-full bg-surface-muted p-0.5 ring-1 ring-line">
      <button
        type="button"
        onClick={() => onChange("cumulative")}
        className={`inline-flex min-h-11 items-center rounded-full px-3 py-1.5 text-caption font-medium transition cursor-pointer ${
          flowMode === "cumulative"
            ? "bg-surface text-ink shadow-card"
            : "text-muted hover:text-ink"
        }`}
      >
        Kumulatif
      </button>
      <button
        type="button"
        onClick={() => onChange("daily")}
        className={`inline-flex min-h-11 items-center rounded-full px-3 py-1.5 text-caption font-medium transition cursor-pointer ${
          flowMode === "daily"
            ? "bg-surface text-ink shadow-card"
            : "text-muted hover:text-ink"
        }`}
      >
        Per hari
      </button>
    </div>
  );
}
