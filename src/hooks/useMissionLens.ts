import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { DataSource } from "../../api-contract/source-badge.schema";
import { apiGet } from "../lib/api/client";

type BackendSource = "real" | "fallback" | "cached" | "mock" | "error";
type MentorTone = "critical" | "warning" | "info" | "neutral";
type CollectorStatus = "healthy" | "degraded" | "offline" | "error";

// Shape consumido hoje pelos componentes do KRATOS.
export interface MissionLensData {
  mission_lens?: {
    current_mission?: string;
    phase?: string;
    status?: string;
  };
  today_agenda?: Array<Record<string, unknown>>;
  recent_checkpoints?: Array<Record<string, unknown>>;
  mentor_signals?: Array<{
    tone?: MentorTone;
    message?: string;
    source?: string;
  }>;
  alerts?: Array<Record<string, unknown>>;
  context?: {
    project?: string;
    focus_state?: string;
    drift_risk?: "low" | "medium" | "high";
  };
  next_best_action?: {
    action?: string;
    rationale?: string;
    score?: number;
  };
  today_execution?: Record<string, unknown>;
  collector_status?: Array<{
    collector: string;
    status: CollectorStatus;
    source?: string;
    last_check?: string;
    error?: string | null;
  }>;
}

const LegacyMissionLensSchema: z.ZodType<MissionLensData> = z.object({
  mission_lens: z
    .object({
      current_mission: z.string().optional(),
      phase: z.string().optional(),
      status: z.string().optional(),
    })
    .optional(),
  today_agenda: z.array(z.record(z.unknown())).optional(),
  recent_checkpoints: z.array(z.record(z.unknown())).optional(),
  mentor_signals: z
    .array(
      z.object({
        tone: z.enum(["critical", "warning", "info", "neutral"]).optional(),
        message: z.string().optional(),
        source: z.string().optional(),
      }),
    )
    .optional(),
  alerts: z.array(z.record(z.unknown())).optional(),
  context: z
    .object({
      project: z.string().optional(),
      focus_state: z.string().optional(),
      drift_risk: z.enum(["low", "medium", "high"]).optional(),
    })
    .optional(),
  next_best_action: z
    .object({
      action: z.string().optional(),
      rationale: z.string().optional(),
      score: z.number().optional(),
    })
    .optional(),
  today_execution: z.record(z.unknown()).optional(),
  collector_status: z
    .array(
      z.object({
        collector: z.string(),
        status: z.enum(["healthy", "degraded", "offline", "error"]),
        source: z.string().optional(),
        last_check: z.string().optional(),
        error: z.string().nullable().optional(),
      }),
    )
    .optional(),
});

