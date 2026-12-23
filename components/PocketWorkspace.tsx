"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  FileText,
  MessageCircle,
  MoreHorizontal,
  RotateCcw,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  ChatTurnSchema,
  type ChatMessage,
  type CustomChartConfig,
  type CustomChartType,
  type PendingDraftRef,
  type StoredAppState,
  type Transaction,
} from "@/lib/schema";
import {
  computeMonthlySummary,
  filterTransactionsByMonth,
  getMonthKey,
  getMonthOptions,
  toIsoDate,
} from "@/lib/finance-engine";
import {
  clearAllAppState,
  loadAppState,
  resetToDemoState,
  saveAppState,
} from "@/lib/storage";
import { ChatPanel } from "./ChatPanel";
import { ReportDrawerTable } from "./ReportDrawerTable";

type ActiveTab = "chat" | "report";

const emptySubscribe = () => () => {};

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PocketWorkspace() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient) {
    return (
      <main className="flex h-dvh w-full items-center justify-center bg-[#f7f7f5]">
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] text-zinc-500 shadow-xs ring-1 ring-zinc-200/70">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Memuat Terai Pocket...
        </div>
      </main>
    );
  }

  return <PocketWorkspaceClient />;
}

function PocketWorkspaceClient() {
  const [state, setState] = useState<StoredAppState>(() => loadAppState());
  const [todayIso] = useState(() => toIsoDate(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getMonthKey(toIsoDate(new Date())),
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("chat");
  const [isSending, setIsSending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Persist changes back to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const monthOptions = useMemo(
    () =>
      getMonthOptions(
        state.transactions,
        getMonthKey(todayIso || `${selectedMonth}-01`),
      ),
    [state.transactions, selectedMonth, todayIso],
  );

  const monthTransactions = useMemo(
    () => filterTransactionsByMonth(state.transactions, selectedMonth),
    [state.transactions, selectedMonth],
  );

  const activeManualBudget = state.manualBudgets[selectedMonth];

  const summary = useMemo(
    () =>
      computeMonthlySummary(
        state.transactions,
        selectedMonth,
        activeManualBudget,
        todayIso,
      ),
    [state.transactions, selectedMonth, activeManualBudget, todayIso],
  );

  const latestPendingDraft: PendingDraftRef | null = useMemo(() => {
    const draft = monthTransactions.find((tx) => tx.status === "draft");
    if (!draft) return null;
    return {
      id: draft.id,
      type: draft.type,
      amount: draft.amount,
      category: draft.category,
      paymentMethod: draft.paymentMethod,
      note: draft.note,
      occurredAt: draft.occurredAt,
    };
  }, [monthTransactions]);

  const handleSend = async (rawText: string) => {
    if (isSending) return;
    const text = rawText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: makeId("msg"),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMsg],
    }));
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          selectedMonth,
          todayIso,
          pendingDraft: latestPendingDraft,
          summarySnapshot: summary,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      const parsedTurn = ChatTurnSchema.parse(json);

      const nowIso = new Date().toISOString();
      const createdIds: string[] = [];
      const createdChartIds: string[] = [];
      const draftIds: string[] = [];

      setState((prev) => {
        let nextTransactions = [...prev.transactions];
        let nextCustomCharts = [...(prev.customCharts ?? [])];

        if (
          parsedTurn.resolvesPendingDraft &&
          latestPendingDraft &&
          parsedTurn.transactions.length > 0
        ) {
          const updated = parsedTurn.transactions[0];
          nextTransactions = nextTransactions.map((tx) =>
            tx.id === latestPendingDraft.id
              ? {
                  ...tx,
                  ...updated,
                  status: updated.needsConfirmation ? "draft" : "confirmed",
                }
              : tx,
          );
        } else if (parsedTurn.transactions.length > 0) {
          const newRows: Transaction[] = parsedTurn.transactions.map((d) => {
            const id = makeId("tx");
            createdIds.push(id);
            const status =
              d.needsConfirmation || d.amount <= 0 ? "draft" : "confirmed";
            if (status === "draft") draftIds.push(id);
            return {
              ...d,
              id,
              status,
              sourceMessage: text,
              createdAt: nowIso,
            };
          });
          nextTransactions = [...newRows, ...nextTransactions];
        }

        if (parsedTurn.chartsToAdd && parsedTurn.chartsToAdd.length > 0) {
          const newCharts: CustomChartConfig[] = parsedTurn.chartsToAdd.map(
            (draft) => {
              const id = makeId("chart");
              createdChartIds.push(id);
              return {
                ...draft,
                id,
                createdAt: nowIso,
              };
            },
          );
          nextCustomCharts = [...newCharts, ...nextCustomCharts];
        }

        if (parsedTurn.intent === "remove_chart" && parsedTurn.removeChartQuery) {
          const query = parsedTurn.removeChartQuery.toLowerCase();
          if (query === "__last__") {
            nextCustomCharts = nextCustomCharts.slice(1);
          } else {
            nextCustomCharts = nextCustomCharts.filter(
              (c) =>
                !`${c.title} ${c.subtitle ?? ""} ${c.categoryFilter ?? ""} ${c.metric}`
                  .toLowerCase()
                  .includes(query),
            );
          }
        }

        const assistantMsg: ChatMessage = {
          id: makeId("msg"),
          role: "assistant",
          content: parsedTurn.reply,
          timestamp: nowIso,
          intent: parsedTurn.intent,
          providerUsed: parsedTurn.providerUsed,
          fallbackReason: parsedTurn.fallbackReason,
          undoTransactionIds: createdIds.length > 0 ? createdIds : undefined,
          undoChartIds: createdChartIds.length > 0 ? createdChartIds : undefined,
          draftTransactionIds: draftIds.length > 0 ? draftIds : undefined,
          suggestedFollowUps: parsedTurn.suggestedFollowUps,
          adviceTags: parsedTurn.adviceTags,
        };

        return {
          ...prev,
          transactions: nextTransactions,
          customCharts: nextCustomCharts,
          messages: [...prev.messages, assistantMsg],
        };
      });
    } catch {
      const errorMsg: ChatMessage = {
        id: makeId("msg"),
        role: "assistant",
        content: "Maaf, pesan belum bisa diproses. Coba kirim ulang sebentar lagi.",
        timestamp: new Date().toISOString(),
        providerUsed: "rule-based",
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, errorMsg],
      }));
    } finally {
      setIsSending(false);
    }
  };

  const handleUndo = (messageId: string, transactionIds: string[]) => {
    const idSet = new Set(transactionIds);
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => !idSet.has(tx.id)),
      messages: prev.messages.map((msg) =>
        msg.id === messageId ? { ...msg, undone: true } : msg,
      ),
    }));
  };

  const handleUndoCharts = (messageId: string, chartIds: string[]) => {
    const idSet = new Set(chartIds);
    setState((prev) => ({
      ...prev,
      customCharts: (prev.customCharts ?? []).filter((c) => !idSet.has(c.id)),
      messages: prev.messages.map((msg) =>
        msg.id === messageId ? { ...msg, undone: true } : msg,
      ),
    }));
  };

  const handleChangeCustomChartType = (id: string, nextType: CustomChartType) => {
    setState((prev) => ({
      ...prev,
      customCharts: (prev.customCharts ?? []).map((c) =>
        c.id === id ? { ...c, chartType: nextType } : c,
      ),
    }));
  };

  const handleRemoveCustomChart = (id: string) => {
    setState((prev) => ({
      ...prev,
      customCharts: (prev.customCharts ?? []).filter((c) => c.id !== id),
    }));
  };

  const handleAskChatForChart = (prompt?: string) => {
    setActiveTab("chat");
    if (prompt) {
      void handleSend(prompt);
    }
  };

  const handleUpdateTransaction = (id: string, patch: Partial<Transaction>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === id ? { ...tx, ...patch } : tx,
      ),
    }));
  };

  const handleDeleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  };

  const handleUpdateManualBudget = (budget: number | undefined) => {
    setState((prev) => {
      const nextBudgets = { ...prev.manualBudgets };
      if (budget === undefined) {
        delete nextBudgets[selectedMonth];
      } else {
        nextBudgets[selectedMonth] = budget;
      }
      return {
        ...prev,
        manualBudgets: nextBudgets,
      };
    });
  };

  const handleResetDemo = () => {
    const demo = resetToDemoState();
    setState(demo);
    setSelectedMonth(getMonthKey(todayIso));
    setMenuOpen(false);
  };

  const handleClearAll = () => {
    const cleared = clearAllAppState();
    setState(cleared);
    setMenuOpen(false);
  };

  return (
    <div className="flex h-dvh w-full flex-col bg-[#f7f7f5]">
      {/* Single Clean Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Wallet className="h-4 w-4" />
            </div>
            <span className="hidden sm:inline truncate text-[15px] font-semibold tracking-tight text-zinc-900">
              Terai Pocket
            </span>
          </div>

          {/* Segmented Top Tab Switcher */}
          <nav
            aria-label="Navigasi utama"
            className="inline-flex items-center rounded-full bg-zinc-100 p-1 ring-1 ring-zinc-200/60"
          >
            <button
              type="button"
              onClick={() => setActiveTab("chat")}
              aria-current={activeTab === "chat" ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all cursor-pointer ${
                activeTab === "chat"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("report")}
              aria-current={activeTab === "report" ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all cursor-pointer ${
                activeTab === "report"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Laporan</span>
              {summary.draftCount > 0 && (
                <span
                  className="inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-semibold text-white tabular-nums"
                  title={`${summary.draftCount} catatan perlu dicek`}
                >
                  {summary.draftCount}
                </span>
              )}
            </button>
          </nav>

          {/* Subtle Action Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
              aria-label="Menu lainnya"
            >
              <MoreHorizontal className="h-4.5 w-4.5" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-zinc-700 transition hover:bg-zinc-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-zinc-500" />
                    Muat data contoh
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus semua
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Active View Canvas */}
      <main className="min-h-0 flex-1 overflow-hidden">
        {activeTab === "chat" ? (
          <ChatPanel
            messages={state.messages}
            isSending={isSending}
            draftCount={summary.draftCount}
            onSend={handleSend}
            onUndo={handleUndo}
            onUndoCharts={handleUndoCharts}
            onOpenReport={() => setActiveTab("report")}
          />
        ) : (
          <ReportDrawerTable
            transactions={monthTransactions}
            customCharts={state.customCharts ?? []}
            summary={summary}
            todayIso={todayIso}
            monthOptions={monthOptions}
            selectedMonth={selectedMonth}
            manualBudget={activeManualBudget}
            onSelectMonth={setSelectedMonth}
            onUpdateManualBudget={handleUpdateManualBudget}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onChangeCustomChartType={handleChangeCustomChartType}
            onRemoveCustomChart={handleRemoveCustomChart}
            onAskChatForChart={handleAskChatForChart}
          />
        )}
      </main>
    </div>
  );
}
