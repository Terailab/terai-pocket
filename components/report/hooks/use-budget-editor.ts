"use client";

import React, { useState } from "react";
import type { SummarySnapshot } from "@/lib/schema";
import { useToast } from "@/components/toast/ToastContext";

export function useBudgetEditor(params: {
  manualBudget?: number;
  summary: SummarySnapshot;
  onUpdateManualBudget: (budget: number | undefined) => void;
}) {
  const { manualBudget, summary, onUpdateManualBudget } = params;
  const { showToast } = useToast();
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");

  const openBudgetEditor = () => {
    setBudgetInput(
      manualBudget ? String(manualBudget) : String(summary.budgetBase || ""),
    );
    setIsEditingBudget(true);
  };

  const saveBudgetEditor = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = Number(budgetInput.replace(/[^\d]/g, ""));
    if (!cleaned || cleaned <= 0) {
      onUpdateManualBudget(undefined);
      setIsEditingBudget(false);
      showToast({
        message: "Batas anggaran direset",
        tone: "info",
      });
      return;
    }
    onUpdateManualBudget(cleaned);
    setIsEditingBudget(false);
    showToast({ message: "Batas anggaran diperbarui", tone: "success" });
  };

  const closeBudgetEditor = () => {
    setIsEditingBudget(false);
  };

  const resetToIncomeBudget = () => {
    onUpdateManualBudget(undefined);
    setIsEditingBudget(false);
    showToast({
      message: "Batas anggaran dikembalikan ke uang masuk",
      tone: "info",
    });
  };

  return {
    isEditingBudget,
    budgetInput,
    setBudgetInput,
    openBudgetEditor,
    saveBudgetEditor,
    closeBudgetEditor,
    resetToIncomeBudget,
  };
}
