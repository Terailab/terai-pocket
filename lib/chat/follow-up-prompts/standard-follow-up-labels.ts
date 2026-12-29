import { FOLLOW_UP_TEMPLATES } from "./follow-up-templates";

export const STANDARD_FOLLOW_UP_LABELS = Object.values(FOLLOW_UP_TEMPLATES).map(
  (item) => item.label,
);
