import type { Transaction } from "@/lib/schema";
import { formatGroupDateLabel } from "../format-group-date-label";
import { getYesterdayIso } from "../get-yesterday-iso";
import type { TransactionGroup } from "../types";

export function groupTransactions(
  filteredTransactions: Transaction[],
  todayIso: string,
): TransactionGroup[] {
  const yesterdayIso = getYesterdayIso(todayIso);
  const groups = new Map<string, TransactionGroup>();

  for (const tx of filteredTransactions) {
    let group = groups.get(tx.occurredAt);
    if (!group) {
      group = {
        dateIso: tx.occurredAt,
        label: formatGroupDateLabel(tx.occurredAt, todayIso, yesterdayIso),
        expenseTotal: 0,
        items: [],
      };
      groups.set(tx.occurredAt, group);
    }
    group.items.push(tx);
    if (tx.type === "expense" && tx.status === "confirmed") {
      group.expenseTotal += tx.amount;
    }
  }

  return Array.from(groups.values()).sort((a, b) =>
    b.dateIso.localeCompare(a.dateIso),
  );
}
