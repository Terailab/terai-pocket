import type { TransactionDraft } from "@/lib/schema";
import { cleanNote } from "./clean-note";
import { detectCategory } from "./detect-category";
import { detectPaymentMethod } from "./detect-payment-method";
import { detectType } from "./detect-type";
import { extractAmount } from "./extract-amount";
import { inferOccurredAt } from "./infer-occurred-at";
import { looksLikeTransaction } from "./looks-like-transaction";

export function buildTransactionDrafts(
  chunks: string[],
  todayIso: string,
): TransactionDraft[] {
  const drafts: TransactionDraft[] = [];

  for (const chunk of chunks) {
    const amountInfo = extractAmount(chunk);
    const { type, ambiguous: typeAmbiguous } = detectType(chunk);
    const paymentMethod = detectPaymentMethod(chunk);
    const occurredAt = inferOccurredAt(chunk, todayIso);
    const category = detectCategory(chunk, type);
    const note = cleanNote(chunk, amountInfo?.matched);

    if (!amountInfo) {
      if (looksLikeTransaction(chunk, paymentMethod)) {
        drafts.push({
          type,
          amount: 0,
          category,
          paymentMethod,
          note,
          occurredAt,
          confidence: 0.45,
          needsConfirmation: true,
        });
      }
      continue;
    }

    const needsConfirmation = typeAmbiguous;
    const confidence = needsConfirmation
      ? 0.58
      : category === "Lainnya" && paymentMethod === "Tidak diketahui"
        ? 0.78
        : 0.92;

    drafts.push({
      type,
      amount: amountInfo.amount,
      category,
      paymentMethod,
      note,
      occurredAt,
      confidence,
      needsConfirmation,
    });
  }

  return drafts;
}
