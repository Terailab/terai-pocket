import { z } from "zod";
import { CUSTOM_CHART_METRICS, CUSTOM_CHART_TYPES } from "./constants";
import { TransactionCategorySchema } from "./transaction-schema";

export const CustomChartTypeSchema = z.enum(CUSTOM_CHART_TYPES);
export const CustomChartMetricSchema = z.enum(CUSTOM_CHART_METRICS);

export type CustomChartType = z.infer<typeof CustomChartTypeSchema>;
export type CustomChartMetric = z.infer<typeof CustomChartMetricSchema>;

export const CustomChartSeriesSchema = z.object({
  key: z.enum(["value", "secondaryValue"]),
  label: z.string().trim().min(1).max(40),
});

export type CustomChartSeries = z.infer<typeof CustomChartSeriesSchema>;

export const CustomChartMetaSchema = z.object({
  metric: CustomChartMetricSchema,
  categoryFilter: TransactionCategorySchema.optional(),
  limit: z.number().int().min(3).max(12).optional(),
});

export type CustomChartMeta = z.infer<typeof CustomChartMetaSchema>;

export interface CustomChartDraft {
  title: string;
  subtitle?: string;
  type: CustomChartType;
  series: CustomChartSeries[];
  meta: CustomChartMeta;
}

export interface CustomChartConfig extends CustomChartDraft {
  id: string;
  createdAt: string;
  pinned?: boolean;
}

const DEFAULT_CHART_SERIES: Record<CustomChartMetric, CustomChartSeries[]> = {
  expense_by_category: [{ key: "value", label: "Pengeluaran" }],
  expense_by_payment: [{ key: "value", label: "Pengeluaran" }],
  expense_daily: [{ key: "value", label: "Pengeluaran" }],
  expense_weekly: [{ key: "value", label: "Pengeluaran" }],
  income_vs_expense_daily: [
    { key: "value", label: "Keluar" },
    { key: "secondaryValue", label: "Masuk" },
  ],
  top_expenses: [{ key: "value", label: "Nominal" }],
};

export function getDefaultChartSeries(
  metric: CustomChartMetric,
): CustomChartSeries[] {
  return DEFAULT_CHART_SERIES[metric].map((series) => ({ ...series }));
}

const RawChartSeriesSchema = z.array(CustomChartSeriesSchema).max(2);

const RawChartMetaSchema = z.object({
  metric: CustomChartMetricSchema.optional(),
  categoryFilter: TransactionCategorySchema.optional(),
  limit: z.number().int().min(3).max(12).optional(),
});

const RawCustomChartDraftSchema = z.object({
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(120).optional(),
  type: CustomChartTypeSchema.optional(),
  chartType: CustomChartTypeSchema.optional(),
  metric: CustomChartMetricSchema.optional(),
  series: RawChartSeriesSchema.optional(),
  meta: RawChartMetaSchema.optional(),
  categoryFilter: TransactionCategorySchema.optional(),
  limit: z.number().int().min(3).max(12).optional(),
});

type RawCustomChartDraft = z.infer<typeof RawCustomChartDraftSchema>;

function resolveType(raw: RawCustomChartDraft): CustomChartType {
  return (raw.type ?? raw.chartType) as CustomChartType;
}

function resolveMetric(raw: RawCustomChartDraft): CustomChartMetric {
  return (raw.meta?.metric ?? raw.metric) as CustomChartMetric;
}

function normalizeChartSpec(raw: RawCustomChartDraft): CustomChartDraft {
  const type = resolveType(raw);
  const metric = resolveMetric(raw);
  const defaults = getDefaultChartSeries(metric);

  let series: CustomChartSeries[];
  if (!raw.series || raw.series.length === 0) {
    series = defaults;
  } else if (metric === "income_vs_expense_daily") {
    const explicitValue = raw.series.find((item) => item.key === "value");
    const explicitSecondary = raw.series.find(
      (item) => item.key === "secondaryValue",
    );
    series = [
      {
        key: "value",
        label: explicitValue?.label ?? defaults[0].label,
      },
      {
        key: "secondaryValue",
        label: explicitSecondary?.label ?? defaults[1].label,
      },
    ];
  } else {
    series = [
      {
        key: "value",
        label: raw.series[0]?.label ?? defaults[0].label,
      },
    ];
  }

  const categoryFilter = raw.meta?.categoryFilter ?? raw.categoryFilter;
  const limit = raw.meta?.limit ?? raw.limit;
  const subtitle = raw.subtitle?.trim();

  return {
    title: raw.title,
    ...(subtitle ? { subtitle } : {}),
    type,
    series,
    meta: {
      metric,
      ...(categoryFilter ? { categoryFilter } : {}),
      ...(limit ? { limit } : {}),
    },
  };
}

function validateRawChart(raw: RawCustomChartDraft, ctx: z.RefinementCtx) {
  if (!raw.type && !raw.chartType) {
    ctx.addIssue({
      code: "custom",
      path: ["type"],
      message: "Tipe chart wajib diisi",
    });
  }
  const metric = resolveMetric(raw);
  if (!metric) {
    ctx.addIssue({
      code: "custom",
      path: ["meta", "metric"],
      message: "Metrik chart wajib diisi",
    });
  }
  if (
    metric &&
    metric !== "income_vs_expense_daily" &&
    raw.series?.some((series) => series.key === "secondaryValue")
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["series"],
      message: "Metric non dual hanya boleh berisi key value",
    });
  }
}

export const CustomChartSpecSchema = z.object({
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(120).optional(),
  type: CustomChartTypeSchema,
  series: z.array(CustomChartSeriesSchema).min(1).max(2),
  meta: CustomChartMetaSchema,
});

export const CustomChartDraftSchema = RawCustomChartDraftSchema.superRefine(
  validateRawChart,
).transform(normalizeChartSpec);

export const CustomChartConfigSchema = RawCustomChartDraftSchema.extend({
  id: z.string().min(1),
  createdAt: z.string(),
  pinned: z.boolean().optional(),
})
  .superRefine(validateRawChart)
  .transform((raw): CustomChartConfig => {
    const draft = normalizeChartSpec(raw);
    return {
      ...draft,
      id: raw.id,
      createdAt: raw.createdAt,
      ...(raw.pinned !== undefined ? { pinned: raw.pinned } : {}),
    };
  });