const CanonicalMissionLensSchema = z.object({
  contract_version: z.string().optional(),
  source: z.enum(["real", "fallback", "cached", "mock", "error"]).optional(),
  collector_status: z.string().optional(),
  generated_at: z.string().optional(),
  stale_after_ms: z.number().optional(),
  data: z
    .object({
      current_mission: z
        .object({
          title: z.string().optional(),
          project: z.string().optional(),
          focus_state: z.string().optional(),
          drift: z
            .object({
              severity: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
      next_action: z
        .object({
          title: z.string().optional(),
          rationale: z.string().optional(),
          priority: z.string().optional(),
        })
        .optional(),
      deadlines: z.array(z.record(z.unknown())).optional(),
      checkpoint: z
        .object({
          available: z.boolean().optional(),
          label: z.string().optional(),
          last_checkpoint_at: z.string().nullable().optional(),
          resume_hint: z.string().optional(),
        })
        .optional(),
      system_pulse: z
        .object({
          status: z.string().optional(),
        })
        .optional(),
      mentor_summary: z
        .object({
          text: z.string().optional(),
          tone: z.string().optional(),
        })
        .optional(),
      risks: z.array(z.record(z.unknown())).optional(),
      today_execution: z.record(z.unknown()).optional(),
    })
    .optional(),
});

const LegacyMissionLensEnvelopeSchema = z.object({
  source: z.enum(["real", "fallback", "cached", "mock", "error"]).optional(),
  data: LegacyMissionLensSchema.nullable(),
  meta: z
    .object({
      collector: z.string().optional(),
      latency_ms: z.number().optional(),
      cached_at: z.string().nullable().optional(),
    })
    .optional(),
});

const LiveSnapshotSchema = z.object({
  _live_meta: z
    .object({
      mode: z.string().optional(),
    })
    .optional(),
  mission_lens: z.unknown().optional(),
});

const LegacyMissionLensLeafSchema = z.object({
  current_mission: z.string().optional(),
  phase: z.string().optional(),
  status: z.string().optional(),
  focus_state: z.string().optional(),
});

function backendToDataSource(source: BackendSource | undefined): DataSource {
  if (source === "real") return "live";
  if (source === "cached" || source === "fallback") return "cache";
  if (source === "mock") return "mock";
  if (source === "error") return "error";
  return "cache";
}

function modeToDataSource(mode: string | undefined): DataSource {
  if (mode === "live") return "live";
  if (mode === "degraded") return "cache";
  return "cache";
}

function priorityToScore(priority: string | undefined): number | undefined {
  if (!priority) return undefined;
  if (priority === "critical") return 0.95;
  if (priority === "high") return 0.8;
  if (priority === "medium") return 0.55;
  if (priority === "low") return 0.25;
  return undefined;
}

function toDriftRisk(severity: string | undefined): "low" | "medium" | "high" {
  if (!severity) return "low";
  if (severity === "critical" || severity === "high") return "high";
  if (severity === "medium") return "medium";
  return "low";
}

function toMentorTone(tone: string | undefined): MentorTone {
  if (tone === "critical" || tone === "warning" || tone === "info") return tone;
  return "neutral";
}

function toCollectorStatus(status: string | undefined): CollectorStatus {
  if (status === "healthy" || status === "degraded" || status === "offline" || status === "error") {
    return status;
  }
  if (status === "ok" || status === "live") return "healthy";
  return "offline";
}

function hasCanonicalMissionLensSignal(
  payload: z.infer<typeof CanonicalMissionLensSchema>,
): boolean {
  if (payload.contract_version) return true;
  if (payload.collector_status) return true;
  if (payload.generated_at) return true;
  if (payload.stale_after_ms != null) return true;

  const data = payload.data;
  if (!data) return false;

  return Boolean(
    data.current_mission ||
    data.next_action ||
    data.deadlines ||
    data.checkpoint ||
    data.system_pulse ||
    data.mentor_summary ||
    data.risks ||
    data.today_execution,
  );
}

function hasLegacyMissionLensSignal(payload: MissionLensData | null | undefined): boolean {
  if (payload === null) return true;
  if (!payload) return false;

  return Boolean(
    payload.mission_lens ||
    payload.today_agenda ||
    payload.recent_checkpoints ||
    payload.mentor_signals ||
    payload.alerts ||
    payload.context ||
    payload.next_best_action ||
    payload.today_execution ||
    payload.collector_status,
  );
}

function hasLegacyLeafSignal(payload: z.infer<typeof LegacyMissionLensLeafSchema>): boolean {
  return Boolean(payload.current_mission || payload.phase || payload.status || payload.focus_state);
}

function normalizeFromCanonical(
  payload: z.infer<typeof CanonicalMissionLensSchema>,
): MissionLensData {
  const data = payload.data;
  const mission = data?.current_mission;
  const next = data?.next_action;
  const checkpoint = data?.checkpoint;
  const mentor = data?.mentor_summary;

  return {
    mission_lens: {
      current_mission: mission?.title,
      phase: mission?.project,
      status: data?.system_pulse?.status ?? payload.collector_status,
    },
    context: {
      project: mission?.project,
      focus_state: mission?.focus_state,
      drift_risk: toDriftRisk(mission?.drift?.severity),
    },
    next_best_action: {
      action: next?.title,
      rationale: next?.rationale,
      score: priorityToScore(next?.priority),
    },
    today_agenda: data?.deadlines,
    recent_checkpoints: checkpoint
      ? [
          {
            available: checkpoint.available ?? false,
            label: checkpoint.label ?? "Checkpoint",
            last_checkpoint_at: checkpoint.last_checkpoint_at ?? null,
            resume_hint: checkpoint.resume_hint ?? "",
          },
        ]
      : [],
    mentor_signals: mentor?.text
      ? [
          {
            tone: toMentorTone(mentor.tone),
            message: mentor.text,
            source: "mission_lens",
          },
        ]
      : [],
    alerts: data?.risks ?? [],
    today_execution: data?.today_execution,
    collector_status: [
      {
        collector: "mission_lens",
        status: toCollectorStatus(data?.system_pulse?.status),
        source: payload.source,
        last_check: payload.generated_at,
        error: null,
      },
    ],
  };
}

export function parseMissionLensPayload(
  raw: unknown,
): { data: MissionLensData | null; sourceType: DataSource } | null {
  const canonical = CanonicalMissionLensSchema.safeParse(raw);
  if (canonical.success && hasCanonicalMissionLensSignal(canonical.data)) {
    return {
      data: normalizeFromCanonical(canonical.data),
      sourceType: backendToDataSource(canonical.data.source as BackendSource | undefined),
    };
  }

  const legacyEnvelope = LegacyMissionLensEnvelopeSchema.safeParse(raw);
  if (legacyEnvelope.success && hasLegacyMissionLensSignal(legacyEnvelope.data.data)) {
    return {
      data: legacyEnvelope.data.data,
      sourceType: backendToDataSource(legacyEnvelope.data.source as BackendSource | undefined),
    };
  }

  const legacy = LegacyMissionLensSchema.safeParse(raw);
  if (legacy.success && hasLegacyMissionLensSignal(legacy.data)) {
    return {
      data: legacy.data,
      sourceType: "cache",
    };
  }

  const legacyLeaf = LegacyMissionLensLeafSchema.safeParse(raw);
  if (legacyLeaf.success && hasLegacyLeafSignal(legacyLeaf.data)) {
    return {
      data: {
        mission_lens: {
          current_mission: legacyLeaf.data.current_mission,
          phase: legacyLeaf.data.phase,
          status: legacyLeaf.data.status,
        },
        context: {
          focus_state: legacyLeaf.data.focus_state,
        },
      },
      sourceType: "cache",
    };
  }

  return null;
}

async function fetchMissionLens(): Promise<{
  data: MissionLensData | null;
  sourceType: DataSource;
}> {
  const primary = await apiGet("/mission/lens");
  if (primary.ok) {
    const parsed = parseMissionLensPayload(primary.raw);
    if (parsed) return parsed;
  }

  const fallback = await apiGet("/live/snapshot");
  if (fallback.ok) {
    const snapshot = LiveSnapshotSchema.safeParse(fallback.raw);
    if (snapshot.success) {
      const inner = parseMissionLensPayload(snapshot.data.mission_lens);
      if (inner) {
        return {
          data: inner.data,
          sourceType:
            inner.sourceType === "cache" && snapshot.data._live_meta?.mode
              ? modeToDataSource(snapshot.data._live_meta.mode)
              : inner.sourceType,
        };
      }
    }
  }

  return { data: null, sourceType: "error" };
}

interface UseMissionLensResult {
  lens: MissionLensData | null;
  isLoading: boolean;
  sourceType: DataSource;
  lastUpdatedAt: string | null;
  refetch: () => void;
}

export function useMissionLens(): UseMissionLensResult {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["mission-lens"],
    queryFn: fetchMissionLens,
    staleTime: 30_000,
    retry: 1,
  });

  return {
    lens: query.data?.data ?? null,
    isLoading: query.isLoading,
    sourceType: query.data?.sourceType ?? (query.isError ? "error" : "cache"),
    lastUpdatedAt: query.dataUpdatedAt ? new Date(query.dataUpdatedAt).toISOString() : null,
    refetch: () => void qc.invalidateQueries({ queryKey: ["mission-lens"] }),
  };
}
