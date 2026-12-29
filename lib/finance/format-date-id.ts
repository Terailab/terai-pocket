import { MONTH_NAMES_ID } from "./month-names-id";

export function formatDateId(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;
  return `${day} ${MONTH_NAMES_ID[month - 1]?.slice(0, 3) ?? month}`;
}
