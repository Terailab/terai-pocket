"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  FileText,
  MessageCircle,
  Moon,
  MoreHorizontal,
  RotateCcw,
  Sun,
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
import { formatShortRupiah } from "@/lib/finance-engine";
import { DEFAULT_FOLLOW_UPS, FOLLOW_UP_TEMPLATES } from "@/lib/follow-up-prompts";
import { applyTheme, getStoredTheme, type ThemeMode } from "@/lib/theme";
import { ChatPanel, type PendingAttachment } from "./ChatPanel";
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
      <main className="flex h-dvh w-full items-center justify-center bg-[#f7f6f2] dark:bg-[#0f0f13]">
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] text-zinc-500 shadow-xs ring-1 ring-zinc-200/70 dark:bg-[#18181f] dark:text-zinc-400 dark:ring-zinc-800">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" />
          Memuat Terai Pocket...
        </div>
      </main>
    );
  }

  return <PocketWorkspaceClient />;
}

function PocketWorkspaceClient() {
  const [state, setState] = useState<StoredAppState>(() => loadAppState());
  const [attachmentPreviews, setAttachmentPreviews] = useState<
    Record<string, string>
  >({});
  const [todayIso] = useState(() => toIsoDate(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getMonthKey(toIsoDate(new Date())),
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("chat");
  const [isSending, setIsSending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [dragOffset, setDragOffset] = useState(0);

  const isDark = theme === "dark";

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };
  const [isDragging, setIsDragging] = useState(false);
  const swipeContainerRef = useRef<HTMLElement | null>(null);
  const swipeStateRef = useRef<{
    active: boolean;
    locked: "horizontal" | "vertical" | null;
    startX: number;
    startY: number;
    startTime: number;
    width: number;
    lastDx: number;
  }>({
    active: false,
    locked: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    width: 1,
    lastDx: 0,
  });

  const isHorizontalScrollableAncestor = (
    target: EventTarget | null,
    boundary: HTMLElement | null,
  ): boolean => {
    let el = target instanceof HTMLElement ? target : null;
    while (el && el !== boundary) {
      if (el.scrollWidth > el.clientWidth + 1) {
        const overflowX = window.getComputedStyle(el).overflowX;
        if (overflowX === "auto" || overflowX === "scroll") {
          return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) return;
    if (window.innerWidth >= 640) return;

    const target = e.target;
    if (target instanceof HTMLElement) {
      if (
        target.closest("input, textarea, select, .recharts-wrapper, [data-no-swipe]") ||
        isHorizontalScrollableAncestor(target, swipeContainerRef.current)
      ) {
        return;
      }
    }

    const touch = e.touches[0];
    const width = swipeContainerRef.current?.clientWidth || window.innerWidth || 1;
    swipeStateRef.current = {
      active: true,
      locked: null,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      width,
      lastDx: 0,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const s = swipeStateRef.current;
    if (!s.active || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - s.startX;
    const dy = touch.clientY - s.startY;

    if (!s.locked) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        s.locked = "vertical";
        s.active = false;
        return;
      }
      s.locked = "horizontal";
      setIsDragging(true);
    }

    if (s.locked !== "horizontal") return;

    s.lastDx = dx;
    const pushingPastStart = activeTab === "chat" && dx > 0;
    const pushingPastEnd = activeTab === "report" && dx < 0;
    const resistedDx =
      pushingPastStart || pushingPastEnd
        ? Math.max(-48, Math.min(48, dx * 0.25))
        : Math.max(-s.width, Math.min(s.width, dx));

    setDragOffset(resistedDx);
  };

  const handleTouchEnd = () => {
    const s = swipeStateRef.current;
    if (!s.active) return;

    const wasHorizontal = s.locked === "horizontal";
    const dx = s.lastDx;
    const elapsed = Math.max(1, Date.now() - s.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const distanceThreshold = Math.min(80, s.width * 0.22);
    const shouldSwitch =
      wasHorizontal &&
      (Math.abs(dx) >= distanceThreshold || (velocity > 0.45 && Math.abs(dx) > 36));

    swipeStateRef.current.active = false;
    swipeStateRef.current.locked = null;
    swipeStateRef.current.lastDx = 0;

    setIsDragging(false);
    setDragOffset(0);

    if (shouldSwitch) {
      if (dx < 0 && activeTab === "chat") {
        setActiveTab("report");
      } else if (dx > 0 && activeTab === "report") {
        setActiveTab("chat");
      }
    }
  };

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

  const handleSend = async (
    rawText: string,
    attachments?: PendingAttachment[],
  ) => {
    if (isSending) return;
    const text = rawText.trim();
    const hasAttachments = Boolean(attachments && attachments.length > 0);
    if (!text && !hasAttachments) return;

    const attachmentMeta = attachments?.map((att) => ({
      id: att.id,
      name: att.name,
      size: att.size,
      mimeType: att.mimeType,
      kind: att.kind,
      source: att.source,
    }));

    if (attachments && attachments.length > 0) {
      setAttachmentPreviews((prev) => {
        const next = { ...prev };
        for (const att of attachments) {
          if (att.previewUrl) next[att.id] = att.previewUrl;
        }
        return next;
      });
    }

    const userMsg: ChatMessage = {
      id: makeId("msg"),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
      attachments: attachmentMeta,
    };

    if (hasAttachments && attachments) {
      const cameraCount = attachments.filter((a) => a.source === "camera").length;
      const fileCount = attachments.length - cameraCount;
      const parts: string[] = [];
      if (cameraCount > 0) parts.push(`${cameraCount} foto struk`);
      if (fileCount > 0) parts.push(`${fileCount} file`);
      const summaryLabel = parts.join(" dan ");

      const prototypeReply: ChatMessage = {
        id: makeId("msg"),
        role: "assistant",
        content: `Lampiran **${summaryLabel}** sudah diterima.\n\nPada versi prototype ini, **engine pembacaan struk & file belum diaktifkan** — jadi transaksi belum otomatis masuk ke Laporan. Untuk sementara, kamu tetap bisa mencatat lewat chat.`,
        timestamp: new Date().toISOString(),
        intent: "chitchat",
        providerUsed: "rule-based",
        suggestedFollowUps: [
          FOLLOW_UP_TEMPLATES.logExpense.label,
          FOLLOW_UP_TEMPLATES.logIncome.label,
          FOLLOW_UP_TEMPLATES.monthlySummary.label,
        ],
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMsg, prototypeReply],
      }));
      return;
    }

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
          suggestedFollowUps:
            parsedTurn.suggestedFollowUps && parsedTurn.suggestedFollowUps.length > 0
              ? parsedTurn.suggestedFollowUps
              : DEFAULT_FOLLOW_UPS,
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

  const revokeAllAttachmentPreviews = () => {
    setAttachmentPreviews((prev) => {
      Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
      return {};
    });
  };

  const handleResetDemo = () => {
    revokeAllAttachmentPreviews();
    const demo = resetToDemoState();
    setState(demo);
    setSelectedMonth(getMonthKey(todayIso));
    setMenuOpen(false);
  };

  const handleClearAll = () => {
    revokeAllAttachmentPreviews();
    const cleared = clearAllAppState();
    setState(cleared);
    setMenuOpen(false);
  };

  const renderSwapNav = (className: string) => (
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
        onClick={() => setActiveTab("chat")}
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
        onClick={() => setActiveTab("report")}
        aria-current={activeTab === "report" ? "page" : undefined}
        className={`relative z-10 inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1 text-[12px] font-medium transition-colors cursor-pointer sm:px-5 sm:text-[13px] ${
          activeTab === "report"
            ? "text-zinc-900 dark:text-zinc-100"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        }`}
      >
        <FileText className="h-3.5 w-3.5" />
        <span>Laporan</span>
        {summary.draftCount > 0 && (
          <span
            className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-semibold text-white tabular-nums sm:h-4.5 sm:min-w-[18px] sm:text-[10px]"
            title={`${summary.draftCount} catatan perlu dicek`}
          >
            {summary.draftCount}
          </span>
        )}
      </button>
    </nav>
  );

  const paceMeta = (() => {
    switch (summary.paceStatus) {
      case "aman":
        return {
          label:
            summary.dailySafeSpend > 0
              ? `Aman · ${formatShortRupiah(summary.dailySafeSpend)}/hari`
              : "Aman",
          pill: "bg-brand-50 text-brand-700 ring-brand-200/80 dark:bg-brand-600/20 dark:text-[#b4a9ff] dark:ring-brand-500/35",
          dot: "bg-brand-500",
          bar: "bg-brand-500",
        };
      case "waspada":
        return {
          label:
            summary.dailySafeSpend > 0
              ? `Ngebut · ${formatShortRupiah(summary.dailySafeSpend)}/hari`
              : "Mulai ngebut",
          pill: "bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
          dot: "bg-amber-500",
          bar: "bg-amber-500",
        };
      case "defisit":
        return {
          label: "Lewat batas",
          pill: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
          dot: "bg-rose-500",
          bar: "bg-rose-500",
        };
      default:
        return {
          label: "Belum diatur",
          pill: "bg-zinc-100 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700",
          dot: "bg-zinc-400",
          bar: "bg-zinc-300 dark:bg-zinc-600",
        };
    }
  })();

  return (
    <div className="flex h-dvh w-full flex-col bg-[#f7f6f2] transition-colors duration-200 dark:bg-[#0f0f13]">
      {/* Unified Top Chrome (Header + Mini Summary Card + Mobile Swap) */}
      <div className="sticky top-0 z-30 border-b border-zinc-200/75 bg-[#f7f6f2]/95 backdrop-blur-md transition-colors duration-200 dark:border-zinc-800/90 dark:bg-[#0f0f13]/95">
        {/* Top Navigation Bar */}
        <header>
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
            {/* Brand + Month Subtext */}
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5843fa] to-brand-600 text-white shadow-sm shadow-brand-600/25">
                <Wallet className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <span className="block truncate text-[15px] font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-100">
                  Pockets
                </span>
                <span className="block truncate text-[11px] font-medium leading-tight text-zinc-500 dark:text-zinc-400">
                  {summary.monthLabel}
                </span>
              </div>
            </div>

            {/* Desktop/Laptop Swap Switcher (aligned with logo) */}
            {renderSwapNav("hidden sm:grid")}

            {/* Subtle Action Menu */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900 active:scale-95 cursor-pointer sm:h-10 sm:w-10 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                aria-label="Menu lainnya"
                aria-expanded={menuOpen}
              >
                <MoreHorizontal className="h-5 w-5" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-800 dark:bg-[#18181f] dark:shadow-black/40">
                    {/* Theme Toggle Row */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isDark}
                      onClick={handleToggleTheme}
                      className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-zinc-700 transition hover:bg-zinc-50 cursor-pointer dark:text-zinc-200 dark:hover:bg-zinc-800/80"
                    >
                      <span className="flex items-center gap-2">
                        {isDark ? (
                          <Moon className="h-3.5 w-3.5 text-[#9f91ff]" />
                        ) : (
                          <Sun className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        <span>Mode gelap</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                          isDark ? "bg-brand-600" : "bg-zinc-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                            isDark ? "translate-x-[19px]" : "translate-x-[3px]"
                          }`}
                        />
                      </span>
                    </button>

                    <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />

                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-zinc-700 transition hover:bg-zinc-50 cursor-pointer dark:text-zinc-200 dark:hover:bg-zinc-800/80"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                      Muat data contoh
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-rose-600 transition hover:bg-rose-50 cursor-pointer dark:text-rose-400 dark:hover:bg-rose-500/15"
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

        {/* Mini Summary Card with Slim Progress Track */}
        <div className="px-3 pb-2 pt-0.5 sm:px-6 sm:pb-2.5 sm:pt-0">
          <button
            type="button"
            onClick={() => setActiveTab("report")}
            aria-label="Lihat detail laporan"
            className="mx-auto block w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-200/85 bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-brand-200 active:scale-[0.995] cursor-pointer dark:border-zinc-800 dark:bg-[#18181f] dark:hover:border-brand-500/40"
          >
            <div className="flex items-center justify-between gap-3 px-3.5 py-2 sm:px-4 sm:py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-medium leading-tight text-zinc-500 dark:text-zinc-400">
                    Sisa anggaran
                  </span>
                  {summary.draftCount > 0 && (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold leading-none text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      {summary.draftCount} cek
                    </span>
                  )}
                </div>
                <p
                  className={`mt-0.5 truncate text-[16px] font-bold leading-tight tracking-tight tabular-nums sm:text-[17px] ${
                    summary.remainingBudget < 0
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-zinc-900 dark:text-zinc-100"
                  }`}
                >
                  {formatShortRupiah(summary.remainingBudget)}
                </p>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ring-1 tabular-nums sm:text-[12px] ${paceMeta.pill}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${paceMeta.dot}`} />
                {paceMeta.label}
              </span>
            </div>

            {summary.budgetBase > 0 && (
              <div className="relative h-[3px] w-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className={`h-full transition-all duration-500 ${paceMeta.bar}`}
                  style={{ width: `${Math.min(100, summary.spentPercent)}%` }}
                />
                <div
                  className="absolute bottom-0 top-0 w-0.5 bg-zinc-900/45 dark:bg-white/60"
                  style={{ left: `${Math.min(99, summary.expectedSpendPercent)}%` }}
                  title={`Posisi hari ini: ${summary.expectedSpendPercent}% bulan berjalan`}
                />
              </div>
            )}
          </button>
        </div>

        {/* Mobile Centered Swap Switcher below the Summary Card */}
        <div className="px-4 pb-2 pt-0.5 sm:hidden">
          {renderSwapNav("mx-auto")}
        </div>
      </div>

      {/* Active View Canvas with Mobile Swipe Gesture */}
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
            className="h-full w-1/2 shrink-0 overflow-hidden"
            aria-hidden={activeTab !== "chat"}
            inert={activeTab !== "chat"}
          >
            <ChatPanel
              messages={state.messages}
              attachmentPreviews={attachmentPreviews}
              isSending={isSending}
              onSend={handleSend}
              onUndo={handleUndo}
              onUndoCharts={handleUndoCharts}
              onOpenReport={() => setActiveTab("report")}
            />
          </div>

          <div
            className="h-full w-1/2 shrink-0 overflow-hidden"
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
              onUpdateManualBudget={handleUpdateManualBudget}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              onChangeCustomChartType={handleChangeCustomChartType}
              onRemoveCustomChart={handleRemoveCustomChart}
              onAskChatForChart={handleAskChatForChart}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
