import type { ChatAttachment, ChatMessage } from "@/lib/schema";
import { makeId } from "./make-id";

export function buildUserMessage(
  text: string,
  attachmentMeta?: ChatAttachment[],
): ChatMessage {
  return {
    id: makeId("msg"),
    role: "user",
    content: text,
    timestamp: new Date().toISOString(),
    attachments: attachmentMeta,
  };
}
