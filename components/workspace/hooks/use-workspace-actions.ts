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
import { useToast } from "@/components/toast/ToastContext";

interface UseWorkspaceActionsParams {
  setState: Dispatch<SetStateAction<StoredAppState>>;
  setAttachmentPreviews: Dispatch<SetStateAction<Record<string, string>>>;
  selectedMonth: string;
  todayIso: string;
  setSelectedMonth: (monthKey: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setChatPrefill: (prompt: string | null) => void;
}

export function useWorkspaceActions({
  setState,
  setAttachmentPreviews,
  selectedMonth,
  todayIso,
  setSelectedMonth,
  setActiveTab,
  setChatPrefill,
}: UseWorkspaceActionsParams) {
  const { showToast } = useToast();
  const handleUndo = (messageId: string, transactionIds: string[]) => {
    const idSet = new Set(transactionIds);
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => !idSet.has(tx.id)),
      messages: prev.messages.map((msg) =>
        msg.id === messageId ? { ...msg, undone: true } : msg,
      ),
    }));
    showToast({ message: "Transaksi dibatalkan", tone: "info" });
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
    showToast({ message: "Chart dibatalkan", tone: "info" });
  };

  const handleChangeCustomChartType = (id: string, nextType: CustomChartType) => {
    setState((prev) => ({
      ...prev,
      customCharts: (prev.customCharts ?? []).map((c) =>
        c.id === id ? { ...c, type: nextType } : c,
      ),
    }));
  };

  const handleRemoveCustomChart = (id: string) => {
    setState((prev) => ({
      ...prev,
      customCharts: (prev.customCharts ?? []).filter((c) => c.id !== id),
    }));
  };

  const handleMoveCustomChart = (id: string, direction: "up" | "down") => {
    setState((prev) => {
      const charts = [...(prev.customCharts ?? [])];
      const index = charts.findIndex((c) => c.id === id);
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (
        index < 0 ||
        targetIndex < 0 ||
        targetIndex >= charts.length
      ) {
        return prev;
      }
      [charts[index], charts[targetIndex]] = [
        charts[targetIndex],
        charts[index],
      ];
      return { ...prev, customCharts: charts };
    });
  };

  const handleTogglePinCustomChart = (id: string) => {
    setState((prev) => {
      const charts = prev.customCharts ?? [];
      const target = charts.find((c) => c.id === id);
      if (!target) return prev;
      const nextPinned = !target.pinned;
      const updated = charts
        .map((c) => (c.id === id ? { ...c, pinned: nextPinned } : c))
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
      return { ...prev, customCharts: updated };
    });
  };

  const handleAskChatForChart = (prompt?: string) => {
    setActiveTab("chat");
    if (prompt) {
      setChatPrefill(prompt);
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

  const handleDeleteTransaction = (tx: Transaction) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((item) => item.id !== tx.id),
    }));
    showToast({
      message: `"${tx.note}" dihapus.`,
      tone: "info",
      actionLabel: "Urungkan",
      onAction: () => {
        setState((prev) => ({
          ...prev,
          transactions: [tx, ...prev.transactions],
        }));
      },
      duration: 7000,
    });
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
    showToast({ message: "Data contoh dimuat ulang", tone: "success" });
  };

  const handleClearAll = () => {
    revokeAllAttachmentPreviews();
    const cleared = clearAllAppState();
    setState(cleared);
    showToast({ message: "Semua data dihapus", tone: "info" });
  };

  return {
    handleUndo,
    handleUndoCharts,
    handleChangeCustomChartType,
    handleRemoveCustomChart,
    handleMoveCustomChart,
    handleTogglePinCustomChart,
    handleAskChatForChart,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleUpdateManualBudget,
    handleResetDemo,
    handleClearAll,
  };
}
