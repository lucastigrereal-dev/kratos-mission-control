import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/client";

export interface CostWeekSummary {
  period: string;
  events: number;
  total_usd: number;
  total_brl: number;
}

export interface ExpensiveMission {
  mission_id: string;
  total_usd: number;
}

export interface ProfitableMission {
  mission_id: string;
  roi: number;
  mission_type: string;
}

export interface EconomicDashboardData {
  roi_avg_7d: number;
  cost_week: CostWeekSummary;
  top3_expensive: ExpensiveMission[];
  top3_profitable: ProfitableMission[];
  generated_at: string;
}

async function fetchEconomicDashboard(): Promise<EconomicDashboardData | null> {
  const result = await apiGet("/economic-brain/dashboard");
  if (!result.ok) return null;
  return (result.raw ?? null) as EconomicDashboardData | null;
}

export function useEconomicLoop() {
  return useQuery<EconomicDashboardData | null, Error>({
    queryKey: ["omnis", "economic-dashboard"],
    queryFn: fetchEconomicDashboard,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}
