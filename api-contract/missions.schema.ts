import { z } from "zod";

export const MissionSummarySchema = z.object({
  mission_id: z.string(),
  title: z.string(),
  sector: z.string(),
  status: z.enum(["draft", "running", "paused", "completed", "failed", "cancelled"]),
  current_step: z.string().nullable().optional(),
  retry_count: z.number().int().min(0).default(0),
  max_retries: z.number().int().min(1).default(3),
  last_retry_node: z.string().nullable().optional(),
  checkpoint_id: z.string().nullable().optional(),
  checkpoint_label: z.string().nullable().optional(),
  checkpoint_at: z.string().nullable().optional(),
  checkpoint_completed_steps: z.array(z.string()).default([]),
  checkpoint_pause_reason: z.string().nullable().optional(),
  cumulative_cost_usd: z.number().min(0).default(0),
  last_event_type: z.string().nullable().optional(),
  last_event_label: z.string().optional(),
  last_event_at: z.string().nullable().optional(),
  error_count: z.number().int().min(0).default(0),
  last_error: z.string().nullable().optional(),
  event_count: z.number().int().min(0).default(0),
  // W7 — guardrail state
  budget_exceeded: z.boolean().default(false),
  approval_pending: z.boolean().default(false),
  approval_reason: z.string().nullable().optional(),
});

export const MissionsEnvelopeSchema = z.object({
  data: z.array(MissionSummarySchema),
  total: z.number().int().min(0),
  source: z.enum(["live", "empty"]),
  missions_dir: z.string().optional(),
});

export type MissionSummary = z.infer<typeof MissionSummarySchema>;
export type MissionsEnvelope = z.infer<typeof MissionsEnvelopeSchema>;

// ── W7 Read-Only: Event log ─────────────────────────────────────────────────

export const MissionEventSchema = z.object({
  sequence: z.number().int().min(0).optional(),
  event_type: z.string(),
  timestamp: z.string().optional(),
  cumulative_cost_usd: z.number().min(0).optional(),
  payload: z.record(z.unknown()).optional(),
});

export const MissionEventLogSchema = z.object({
  mission_id: z.string(),
  total: z.number().int().min(0),
  data: z.array(MissionEventSchema),
});

export type MissionEvent = z.infer<typeof MissionEventSchema>;
export type MissionEventLog = z.infer<typeof MissionEventLogSchema>;

// ── W7-05: Mission Detail ────────────────────────────────────────────────────

export const MissionStepSchema = z.object({
  step_id: z.string(),
  label: z.string(),
  module: z.string().optional(),
  command: z.string().optional(),
  status: z.enum(["pending", "running", "done", "failed", "skipped"]),
  output: z.string().optional(),
  duration_ms: z.number().min(0).optional(),
  started_at: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  notes: z.string().optional(),
});

export const MissionDetailSchema = z.object({
  mission_id: z.string(),
  title: z.string(),
  sector: z.string(),
  status: z.enum(["draft", "running", "paused", "completed", "failed", "cancelled"]),
  objective: z.string().optional(),
  intent: z.string().optional(),
  dry_run: z.boolean().default(true),
  steps: z.array(MissionStepSchema).default([]),
  event_log: z.array(MissionEventSchema).default([]),
  todo_md: z.string().nullable().optional(),
  cumulative_cost_usd: z.number().min(0).default(0),
  created_at: z.string().optional(),
  completed_at: z.string().nullable().optional(),
  warnings: z.array(z.string()).default([]),
  blockers: z.array(z.string()).default([]),
});

export const MissionDetailEnvelopeSchema = z.object({
  data: MissionDetailSchema.nullable(),
  source: z.enum(["live", "error", "not_found"]),
});

export type MissionStep = z.infer<typeof MissionStepSchema>;
export type MissionDetail = z.infer<typeof MissionDetailSchema>;
export type MissionDetailEnvelope = z.infer<typeof MissionDetailEnvelopeSchema>;

// ── W18-01: Mission Launch ───────────────────────────────────────────────────

export const MissionLaunchInputSchema = z.object({
  request_text: z.string().min(1, "Texto da missão é obrigatório"),
  objective: z.string().optional(),
  dry_run: z.boolean().default(true),
});

export const MissionLaunchResponseSchema = z.object({
  mission_id: z.string(),
  title: z.string(),
  status: z.enum(["draft", "running", "paused", "completed", "failed", "cancelled"]),
  estimated_cost_usd: z.number().min(0).default(0),
  roi_score: z.number().min(0).max(1).optional(),
  dry_run: z.boolean().default(true),
  launched_at: z.string().optional(),
});

export type MissionLaunchInput = z.infer<typeof MissionLaunchInputSchema>;
export type MissionLaunchResponse = z.infer<typeof MissionLaunchResponseSchema>;

// ── W18-02: Mission Progress (SSE / polling) ───────────────────────────────────

export const MissionProgressStepSchema = z.object({
  step_id: z.string(),
  label: z.string(),
  status: z.enum(["pending", "running", "done", "failed", "skipped"]),
  progress_pct: z.number().min(0).max(100).default(0),
  started_at: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
});

export const MissionProgressSchema = z.object({
  mission_id: z.string(),
  status: z.enum(["draft", "running", "paused", "completed", "failed", "cancelled"]),
  current_step_id: z.string().nullable().optional(),
  steps: z.array(MissionProgressStepSchema).default([]),
  cumulative_cost_usd: z.number().min(0).default(0),
  score_reflection: z.number().min(0).max(1).optional(),
  started_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type MissionProgressStep = z.infer<typeof MissionProgressStepSchema>;
export type MissionProgress = z.infer<typeof MissionProgressSchema>;
