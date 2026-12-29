import { FOLLOW_UP_TEMPLATES } from "./follow-up-templates";

export const TEMPLATE_BY_LABEL = new Map<string, string>(
  Object.values(FOLLOW_UP_TEMPLATES).map((item) => [
    item.label.toLowerCase(),
    item.prompt,
  ]),
);
