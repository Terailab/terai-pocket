import type { ChatAttachment, ChatMessage, Transaction } from "@/lib/schema";

export interface PendingAttachment extends ChatAttachment {
  previewUrl?: string;
}

export interface ChatPanelProps {
  messages: ChatMessage[];
  transactions: Transaction[];
  attachmentPreviews: Record<string, string>;
  isSending: boolean;
  isOffline: boolean;
  prefillPrompt?: string | null;
  onPrefillConsumed?: () => void;
  onSend: (message: string, attachments?: PendingAttachment[]) => void;
  onUndo: (messageId: string, transactionIds: string[]) => void;
  onUndoCharts: (messageId: string, chartIds: string[]) => void;
  onOpenReport: () => void;
}

export interface LightboxState {
  url: string;
  name: string;
  size: number;
  source: "camera" | "file";
}
