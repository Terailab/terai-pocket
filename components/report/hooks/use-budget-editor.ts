"use client";

import React, { useState } from "react";
import type { SummarySnapshot } from "@/lib/schema";

export function useBudgetEditor(params: {
  manualBudget?: number;
  summary: SummarySnapshot;
  onUpdateManualBudget: (budget: number | undefined) => void;
}) {
  const { manualBudget, summary, onUpdateManualBudget } = params;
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
    } else {
      onUpdateManualBudget(cleaned);
    }
    setIsEditingBudget(false);
  };

  const closeBudgetEditor = () => {
    setIsEditingBudget(false);
  };

  const resetToIncomeBudget = () => {
    onUpdateManualBudget(undefined);
    setIsEditingBudget(false);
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
