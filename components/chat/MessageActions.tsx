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
    <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-2 text-[12px] dark:border-zinc-800">
      {undone ? (
        <span className="text-zinc-400 dark:text-zinc-500">Dibatalkan</span>
      ) : (
        <>
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline cursor-pointer dark:text-[#9f91ff]"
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
            className="inline-flex items-center gap-1 text-zinc-500 transition hover:text-rose-600 cursor-pointer dark:text-zinc-400 dark:hover:text-rose-400"
          >
            <Undo2 className="h-3 w-3" />
            Batalkan
          </button>
        </>
      )}
    </div>
  );
}
