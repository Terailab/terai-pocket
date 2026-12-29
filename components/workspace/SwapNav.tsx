"use client";

import { FileText, MessageCircle } from "lucide-react";
import type { ActiveTab } from "./types";

interface SwapNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  draftCount: number;
  className?: string;
}

export function SwapNav({
  activeTab,
  onSelectTab,
  draftCount,
  className = "",
}: SwapNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className={`relative grid w-fit grid-cols-2 items-center rounded-full bg-surface-muted p-0.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] rounded-full bg-surface shadow-card ring-1 ring-line transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          activeTab === "report" ? "translate-x-full" : "translate-x-0"
        }`}
      />
      <button
        type="button"
        onClick={() => onSelectTab("chat")}
        aria-current={activeTab === "chat" ? "page" : undefined}
        className={`relative z-10 inline-flex min-h-11 items-center justify-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-label font-medium transition-colors cursor-pointer sm:gap-1.5 sm:px-5 ${
          activeTab === "chat"
            ? "text-ink"
            : "text-muted hover:text-ink"
        }`}
      >
        <MessageCircle className="h-4 w-4" />
        <span>Chat</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("report")}
        aria-current={activeTab === "report" ? "page" : undefined}
        className={`relative z-10 inline-flex min-h-11 items-center justify-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-label font-medium transition-colors cursor-pointer sm:gap-1.5 sm:px-5 ${
          activeTab === "report"
            ? "text-ink"
            : "text-muted hover:text-ink"
        }`}
      >
        <FileText className="h-4 w-4" />
        <span>Laporan</span>
        {draftCount > 0 && (
          <span
            className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-warning px-1 text-caption font-semibold text-background tabular-nums"
            title={`${draftCount} catatan perlu dicek`}
          >
            {draftCount}
          </span>
        )}
      </button>
    </nav>
  );
}
