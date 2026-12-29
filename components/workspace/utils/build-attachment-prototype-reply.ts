import type { ChatMessage } from "@/lib/schema";
import { FOLLOW_UP_TEMPLATES } from "@/lib/chat/follow-up-prompts";
import type { PendingAttachment } from "@/components/chat/types";
import { makeId } from "./make-id";

export function buildAttachmentPrototypeReply(
  attachments: PendingAttachment[],
): ChatMessage {
  const cameraCount = attachments.filter((a) => a.source === "camera").length;
  const fileCount = attachments.length - cameraCount;
  const parts: string[] = [];
  if (cameraCount > 0) parts.push(`${cameraCount} foto struk`);
  if (fileCount > 0) parts.push(`${fileCount} file`);
  const summaryLabel = parts.join(" dan ");

  return {
    id: makeId("msg"),
    role: "assistant",
    content: `Lampiran **${summaryLabel}** sudah diterima.\n\nPembacaan otomatis struk & file belum tersedia, jadi transaksi belum masuk ke Laporan. Kamu tetap bisa mencatat lewat chat.`,
    timestamp: new Date().toISOString(),
    intent: "chitchat",
    providerUsed: "rule-based",
    suggestedFollowUps: [
      FOLLOW_UP_TEMPLATES.logExpense.label,
      FOLLOW_UP_TEMPLATES.logIncome.label,
      FOLLOW_UP_TEMPLATES.monthlySummary.label,
    ],
  };
}
