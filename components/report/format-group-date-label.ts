import { formatDateId } from "@/lib/finance";

export function formatGroupDateLabel(
  dateIso: string,
  todayIso: string,
  yesterdayIso: string,
): string {
  if (dateIso === todayIso) return "Hari ini";
  if (dateIso === yesterdayIso) return "Kemarin";
  return formatDateId(dateIso);
}
