import { useQuery } from "@tanstack/react-query";
import {
  OmnisHealthEnvelopeSchema,
  OraculoHistoryEnvelopeSchema,
  type OmnisHealthScore,
  type OraculoHistoryPoint,
} from "../../api-contract/omnis-health.schema";
import { apiGet } from "../lib/api/client";
import type { DataSource } from "../../api-contract/source-badge.schema";

// â”€â”€ Score â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface OraculoScoreResult {
  score: OmnisHealthScore | null;
  sourceType: DataSource;
}

async function fetchOraculoScore(): Promise<OraculoScoreResult> {
  const result = await apiGet("/oraculo/health-score");
  if (!result.ok) return { score: null, sourceType: "error" };
  const parsed = OmnisHealthEnvelopeSchema.safeParse(result.raw);
  if (!parsed.success || !parsed.data.data)
    return { score: null, sourceType: "error" };
  const sourceType: DataSource =
    parsed.data.source === "live" ? "live" : "partial";
  return { score: parsed.data.data, sourceType };
}

export function useOraculoScore() {
  const query = useQuery({
    queryKey: ["oraculo-score"],
    queryFn: fetchOraculoScore,
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });

  return {
    score: query.data?.score ?? null,
    sourceType: query.data?.sourceType ?? ((query.isError ? "error" : "cache") as DataSource),
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

// â”€â”€ History 7 dias â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface OraculoHistoryResult {
  history: OraculoHistoryPoint[];
  sourceType: DataSource;
}

async function fetchOraculoHistory(days = 7): Promise<OraculoHistoryResult> {
  const result = await apiGet(`/oraculo/history?days=${days}`);
  if (!result.ok) return { history: [], sourceType: "error" };
  const parsed = OraculoHistoryEnvelopeSchema.safeParse(result.raw);
  if (!parsed.success) return { history: [], sourceType: "error" };
  const sourceType: DataSource =
    parsed.data.source === "live" ? "live" : "partial";
  return { history: parsed.data.data, sourceType };
}

export function useOraculoHistory(days = 7) {
  const query = useQuery({
    queryKey: ["oraculo-history", days],
    queryFn: () => fetchOraculoHistory(days),
    staleTime: 300_000,   // 5 min â€” histÃ³rico muda pouco
    refetchInterval: 600_000,
    retry: 1,
  });

  return {
    history: query.data?.history ?? [],
    sourceType: query.data?.sourceType ?? ((query.isError ? "error" : "cache") as DataSource),
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

// â”€â”€ Combined hook â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function useOraculo(days = 7) {
  const scoreResult = useOraculoScore();
  const historyResult = useOraculoHistory(days);

  return {
    score: scoreResult.score,
    history: historyResult.history,
    scoreSourceType: scoreResult.sourceType,
    historySourceType: historyResult.sourceType,
    isLoading: scoreResult.isLoading || historyResult.isLoading,
    isError: scoreResult.isError && historyResult.isError,
  };
}

