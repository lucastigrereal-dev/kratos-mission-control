import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost } from "../lib/api/client";

export interface EvaluateInput {
  mission_id?: string;
  description?: string;
  estimated_cost_usd?: number;
  expected_revenue_usd?: number;
  context?: Record<string, unknown>;
}

export type GoDecision = "go" | "go-with-caution" | "no-go";

export interface EconomicBrainResult {
  roi_score: number;        // 0.0 – 1.0
  cost_usd: number;
  recommendation: GoDecision;
  reasoning: string;
  confidence: number;
}

interface EvaluateResponse {
  source: string;
  data: EconomicBrainResult;
}

function toDecision(roi: number): GoDecision {
  if (roi >= 0.7) return "go";
  if (roi >= 0.4) return "go-with-caution";
  return "no-go";
}

async function evaluateMission(input: EvaluateInput): Promise<EconomicBrainResult | null> {
  const result = await apiPost("/economic-brain/evaluate", input);
  if (!result.ok) return null;
  const parsed = result.raw as EvaluateResponse;
  const data = parsed?.data;
  if (!data) return null;
  // Normalise: se backend nao retorna recommendation, calcular do roi_score
  return {
    ...data,
    recommendation: data.recommendation ?? toDecision(data.roi_score ?? 0),
  };
}

export function useEconomicBrain() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: evaluateMission,
    onSuccess: () => {
      // Invalidar snapshots que possam reflectir custo/decision
      void queryClient.invalidateQueries({ queryKey: ["omnis", "summary"] });
    },
  });

  return {
    evaluate: mutation.mutate,
    evaluateAsync: mutation.mutateAsync,
    result: mutation.data ?? null,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    reset: mutation.reset,
  };
}
