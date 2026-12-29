import type { Transaction, TransactionDraft } from "@/lib/schema";

export function createTransactionsFromDrafts(params: {
  drafts: TransactionDraft[];
  text: string;
  nowIso: string;
  makeId: (prefix: string) => string;
  createdIds: string[];
  draftIds: string[];
}): Transaction[] {
  const { drafts, text, nowIso, makeId, createdIds, draftIds } = params;
  return drafts.map((d) => {
    const id = makeId("tx");
    createdIds.push(id);
    const status = d.needsConfirmation || d.amount <= 0 ? "draft" : "confirmed";
    if (status === "draft") draftIds.push(id);
    return {
      ...d,
      id,
      status,
      sourceMessage: text,
      createdAt: nowIso,
    };
  });
}
