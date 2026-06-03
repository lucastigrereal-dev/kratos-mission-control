import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "../lib/api/client";

export interface RecoveryMission {
  mission_id: string;
  title: string;
  status: "failed" | "paused";
  last_step: string | null;
  last_event_type: string | null;
  error: string | null;
  updated_at: string | null;
  sector: string;
}

interface RecoveryResult {
  missions: RecoveryMission[];
  source: string;
}

async function fetchRecoveryMissions(): Promise<RecoveryResult> {
  const result = await apiGet("/recovery/missions");
  if (!result.ok) return { missions: [], source: "error" };
  const raw = result.raw as { data?: RecoveryMission[]; source?: string };
  return {
    missions: raw.data ?? [],
    source: raw.source ?? "unknown",
  };
}

async function resumeMission(mission_id: string): Promise<{ ok: boolean; message: string }> {
  const result = await apiPost(`/recovery/${mission_id}/resume`, {});
  if (!result.ok) throw new Error(`Falha ao retomar ${mission_id}`);
  return result.raw as { ok: boolean; message: string };
}

export function useRecovery() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["recovery-missions"],
    queryFn: fetchRecoveryMissions,
    staleTime: 20_000,
    refetchInterval: 30_000,
    retry: 1,
  });

  const resumeMutation = useMutation({
    mutationFn: resumeMission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recovery-missions"] });
    },
  });

  return {
    missions: query.data?.missions ?? [],
    source: query.data?.source ?? (query.isError ? "error" : "cache"),
    isLoading: query.isLoading,
    isError: query.isError,
    resume: resumeMutation.mutate,
    isResuming: resumeMutation.isPending,
    resumeError: resumeMutation.error,
  };
}
