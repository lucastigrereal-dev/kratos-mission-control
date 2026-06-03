/**
 * useMissionProgress — W18-02
 * Hook que consome progresso de missão via polling (SSE fallback quando backend disponível).
 * Refetch a cada 3s para simular "live".
 */
import { useQuery } from "@tanstack/react-query";
import { MissionProgressSchema, type MissionProgress } from "../../api-contract/missions.schema";
import { apiGet } from "@/lib/api/client";

async function fetchMissionProgress(missionId: string): Promise<MissionProgress | null> {
  const result = await apiGet(`/missions/${missionId}/progress`);
  if (!result.ok) return null;
  const parsed = MissionProgressSchema.safeParse(result.raw);
  if (!parsed.success) return null;
  return parsed.data;
}

interface UseMissionProgressResult {
  progress: MissionProgress | null;
  isLoading: boolean;
  isError: boolean;
}

export function useMissionProgress(missionId: string | null): UseMissionProgressResult {
  const query = useQuery({
    queryKey: ["mission-progress", missionId],
    queryFn: () => (missionId ? fetchMissionProgress(missionId) : Promise.resolve(null)),
    enabled: Boolean(missionId),
    staleTime: 2_000,
    refetchInterval: 3_000,
    retry: 1,
  });

  return {
    progress: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
