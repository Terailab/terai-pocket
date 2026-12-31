"use client";

import React, { useMemo } from "react";
import { buildReportInsights } from "@/lib/report";
import { CustomChartGrid } from "@/components/charts/CustomChartGrid";
import { ReportCharts } from "./charts/ReportCharts";
import { BudgetEditor } from "./BudgetEditor";
import { BudgetSummaryCard } from "./BudgetSummaryCard";
import { DailySafeSpendCallout } from "./DailySafeSpendCallout";
import { HeroSummaryCard } from "./HeroSummaryCard";
import { HighlightStrip } from "./HighlightStrip";
import { LedgerSection } from "./LedgerSection";
import { moodMeta } from "./mood-meta";
import { ReportEmptyState } from "./ReportEmptyState";
import { ReportHeader } from "./ReportHeader";
import { useBudgetEditor } from "./hooks/use-budget-editor";
import { useReportLedger } from "./hooks/use-report-ledger";
import type { ReportDrawerTableProps } from "./types";
import { downloadTransactionsCsv } from "./utils/download-csv";
import { useToast } from "@/components/toast/ToastContext";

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
  onMoveCustomChart,
  onTogglePinCustomChart,
  onAskChatForChart,
  onOpenChat,
}: ReportDrawerTableProps) {
  const { showToast } = useToast();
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
    showToast({ message: "Laporan CSV diunduh", tone: "success" });
  };

  const isEmpty = transactions.length === 0;

  return (
    <section className="h-full overflow-y-auto bg-background transition-colors duration-200">
      <div className="mx-auto max-w-5xl space-y-4 px-3.5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:space-y-5 sm:px-6 sm:py-6">
        <div className="space-y-3 sm:space-y-4">
          <ReportHeader
            summary={summary}
            mood={mood}
            canExport={transactions.length > 0}
            onExportCsv={handleExportCsv}
          />

          <HeroSummaryCard
            summary={summary}
            insights={insights}
            selectedMonth={selectedMonth}
            monthOptions={monthOptions}
            onSelectMonth={onSelectMonth}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <BudgetSummaryCard
            summary={summary}
            onOpenBudgetEditor={budget.openBudgetEditor}
          />
          <DailySafeSpendCallout summary={summary} />
        </div>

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

        <div
          key={isEmpty ? "empty" : "ledger"}
          className="animate-pane-enter space-y-4"
        >
          {isEmpty ? (
            <ReportEmptyState
              monthLabel={summary.monthLabel}
              onOpenChat={onOpenChat}
            />
          ) : (
            <>
              <ReportCharts
                summary={summary}
                insights={insights}
                activeCategory={ledger.categoryFilter}
                onSelectCategory={ledger.handleSelectCategoryFromChart}
                activeDate={ledger.dateFilter}
                onSelectDate={ledger.handleSelectDateFromChart}
                activeMethod={ledger.paymentMethodFilter}
                onSelectMethod={ledger.handleSelectPaymentFromChart}
              />

              <CustomChartGrid
                charts={customCharts}
                transactions={transactions}
                selectedMonth={selectedMonth}
                todayIso={todayIso}
                activeFilters={{
                  category: ledger.categoryFilter,
                  date: ledger.dateFilter,
                  paymentMethod: ledger.paymentMethodFilter,
                  search: ledger.searchQuery,
                }}
                onChangeType={onChangeCustomChartType}
                onRemoveChart={onRemoveCustomChart}
                onMoveChart={onMoveCustomChart}
                onTogglePinChart={onTogglePinCustomChart}
                onAskChatForChart={onAskChatForChart}
                onSelectFilter={ledger.handleSelectChartFilter}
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
                dateFilter={ledger.dateFilter}
                onClearDate={() => ledger.setDateFilter("all")}
                paymentMethodFilter={ledger.paymentMethodFilter}
                onClearPaymentMethod={() =>
                  ledger.setPaymentMethodFilter("all")
                }
                searchQuery={ledger.searchQuery}
                onSearchChange={ledger.setSearchQuery}
                statusFilter={ledger.statusFilter}
                onStatusChange={ledger.setStatusFilter}
                onResetFilters={ledger.resetFilters}
                editingId={ledger.editingId}
                editDraft={ledger.editDraft}
                setEditDraft={ledger.setEditDraft}
                onCancelEdit={ledger.cancelEdit}
                onSaveEdit={ledger.saveEdit}
                onStartEdit={ledger.startEdit}
                onDeleteTransaction={onDeleteTransaction}
                onUpdateTransaction={onUpdateTransaction}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
