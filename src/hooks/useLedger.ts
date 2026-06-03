import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../lib/api/client";

export interface MissionCost {
  mission_id: string;
  title: string;
  cost_usd: number;
}

export interface LedgerSummary {
  custo_hoje: number;
  custo_semana: number;
  budget_limit: number;
  top_missions: MissionCost[];
  currency: string;
}

interface LedgerResponse {
  source: string;
  data: LedgerSummary;
}

async function fetchLedger(): Promise<LedgerSummary | null> {
  const result = await apiGet("/ledger/summary");
  if (!result.ok) return null;
  return (result.raw as LedgerResponse)?.data ?? null;
}

export function useLedger() {
  const query = useQuery({
    queryKey: ["ledger", "summary"],
    queryFn: fetchLedger,
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });

  const data = query.data ?? null;
  const budgetPct =
    data && data.budget_limit > 0
      ? data.custo_hoje / data.budget_limit
      : 0;

  return {
    ledger: data,
    budgetPct,                        // 0-1
    isOverBudgetWarning: budgetPct >= 0.8,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
