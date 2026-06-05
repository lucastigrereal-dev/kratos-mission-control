import { useState, useEffect } from "react";

interface MoneyData {
  leads_count: number;
  alta: number;
  reach_total: number;
  cpm: number;
  potencial_starter: number;
  potencial_growth: number;
  potencial_premium: number;
  economia_vs_meta: number;
  conversao_estimada: number;
  receita_mensal_estimada: number;
  source: string;
}

export function useMoney() {
  const [data, setData] = useState<MoneyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchMoney() {
      try {
        const res = await fetch("http://localhost:5101/money/snapshot");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled) {
          setData(json.data || null);
          setError(null);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchMoney();
    const id = setInterval(fetchMoney, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return { data, loading, error };
}
