"use client";

import React, { useMemo } from "react";
import { buildReportInsights } from "@/lib/report";
import { CustomChartGrid } from "@/components/charts/CustomChartGrid";
import { ReportCharts } from "./charts/ReportCharts";
import { BudgetEditor } from "./BudgetEditor";
import { HeroSummaryCard } from "./HeroSummaryCard";
import { HighlightStrip } from "./HighlightStrip";
import { LedgerSection } from "./LedgerSection";
import { moodMeta } from "./mood-meta";
import { ReportHeader } from "./ReportHeader";
import { useBudgetEditor } from "./hooks/use-budget-editor";
import { useReportLedger } from "./hooks/use-report-ledger";
import type { ReportDrawerTableProps } from "./types";
import { downloadTransactionsCsv } from "./utils/download-csv";

export function ReportDrawerTable({
  transactions,
  customCharts,
  summary,
  todayIso,
  monthOptions,
  selectedMonth,
  manualBudget,
  onSelectMonth,
  onUpdateManualBudget,
  onUpdateTransaction,
  onDeleteTransaction,
  onChangeCustomChartType,
  onRemoveCustomChart,
  onAskChatForChart,
}: ReportDrawerTableProps) {
  const ledger = useReportLedger({
    transactions,
    todayIso,
    onUpdateTransaction,
  });
  const budget = useBudgetEditor({
    manualBudget,
    summary,
    onUpdateManualBudget,
  });

  const mood = moodMeta(summary.paceStatus);
  const insights = useMemo(
    () => buildReportInsights(transactions, summary, todayIso),
    [transactions, summary, todayIso],
  );

  const handleExportCsv = () => {
    downloadTransactionsCsv(transactions, selectedMonth);
  };

  return (
    <section className="h-full overflow-y-auto bg-[#f7f6f2] transition-colors duration-200 dark:bg-[#0f0f13]">
      <div className="mx-auto max-w-5xl space-y-4 px-3.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:space-y-5 sm:px-6 sm:py-6">
        <ReportHeader
          summary={summary}
          mood={mood}
          selectedMonth={selectedMonth}
          monthOptions={monthOptions}
          canExport={transactions.length > 0}
          onSelectMonth={onSelectMonth}
          onExportCsv={handleExportCsv}
        />

        <HeroSummaryCard
          summary={summary}
          mood={mood}
          insights={insights}
          onOpenBudgetEditor={budget.openBudgetEditor}
        />

        {budget.isEditingBudget && (
          <BudgetEditor
            summary={summary}
            budgetInput={budget.budgetInput}
            setBudgetInput={budget.setBudgetInput}
            showReset={manualBudget !== undefined}
            onSubmit={budget.saveBudgetEditor}
            onResetToIncome={budget.resetToIncomeBudget}
            onClose={budget.closeBudgetEditor}
          />
        )}

        <ReportCharts
          summary={summary}
          insights={insights}
          activeCategory={ledger.categoryFilter}
          onSelectCategory={ledger.handleSelectCategoryFromChart}
        />

        <CustomChartGrid
          charts={customCharts}
          transactions={transactions}
          selectedMonth={selectedMonth}
          todayIso={todayIso}
          onChangeType={onChangeCustomChartType}
          onRemoveChart={onRemoveCustomChart}
          onAskChatForChart={onAskChatForChart}
        />

        <HighlightStrip summary={summary} insights={insights} />

        <LedgerSection
          tableSectionRef={ledger.tableSectionRef}
          summary={summary}
          transactionsLength={transactions.length}
          filteredTransactions={ledger.filteredTransactions}
          groupedTransactions={ledger.groupedTransactions}
          categoryFilter={ledger.categoryFilter}
          onClearCategory={() => ledger.setCategoryFilter("all")}
          searchQuery={ledger.searchQuery}
          onSearchChange={ledger.setSearchQuery}
          statusFilter={ledger.statusFilter}
          onStatusChange={ledger.setStatusFilter}
          editingId={ledger.editingId}
          editDraft={ledger.editDraft}
          setEditDraft={ledger.setEditDraft}
          onCancelEdit={ledger.cancelEdit}
          onSaveEdit={ledger.saveEdit}
          onStartEdit={ledger.startEdit}
          onDeleteTransaction={onDeleteTransaction}
          onUpdateTransaction={onUpdateTransaction}
        />
      </div>
    </section>
  );
}
