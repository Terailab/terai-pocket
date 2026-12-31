export type CustomChartFilter =
  | { kind: "category"; value: string }
  | { kind: "payment"; value: string }
  | { kind: "date"; value: string }
  | { kind: "dateRange"; value: string; label?: string }
  | { kind: "search"; value: string };

export interface CustomChartDatum {
  name: string;
  value: number;
  secondaryValue?: number;
  count?: number;
  color: string;
  filter?: CustomChartFilter;
  filterLabel?: string;
}
