import { z } from "zod";

export const OmnisHealthMetricSchema = z.object({
  name: z.string(),
  value: z.number(),
  status: z.enum(["ok", "warning", "critical"]),
  detail: z.string().nullable().optional(),
});

export const OmnisHealthDimensionSchema = z.object({
  name: z.string(),
  weight: z.number(),
  score: z.number(),
  status: z.enum(["healthy", "degraded", "critical"]),
  metrics: z.array(OmnisHealthMetricSchema).default([]),
});

export const OmnisHealthCheckSchema = z.object({
  name: z.string(),
  score: z.number().int().min(0),
  max_score: z.number().int().min(0),
  status: z.enum(["ok", "warn", "fail", "skip"]),
  detail: z.string().optional(),
});

export const OmnisHealthScoreSchema = z.object({
  score: z.number().min(0).max(100),
  status: z.enum(["healthy", "degraded", "critical"]),
  color: z.enum(["green", "yellow", "red"]).optional(),
  dimensions: z.array(OmnisHealthDimensionSchema).default([]),
  alerts: z.array(z.string()).default([]),
  timestamp: z.string(),
  generated_at: z.string().optional(),
  checks: z.array(OmnisHealthCheckSchema).default([]).optional(),
});

export const OmnisHealthEnvelopeSchema = z.object({
  data: OmnisHealthScoreSchema.nullable(),
  source: z.enum(["live", "error"]),
  log_path: z.string().optional(),
});

export type OmnisHealthMetric = z.infer<typeof OmnisHealthMetricSchema>;
export type OmnisHealthDimension = z.infer<typeof OmnisHealthDimensionSchema>;
export type OmnisHealthCheck = z.infer<typeof OmnisHealthCheckSchema>;
export type OmnisHealthScore = z.infer<typeof OmnisHealthScoreSchema>;
export type OmnisHealthEnvelope = z.infer<typeof OmnisHealthEnvelopeSchema>;

// ── W7-06: Oráculo History ────────────────────────────────────────────────────

export const OraculoHistoryPointSchema = z.object({
  date: z.string(),       // ISO date "2026-06-02"
  score: z.number().min(0).max(100),
  status: z.enum(["healthy", "degraded", "critical"]),
});

export const OraculoHistoryEnvelopeSchema = z.object({
  data: z.array(OraculoHistoryPointSchema),
  days: z.number().int().min(1),
  source: z.enum(["live", "error", "partial"]),
});

export type OraculoHistoryPoint = z.infer<typeof OraculoHistoryPointSchema>;
export type OraculoHistoryEnvelope = z.infer<typeof OraculoHistoryEnvelopeSchema>;
