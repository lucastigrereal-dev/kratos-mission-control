import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../lib/api/client";

export type FactoryStatus = "running" | "active" | "paused" | "failed" | "idle";
export type FactoryColor  = "green" | "blue" | "yellow" | "red" | "gray";

export interface FactoryMission {
  mission_id: string;
  title: string;
  status: string;
  updated_at: string | null;
}

export interface Factory {
  id: string;
  name: string;
  status: FactoryStatus;
  color: FactoryColor;
  total_missions: number;
  last_missions: FactoryMission[];
}

interface FactoriesResult {
  factories: Factory[];
  source: string;
}

async function fetchFactories(): Promise<FactoriesResult> {
  const result = await apiGet("/oraculo/recommendations");
  if (!result.ok) return { factories: [], source: "error" };
  const raw = result.raw as { data?: Factory[]; source?: string };
  return {
    factories: raw.data ?? [],
    source: raw.source ?? "unknown",
  };
}

export function useFactories() {
  const query = useQuery({
    queryKey: ["factories-status"],
    queryFn: fetchFactories,
    staleTime: 25_000,
    refetchInterval: 30_000,
    retry: 1,
  });

  return {
    factories: query.data?.factories ?? [],
    source: query.data?.source ?? (query.isError ? "error" : "cache"),
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

