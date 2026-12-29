"use client";

import type { SummarySnapshot } from "@/lib/schema";
import { MiniSummaryCard } from "./MiniSummaryCard";
import { OfflineBanner } from "./OfflineBanner";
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
    <div className="sticky top-0 z-30 border-b border-line/80 bg-background/95 backdrop-blur-md transition-colors duration-200">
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

      {activeTab === "chat" && (
        <MiniSummaryCard
          summary={summary}
          paceMeta={paceMeta}
          onOpenReport={() => onSelectTab("report")}
        />
      )}
    </div>
  );
}
