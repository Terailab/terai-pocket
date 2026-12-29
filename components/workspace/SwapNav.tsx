"use client";

import { FileText, MessageCircle } from "lucide-react";
import type { ActiveTab } from "./types";

interface SwapNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  draftCount: number;
  className: string;
}

export function SwapNav({
  activeTab,
  onSelectTab,
  draftCount,
  className,
}: SwapNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className={`relative grid w-fit grid-cols-2 items-center rounded-full bg-zinc-200/70 p-0.5 dark:bg-zinc-800/80 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-xs ring-1 ring-zinc-200/80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#18181f] dark:ring-zinc-700/80 ${
          activeTab === "report" ? "translate-x-full" : "translate-x-0"
        }`}
      />
      <button
        type="button"
        onClick={() => onSelectTab("chat")}
        aria-current={activeTab === "chat" ? "page" : undefined}
        className={`relative z-10 inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1 text-[12px] font-medium transition-colors cursor-pointer sm:px-5 sm:text-[13px] ${
          activeTab === "chat"
            ? "text-zinc-900 dark:text-zinc-100"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>Chat</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("report")}
        aria-current={activeTab === "report" ? "page" : undefined}
        className={`relative z-10 inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1 text-[12px] font-medium transition-colors cursor-pointer sm:px-5 sm:text-[13px] ${
          activeTab === "report"
            ? "text-zinc-900 dark:text-zinc-100"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        <FileText className="h-3.5 w-3.5" />
        <span>Laporan</span>
        {draftCount > 0 && (
          <span
            className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-semibold text-white tabular-nums sm:h-4.5 sm:min-w-[18px] sm:text-[10px]"
            title={`${draftCount} catatan perlu dicek`}
          >
            {draftCount}
          </span>
        )}
      </button>
    </nav>
  );
}
