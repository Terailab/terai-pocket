"use client";

import type { SummarySnapshot } from "@/lib/schema";
import { MiniSummaryCard } from "./MiniSummaryCard";
import { OfflineBanner } from "./OfflineBanner";
import { SwapNav } from "./SwapNav";
import { TopHeader } from "./TopHeader";
import { getPaceMeta } from "./pace-meta";
import type { ActiveTab } from "./types";

interface WorkspaceTopChromeProps {
  summary: SummarySnapshot;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  isDark: boolean;
  isOffline: boolean;
  onToggleTheme: () => void;
  onOpenOnboarding: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function WorkspaceTopChrome({
  summary,
  activeTab,
  onSelectTab,
  isDark,
  isOffline,
  onToggleTheme,
  onOpenOnboarding,
  onResetDemo,
  onClearAll,
}: WorkspaceTopChromeProps) {
  const paceMeta = getPaceMeta(summary);

  return (
    <div className="sticky top-0 z-30 border-b border-zinc-200/75 bg-[#f7f6f2]/95 backdrop-blur-md transition-colors duration-200 dark:border-zinc-800/90 dark:bg-[#0f0f13]/95">
      <TopHeader
        summary={summary}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onOpenOnboarding={onOpenOnboarding}
        onResetDemo={onResetDemo}
        onClearAll={onClearAll}
      />

      {isOffline && <OfflineBanner />}

      <MiniSummaryCard
        summary={summary}
        paceMeta={paceMeta}
        onOpenReport={() => onSelectTab("report")}
      />

      <div className="px-4 pb-2 pt-0.5 sm:hidden">
        <SwapNav
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          draftCount={summary.draftCount}
          className="mx-auto"
        />
      </div>
    </div>
  );
}
