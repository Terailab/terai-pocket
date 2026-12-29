import type {
  ChatTurn,
  PendingDraftRef,
  SummarySnapshot,
} from "@/lib/schema";
import { buildClarificationTurn } from "./build-clarification-turn";
import { buildFallbackTurn } from "./build-fallback-turn";
import { buildInvestmentRefusal } from "./build-investment-refusal";
import { buildLogTransactionsTurn } from "./build-log-transactions-turn";
import { buildMetaLoggingTurn } from "./build-meta-logging-turn";
import { buildPendingDirectionClarificationTurn } from "./build-pending-direction-clarification-turn";
import { buildSummaryReply } from "./build-summary-reply";
import { buildTransactionDrafts } from "./build-transaction-drafts";
import { detectChartRequest } from "./detect-chart-request";
import { detectChitchat } from "./detect-chitchat";
import { extractAmount } from "./extract-amount";
import { isInvestmentQuestion } from "./is-investment-question";
import { isMetaLoggingIntent } from "./is-meta-logging-intent";
import { ADVICE_KEYWORDS } from "./keywords/advice-keywords";
import { QUERY_KEYWORDS } from "./keywords/query-keywords";
import { splitMultiTransactions } from "./split-multi-transactions";
import { tryResolvePendingDraft } from "./try-resolve-pending-draft";

export function parseWithRules(params: {
  message: string;
  todayIso: string;
  pendingDraft?: PendingDraftRef | null;
  summarySnapshot: SummarySnapshot;
}): ChatTurn {
  const { message, todayIso, pendingDraft, summarySnapshot } = params;
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  if (isInvestmentQuestion(trimmed)) {
    return buildInvestmentRefusal(summarySnapshot);
  }

  const chartTurn = detectChartRequest(trimmed);
  if (chartTurn) {
    return chartTurn;
  }

  if (pendingDraft) {
    const resolved = tryResolvePendingDraft(trimmed, pendingDraft);
    if (resolved) return resolved;

    if (
      pendingDraft.amount <= 0 &&
      /^(masuk|pemasukan|income|keluar|pengeluaran|expense)[!.?\s]*$/i.test(trimmed)
    ) {
      return buildPendingDirectionClarificationTurn(pendingDraft);
    }
  }

  const chitchatTurn = detectChitchat(trimmed);
  if (chitchatTurn) {
    return chitchatTurn;
  }

  const hasAmount = extractAmount(trimmed) !== null;
  const wantsAdvice = ADVICE_KEYWORDS.some((kw) => lower.includes(kw));
  const wantsQuery = QUERY_KEYWORDS.some((kw) => lower.includes(kw));
  const isQuestion =
    trimmed.includes("?") ||
    /^(berapa|dimana|di mana|apa|apakah|kenapa|gimana|bagaimana|cek)\b/i.test(
      trimmed,
    );

  if ((wantsAdvice || wantsQuery) && (!hasAmount || isQuestion)) {
    return buildSummaryReply(summarySnapshot, wantsAdvice);
  }

  if (!hasAmount && isMetaLoggingIntent(trimmed)) {
    return buildMetaLoggingTurn();
  }

  const chunks = splitMultiTransactions(trimmed);
  const drafts = buildTransactionDrafts(chunks, todayIso);

  if (drafts.length > 0 && drafts.some((d) => d.needsConfirmation)) {
    return buildClarificationTurn(drafts);
  }

  if (drafts.length > 0) {
    return buildLogTransactionsTurn(drafts);
  }

  return buildFallbackTurn();
}
