import type {
  ChatTurn,
  CustomChartConfig,
  PendingDraftRef,
  StoredAppState,
  Transaction,
} from "@/lib/schema";
import { buildAssistantMessage } from "./build-assistant-message";
import { createChartsFromDrafts } from "./create-charts-from-drafts";
import { createTransactionsFromDrafts } from "./create-transactions-from-drafts";
import { makeId } from "./make-id";
import { removeChartsByQuery } from "./remove-charts-by-query";

export function applyChatTurn(params: {
  prev: StoredAppState;
  parsedTurn: ChatTurn;
  latestPendingDraft: PendingDraftRef | null;
  text: string;
  nowIso: string;
}): StoredAppState {
  const { prev, parsedTurn, latestPendingDraft, text, nowIso } = params;
  const createdIds: string[] = [];
  const createdChartIds: string[] = [];
  const draftIds: string[] = [];
  let nextTransactions: Transaction[] = [...prev.transactions];
  let nextCustomCharts: CustomChartConfig[] = [...(prev.customCharts ?? [])];
  let nextMessages = prev.messages;

  if (
    parsedTurn.resolvesPendingDraft &&
    latestPendingDraft &&
    parsedTurn.transactions.length > 0
  ) {
    const resolvedId = latestPendingDraft.id;
    const updated = parsedTurn.transactions[0];
    createdIds.push(resolvedId);
    nextTransactions = nextTransactions.map((tx) =>
      tx.id === resolvedId
        ? {
            ...tx,
            ...updated,
            status: updated.needsConfirmation ? "draft" : "confirmed",
          }
        : tx,
    );
    nextMessages = nextMessages.map((msg) => {
      if (!msg.draftTransactionIds?.includes(resolvedId)) return msg;
      const remainingDrafts = msg.draftTransactionIds.filter(
        (id) => id !== resolvedId,
      );
      const remainingUndo = msg.undoTransactionIds?.filter(
        (id) => id !== resolvedId,
      );
      return {
        ...msg,
        draftTransactionIds:
          remainingDrafts.length > 0 ? remainingDrafts : undefined,
        undoTransactionIds:
          remainingUndo && remainingUndo.length > 0
            ? remainingUndo
            : undefined,
      };
    });
  } else if (parsedTurn.transactions.length > 0) {
    const newRows = createTransactionsFromDrafts({
      drafts: parsedTurn.transactions,
      text,
      nowIso,
      makeId,
      createdIds,
      draftIds,
    });
    nextTransactions = [...newRows, ...nextTransactions];
  }

  if (parsedTurn.chartsToAdd && parsedTurn.chartsToAdd.length > 0) {
    const newCharts = createChartsFromDrafts({
      drafts: parsedTurn.chartsToAdd,
      nowIso,
      makeId,
      createdChartIds,
    });
    nextCustomCharts = [...newCharts, ...nextCustomCharts];
  }

  if (parsedTurn.intent === "remove_chart" && parsedTurn.removeChartQuery) {
    nextCustomCharts = removeChartsByQuery(
      nextCustomCharts,
      parsedTurn.removeChartQuery,
    );
  }

  const assistantMsg = buildAssistantMessage({
    parsedTurn,
    nowIso,
    createdIds,
    createdChartIds,
    draftIds,
  });

  return {
    ...prev,
    transactions: nextTransactions,
    customCharts: nextCustomCharts,
    messages: [...nextMessages, assistantMsg],
  };
}
