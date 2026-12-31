export type ChartIdeaType = "bar" | "line" | "donut";

export interface ChartIdea {
  id: string;
  label: string;
  prompt: string;
  chartType: ChartIdeaType;
}

export const CHART_IDEAS: ChartIdea[] = [
  {
    id: "top-expenses",
    label: "Top 5 pengeluaran",
    prompt: "tambah chart top 5 pengeluaran terbesar",
    chartType: "bar",
  },
  {
    id: "weekly-trend",
    label: "Tren mingguan",
    prompt: "tambah chart garis tren mingguan",
    chartType: "line",
  },
  {
    id: "payment-share",
    label: "Proporsi cara bayar",
    prompt: "tambah chart donat cara bayar",
    chartType: "donut",
  },
];
