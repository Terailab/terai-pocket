import type { CustomChartDatum, CustomChartFilter } from "./chart-types";

export interface CustomChartActiveFilters {
  category: string;
  date: string;
  paymentMethod: string;
  search: string;
}

export function isChartDatumActive(
  datum: CustomChartDatum,
  activeFilters: CustomChartActiveFilters,
): boolean {
  if (!hasActiveChartFilter(activeFilters)) return false;

  const filter = datum.filter;
  if (!filter) return false;

  if (activeFilters.category !== "all") {
    if (filter.kind !== "category") return false;
    if (filter.value !== activeFilters.category) return false;
  }

  if (activeFilters.date !== "all") {
    if (filter.kind !== "date" && filter.kind !== "dateRange") return false;
    if (filter.value !== activeFilters.date) return false;
  }

  if (activeFilters.paymentMethod !== "all") {
    if (filter.kind !== "payment") return false;
    if (filter.value !== activeFilters.paymentMethod) return false;
  }

  if (activeFilters.search.trim() !== "") {
    if (filter.kind !== "search") return false;
    if (filter.value.trim() !== activeFilters.search.trim()) return false;
  }

  return true;
}

export function hasActiveChartFilter(
  activeFilters: CustomChartActiveFilters,
): boolean {
  return (
    activeFilters.category !== "all" ||
    activeFilters.date !== "all" ||
    activeFilters.paymentMethod !== "all" ||
    activeFilters.search.trim() !== ""
  );
}

export type CustomChartFilterKind = CustomChartFilter["kind"];
