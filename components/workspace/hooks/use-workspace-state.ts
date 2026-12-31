"use client";

import { useEffect, useMemo, useState } from "react";
import type { PendingDraftRef, StoredAppState } from "@/lib/schema";
import {
  computeMonthlySummary,
  filterTransactionsByMonth,
  getMonthKey,
  getMonthOptions,
  toIsoDate,
} from "@/lib/finance";
import { loadAppState, saveAppState } from "@/lib/storage";
import type { ActiveTab } from "../types";
import { useThemeToggle } from "./use-theme-toggle";

export function useWorkspaceState() {
  const [state, setState] = useState<StoredAppState>(() => loadAppState());
  const [attachmentPreviews, setAttachmentPreviews] = useState<
    Record<string, string>
  >({});
  const [todayIso] = useState(() => toIsoDate(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(() =>
    getMonthKey(toIsoDate(new Date())),
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("chat");
  const [chatPrefill, setChatPrefill] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const { theme, isDark, handleToggleTheme } = useThemeToggle();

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

  return {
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
    theme,
    isDark,
    handleToggleTheme,
    monthOptions,
    monthTransactions,
    activeManualBudget,
    summary,
    latestPendingDraft,
  };
}

export type WorkspaceState = ReturnType<typeof useWorkspaceState>;
