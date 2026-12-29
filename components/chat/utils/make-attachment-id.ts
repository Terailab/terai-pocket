export function makeAttachmentId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `att-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
