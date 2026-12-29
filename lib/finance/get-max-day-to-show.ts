import { getDaysInMonth } from "./get-days-in-month";
import { getMonthKey } from "./get-month-key";
import { toIsoDate } from "./to-iso-date";

export function getMaxDayToShow(
  monthKey: string,
  referenceDateIso?: string,
): number {
  const totalDays = getDaysInMonth(monthKey);
  const refIso = referenceDateIso ?? toIsoDate(new Date());
  if (monthKey === getMonthKey(refIso)) {
    return Math.max(
      1,
      Math.min(Number(refIso.slice(8, 10)) || totalDays, totalDays),
    );
  }
  return totalDays;
}
