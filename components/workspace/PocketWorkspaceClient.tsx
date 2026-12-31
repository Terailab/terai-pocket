"use client";

import { useState } from "react";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { ReportDrawerTable } from "@/components/report/ReportDrawerTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useChatSender } from "./hooks/use-chat-sender";
import { useOnlineStatus } from "./hooks/use-online-status";
import { useSwipeTabs } from "./hooks/use-swipe-tabs";
import { useWorkspaceActions } from "./hooks/use-workspace-actions";
import { useWorkspaceState } from "./hooks/use-workspace-state";
import { WorkspaceTopChrome } from "./WorkspaceTopChrome";

interface PocketWorkspaceClientProps {
  onOpenOnboarding: () => void;
}

export function PocketWorkspaceClient({
  onOpenOnboarding,
}: PocketWorkspaceClientProps) {
  const ws = useWorkspaceState();
  const {
    state,
    setState,
    attachmentPreviews,
    setAttachmentPreviews,
    todayIso,
    selectedMonth,
    setSelectedMonth,
    activeTab,
    setActiveTab,
    chatPrefill,
    setChatPrefill,
    isSending,
    setIsSending,
    isDark,
    handleToggleTheme,
    monthOptions,
    monthTransactions,
    activeManualBudget,
    summary,
    latestPendingDraft,
  } = ws;

  const isOnline = useOnlineStatus();
  const isOffline = !isOnline;
  const [isConfirmClearAllOpen, setIsConfirmClearAllOpen] = useState(false);

  const handleSend = useChatSender({
    setState,
    setAttachmentPreviews,
    isSending,
    setIsSending,
    isOffline,
    selectedMonth,
    todayIso,
    latestPendingDraft,
    summary,
  });

  const actions = useWorkspaceActions({
    setState,
    setAttachmentPreviews,
    selectedMonth,
    todayIso,
    setSelectedMonth,
    setActiveTab,
    setChatPrefill,
  });

  const {
    swipeContainerRef,
    isDragging,
    dragOffset,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = useSwipeTabs(activeTab, setActiveTab);

  return (
    <div className="flex h-dvh w-full flex-col bg-background transition-colors duration-200">
      <WorkspaceTopChrome
        summary={summary}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isDark={isDark}
        isOffline={isOffline}
        onToggleTheme={handleToggleTheme}
        onOpenOnboarding={onOpenOnboarding}
        onResetDemo={actions.handleResetDemo}
        onClearAll={() => setIsConfirmClearAllOpen(true)}
      />

      <main
        ref={swipeContainerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="min-h-0 flex-1 overflow-hidden touch-pan-y"
      >
        <div
          className={`flex h-full w-[200%] will-change-transform ${
            isDragging
              ? "transition-none"
              : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:duration-200"
          }`}
          style={{
            transform: `translate3d(calc(${activeTab === "report" ? "-50%" : "0%"} + ${dragOffset}px), 0, 0)`,
          }}
        >
          <div
            className={`h-full w-1/2 shrink-0 overflow-hidden ${
              activeTab === "chat" ? "animate-pane-enter" : ""
            }`}
            aria-hidden={activeTab !== "chat"}
            inert={activeTab !== "chat"}
          >
            <ChatPanel
              messages={state.messages}
              transactions={state.transactions}
              attachmentPreviews={attachmentPreviews}
              isSending={isSending}
              isOffline={isOffline}
              prefillPrompt={chatPrefill}
              onPrefillConsumed={() => setChatPrefill(null)}
              onSend={handleSend}
              onUndo={actions.handleUndo}
              onUndoCharts={actions.handleUndoCharts}
              onOpenReport={() => setActiveTab("report")}
            />
          </div>

          <div
            className={`h-full w-1/2 shrink-0 overflow-hidden ${
              activeTab === "report" ? "animate-pane-enter" : ""
            }`}
            aria-hidden={activeTab !== "report"}
            inert={activeTab !== "report"}
          >
            <ReportDrawerTable
              transactions={monthTransactions}
              customCharts={state.customCharts ?? []}
              summary={summary}
              todayIso={todayIso}
              monthOptions={monthOptions}
              selectedMonth={selectedMonth}
              manualBudget={activeManualBudget}
              onSelectMonth={setSelectedMonth}
              onUpdateManualBudget={actions.handleUpdateManualBudget}
              onUpdateTransaction={actions.handleUpdateTransaction}
              onDeleteTransaction={actions.handleDeleteTransaction}
              onChangeCustomChartType={actions.handleChangeCustomChartType}
              onRemoveCustomChart={actions.handleRemoveCustomChart}
              onMoveCustomChart={actions.handleMoveCustomChart}
              onTogglePinCustomChart={actions.handleTogglePinCustomChart}
              onAskChatForChart={actions.handleAskChatForChart}
              onOpenChat={() => setActiveTab("chat")}
            />
          </div>
        </div>
      </main>
      <ConfirmDialog
        open={isConfirmClearAllOpen}
        title="Hapus semua data?"
        description="Semua transaksi, pesan chat, dan chart akan dihapus."
        confirmLabel="Hapus"
        destructive
        onConfirm={() => {
          actions.handleClearAll();
          setIsConfirmClearAllOpen(false);
        }}
        onCancel={() => setIsConfirmClearAllOpen(false)}
      />
    </div>
  );
}
