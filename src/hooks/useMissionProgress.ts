/**
 * useMissionProgress — W18-02 (enhanced)
 * Hook que consome progresso de missão via SSE (/live/stream) com filtro por mission_id.
 * Fallback: polling GET /missions/{id}/progress a cada 3s se SSE indisponível.
 *
 * SSE: filtra eventos { mission_id, event_type, ... } por missionId.
 * Ao receber evento relevante, invalida a query de progresso para novo fetch.
 */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { MissionProgressSchema, type MissionProgress } from "../../api-contract/missions.schema";
import { apiGet, API_BASE, OMNIS_SSE_BASE } from "@/lib/api/client";

// ── Fetcher ──────────────────────────────────────────────────────────────────

async function fetchMissionProgress(missionId: string): Promise<MissionProgress | null> {
  const result = await apiGet(`/missions/${missionId}/progress`);
  if (!result.ok) return null;
  const parsed = MissionProgressSchema.safeParse(result.raw);
  if (!parsed.success) return null;
  return parsed.data;
}

// ── SSE hook — filtra por mission_id ─────────────────────────────────────────

const MISSION_EVENT_TYPES = new Set([
  "mission_started",
  "mission_completed",
  "mission_failed",
  "mission_cancelled",
  "mission_paused",
  "mission_resumed",
  "step_started",
  "step_completed",
  "retry_attempted",
  "error_logged",
]);

function useMissionSSE(missionId: string | null, onRelevantEvent: () => void) {
  const onEventRef = useRef(onRelevantEvent);
  onEventRef.current = onRelevantEvent;

  useEffect(() => {
    if (!missionId) return;

    let src: EventSource | null = null;
    let closed = false;

    function connect() {
      if (closed) return;
      // W18-B2: conecta direto ao OMNIS Bus, bypass proxy KRATOS quebrado
      src = new EventSource(OMNIS_SSE_BASE);

      src.addEventListener("message", (e: MessageEvent) => {
        try {
          const msg = JSON.parse(e.data as string) as {
            mission_id?: string;
            event_type?: string;
            type?: string;
          };
          // Filtra por mission_id e event_type relevante
          const hasMissionId = msg.mission_id === missionId;
          const isRelevant =
            hasMissionId &&
            (MISSION_EVENT_TYPES.has(msg.event_type ?? "") ||
              MISSION_EVENT_TYPES.has(msg.type ?? ""));

          if (isRelevant) {
            onEventRef.current();
          }
        } catch {
          // ignora erros de parse
        }
      });

      src.addEventListener("error", () => {
        src?.close();
        // Reconecta após 5s se ainda ativo
        if (!closed) {
          setTimeout(connect, 5_000);
        }
      });
    }

    connect();

    return () => {
      closed = true;
      src?.close();
    };
  }, [missionId]);
}

// ── Hook público ──────────────────────────────────────────────────────────────

export interface UseMissionProgressResult {
  progress: MissionProgress | null;
  isLoading: boolean;
  isError: boolean;
}

export function useMissionProgress(missionId: string | null): UseMissionProgressResult {
  const qc = useQueryClient();

  // Polling base — 3s; o SSE acelerou atualizações ao receber evento relevante
  const query = useQuery({
    queryKey: ["mission-progress", missionId],
    queryFn: () => (missionId ? fetchMissionProgress(missionId) : Promise.resolve(null)),
    enabled: Boolean(missionId),
    staleTime: 2_000,
    refetchInterval: (q) => {
      // Para polling se missão completou/falhou
      const data = q.state.data;
      if (data?.status === "completed" || data?.status === "failed" || data?.status === "cancelled") {
        return false;
      }
      return 3_000;
    },
    retry: 1,
  });

  // SSE — ao receber evento relevante, invalida a query imediatamente
  useMissionSSE(missionId, () => {
    void qc.invalidateQueries({ queryKey: ["mission-progress", missionId] });
  });

  return {
    progress: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
