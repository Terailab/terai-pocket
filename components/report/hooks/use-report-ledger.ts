"use client";

import { useMemo, useRef, useState } from "react";
import { isIncompleteExpense } from "@/lib/report";
import type { CustomChartFilter } from "@/lib/charts";
import type { Transaction } from "@/lib/schema";
import type { EditDraftState, StatusFilter } from "../types";
import { filterTransactions } from "../utils/filter-transactions";
import { groupTransactions } from "../utils/group-transactions";
import { useToast } from "@/components/toast/ToastContext";

export function useReportLedger(params: {
  transactions: Transaction[];
  todayIso: string;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
}) {
  const { transactions, todayIso, onUpdateTransaction } = params;
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<EditDraftState | null>(null);
  const tableSectionRef = useRef<HTMLDivElement | null>(null);

  const filteredTransactions = useMemo(
    () =>
      filterTransactions(
        transactions,
        searchQuery,
        categoryFilter,
        statusFilter,
        dateFilter,
        paymentMethodFilter,
      ),
    [
      transactions,
      searchQuery,
      categoryFilter,
      statusFilter,
      dateFilter,
      paymentMethodFilter,
    ],
  );

  const groupedTransactions = useMemo(
    () => groupTransactions(filteredTransactions, todayIso),
    [filteredTransactions, todayIso],
  );

  const handleSelectCategoryFromChart = (category: string) => {
    setCategoryFilter(category);
    if (category !== "all") {
      tableSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  const handleSelectDateFromChart = (isoDate: string) => {
    const nextDate = dateFilter === isoDate ? "all" : isoDate;
    setDateFilter(nextDate);
    if (nextDate !== "all") {
      tableSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  const startEdit = (tx: Transaction) => {
    setEditingId(tx.id);
    setEditDraft({
      occurredAt: tx.occurredAt,
      type: tx.type,
      category: tx.category,
      paymentMethod: tx.paymentMethod,
      note: tx.note,
      amount: String(tx.amount),
      status: tx.status,
    });
  };

  const handleSelectPaymentFromChart = (method: string) => {
    const nextMethod = paymentMethodFilter === method ? "all" : method;
    setPaymentMethodFilter(nextMethod);
    if (nextMethod === "all") {
      setEditingId(null);
      setEditDraft(null);
      return;
    }

    tableSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });

    if (nextMethod === "Tidak diketahui") {
      setSearchQuery("");
      setCategoryFilter("all");
      setStatusFilter("all");
      setDateFilter("all");
      const firstIncomplete = transactions.find(isIncompleteExpense);
      if (firstIncomplete) {
        startEdit(firstIncomplete);
        return;
      }
    }

    setEditingId(null);
    setEditDraft(null);
  };

  const handleSelectChartFilter = (filter: CustomChartFilter) => {
    switch (filter.kind) {
      case "category": {
        const next =
          categoryFilter === filter.value ? "all" : filter.value;
        setCategoryFilter(next);
        if (next !== "all") {
          tableSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
        return;
      }
      case "payment":
        handleSelectPaymentFromChart(filter.value);
        return;
      case "date":
        handleSelectDateFromChart(filter.value);
        return;
      case "dateRange": {
        const next = dateFilter === filter.value ? "all" : filter.value;
        setDateFilter(next);
        if (next !== "all") {
          tableSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
        return;
      }
      case "search": {
        const next =
          searchQuery.trim() === filter.value.trim() ? "" : filter.value;
        setSearchQuery(next);
        if (next) {
          tableSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
        return;
      }
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(null);
    showToast({ message: "Perubahan dibatalkan", tone: "info" });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setDateFilter("all");
    setPaymentMethodFilter("all");
    setEditingId(null);
    setEditDraft(null);
    showToast({ message: "Saringan direset", tone: "info" });
  };

  const saveEdit = () => {
    if (!editingId || !editDraft) return;
    const numericAmount = Number(editDraft.amount.replace(/[^\d]/g, ""));
    if (!Number.isFinite(numericAmount) || numericAmount < 0) return;

    onUpdateTransaction(editingId, {
      occurredAt: editDraft.occurredAt,
      type: editDraft.type,
      category: editDraft.category,
      paymentMethod: editDraft.paymentMethod,
      note: editDraft.note.trim() || "Catatan",
      amount: numericAmount,
      status: numericAmount > 0 ? editDraft.status : "draft",
      needsConfirmation: numericAmount <= 0 || editDraft.status === "draft",
    });
    setEditingId(null);
    setEditDraft(null);
    showToast({ message: "Catatan diperbarui", tone: "success" });
  };

  return {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    dateFilter,
    setDateFilter,
    paymentMethodFilter,
    setPaymentMethodFilter,
    editingId,
    editDraft,
    setEditDraft,
    tableSectionRef,
    filteredTransactions,
    groupedTransactions,
    handleSelectCategoryFromChart,
    handleSelectDateFromChart,
    handleSelectPaymentFromChart,
    handleSelectChartFilter,
    startEdit,
    cancelEdit,
    saveEdit,
    resetFilters,
  };
}
