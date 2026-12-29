"use client";

import type { Dispatch, SetStateAction } from "react";
import type {
  CustomChartType,
  StoredAppState,
  Transaction,
} from "@/lib/schema";
import { getMonthKey } from "@/lib/finance";
import {
  clearAllAppState,
  resetToDemoState,
} from "@/lib/storage";
import type { ActiveTab } from "../types";
import type { HandleSend } from "./use-chat-sender";

interface UseWorkspaceActionsParams {
  setState: Dispatch<SetStateAction<StoredAppState>>;
  setAttachmentPreviews: Dispatch<SetStateAction<Record<string, string>>>;
  selectedMonth: string;
  todayIso: string;
  setSelectedMonth: (monthKey: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  handleSend: HandleSend;
}

export function useWorkspaceActions({
  setState,
  setAttachmentPreviews,
  selectedMonth,
  todayIso,
  setSelectedMonth,
  setActiveTab,
  handleSend,
}: UseWorkspaceActionsParams) {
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
      return { ...prev, manualBudgets: nextBudgets };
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
  };

  const handleClearAll = () => {
    revokeAllAttachmentPreviews();
    const cleared = clearAllAppState();
    setState(cleared);
  };

  return {
    handleUndo,
    handleUndoCharts,
    handleChangeCustomChartType,
    handleRemoveCustomChart,
    handleAskChatForChart,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleUpdateManualBudget,
    handleResetDemo,
    handleClearAll,
  };
}
