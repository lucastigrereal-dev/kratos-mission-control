import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../lib/api/client";

export interface OperatorProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  avatarInitial: string;
  mode?: string;
  sessionSource: string;
  createdAt: string;
  energy: number;
  level: number;
  xp: number;
  conquistas?: string[];
  breakdown?: {
    nivel_formula: string;
    xp_components: { testes: number; writebacks: number; missoes: number };
    seed: { waves_mergeadas: number; testes_passando: number };
  };
}

interface OperatorProfileResponse {
  data: OperatorProfile | null;
  source: string;
}

async function fetchOperatorProfile(): Promise<OperatorProfile | null> {
  const result = await apiGet("/operator/profile");
  if (!result.ok) return null;
  const parsed = result.raw as OperatorProfileResponse;
  return parsed?.data ?? null;
}

export function useOperatorProfile() {
  const query = useQuery({
    queryKey: ["operator", "profile"],
    queryFn: fetchOperatorProfile,
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
