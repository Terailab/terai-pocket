import { TEMPLATE_BY_LABEL } from "./template-by-label";

export function expandFollowUpPrompt(label: string): string {
  const key = label.trim().toLowerCase();
  return TEMPLATE_BY_LABEL.get(key) ?? label;
}
