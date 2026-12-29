import { z } from "zod";
import { CUSTOM_CHART_METRICS, CUSTOM_CHART_TYPES } from "./constants";
import { TransactionCategorySchema } from "./transaction-schema";

export const CustomChartTypeSchema = z.enum(CUSTOM_CHART_TYPES);
export const CustomChartMetricSchema = z.enum(CUSTOM_CHART_METRICS);

export type CustomChartType = z.infer<typeof CustomChartTypeSchema>;
export type CustomChartMetric = z.infer<typeof CustomChartMetricSchema>;

export const CustomChartDraftSchema = z.object({
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(120).optional(),
  chartType: CustomChartTypeSchema,
  metric: CustomChartMetricSchema,
  categoryFilter: TransactionCategorySchema.optional(),
  limit: z.number().int().min(3).max(12).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export type CustomChartDraft = z.infer<typeof CustomChartDraftSchema>;

export const CustomChartConfigSchema = CustomChartDraftSchema.extend({
  id: z.string().min(1),
  createdAt: z.string(),
});

export type CustomChartConfig = z.infer<typeof CustomChartConfigSchema>;
