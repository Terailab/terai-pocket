"use client";

import React from "react";
import type { FlowMode } from "./types";

interface FlowModeToggleProps {
  flowMode: FlowMode;
  onChange: (mode: FlowMode) => void;
}

export function FlowModeToggle({ flowMode, onChange }: FlowModeToggleProps) {
  return (
    <div className="inline-flex rounded-full bg-zinc-100 p-0.5 ring-1 ring-zinc-200/60 dark:bg-zinc-800/80 dark:ring-zinc-700/60">
      <button
        type="button"
        onClick={() => onChange("cumulative")}
        className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
          flowMode === "cumulative"
            ? "bg-white text-zinc-900 shadow-xs dark:bg-[#18181f] dark:text-zinc-100"
            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        Kumulatif
      </button>
      <button
        type="button"
        onClick={() => onChange("daily")}
        className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
          flowMode === "daily"
            ? "bg-white text-zinc-900 shadow-xs dark:bg-[#18181f] dark:text-zinc-100"
            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        Per hari
      </button>
    </div>
  );
}
