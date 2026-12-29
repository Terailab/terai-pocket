"use client";

import Image from "next/image";
import type { SummarySnapshot } from "@/lib/schema";
import { AppMenu } from "./AppMenu";
import { SwapNav } from "./SwapNav";
import type { ActiveTab } from "./types";

interface TopHeaderProps {
  summary: SummarySnapshot;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOnboarding: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function TopHeader({
  summary,
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  onOpenOnboarding,
  onResetDemo,
  onClearAll,
}: TopHeaderProps) {
  return (
    <header>
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Image
            src="/pockets-logo-v2.svg"
            alt="Pockets"
            width={40}
            height={40}
            unoptimized
            priority
            className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
          />
          <div className="hidden min-w-0 sm:block">
            <span className="block truncate text-base font-semibold leading-tight tracking-tight text-ink">
              Pockets
            </span>
            <span className="block truncate text-caption font-medium leading-tight text-muted">
              {summary.monthLabel}
            </span>
          </div>
        </div>

        <SwapNav
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          draftCount={summary.draftCount}
          className="shrink-0"
        />

        <AppMenu
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          onOpenOnboarding={onOpenOnboarding}
          onResetDemo={onResetDemo}
          onClearAll={onClearAll}
        />
      </div>
    </header>
  );
}
