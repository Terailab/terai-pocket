"use client";

import React from "react";
import { ArrowRight, Undo2 } from "lucide-react";

interface MessageActionsProps {
  messageId: string;
  undone?: boolean;
  undoTransactionIds?: string[];
  undoChartIds?: string[];
  onOpenReport: () => void;
  onUndo: (messageId: string, transactionIds: string[]) => void;
  onUndoCharts: (messageId: string, chartIds: string[]) => void;
}

export function MessageActions({
  messageId,
  undone,
  undoTransactionIds,
  undoChartIds,
  onOpenReport,
  onUndo,
  onUndoCharts,
}: MessageActionsProps) {
  const hasChartUndo = Boolean(undoChartIds && undoChartIds.length > 0);

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-line pt-2 text-caption">
      {undone ? (
        <span className="text-subtle">Dibatalkan</span>
      ) : (
        <>
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex min-h-11 items-center gap-1 font-medium text-brand-600 hover:underline cursor-pointer dark:text-foreground"
          >
            Lihat di Laporan
            <ArrowRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() =>
              hasChartUndo
                ? onUndoCharts(messageId, undoChartIds ?? [])
                : onUndo(messageId, undoTransactionIds ?? [])
            }
            className="inline-flex min-h-11 items-center gap-1 text-muted transition hover:text-danger cursor-pointer"
          >
            <Undo2 className="h-3 w-3" />
            Batalkan
          </button>
        </>
      )}
    </div>
  );
}
