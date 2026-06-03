import { useQuery } from "@tanstack/react-query";
import {
  MissionDetailEnvelopeSchema,
  type MissionDetail,
} from "../../api-contract/missions.schema";
import { apiGet } from "../lib/api/client";
import type { DataSource } from "../../api-contract/source-badge.schema";

interface MissionDetailResult {
  detail: MissionDetail | null;
  sourceType: DataSource;
}

async function fetchMissionDetail(
  missionId: string,
): Promise<MissionDetailResult> {
  const result = await apiGet(`/missions/${missionId}/detail`);
  if (!result.ok) return { detail: null, sourceType: "error" };
  const parsed = MissionDetailEnvelopeSchema.safeParse(result.raw);
  if (!parsed.success || !parsed.data.data)
    return { detail: null, sourceType: "error" };
  const sourceType: DataSource =
    parsed.data.source === "live" ? "live" : "partial";
  return { detail: parsed.data.data, sourceType };
}

export function useMissionDetail(missionId: string | null) {
  const query = useQuery({
    queryKey: ["mission-detail", missionId],
    queryFn: () => fetchMissionDetail(missionId!),
    enabled: !!missionId,
    staleTime: 15_000,
    refetchInterval: (q) => {
      const status = q.state.data?.detail?.status;
      return status === "running" ? 15_000 : 60_000; // W7-10: mínimo 15s (era 10s)
    },
    retry: 1,
  });

  return {
    detail: query.data?.detail ?? null,
    sourceType: query.data?.sourceType ?? ((query.isError ? "error" : "cache") as DataSource),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
