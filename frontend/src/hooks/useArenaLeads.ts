import { useState, useEffect } from "react";

export interface Lead {
  id: string;
  handle: string;
  nome: string;
  cidade: string;
  nicho: string;
  seguidores: number;
  engajamento_pct: number;
  score_omnis: number;
  prioridade: string;
  estimativa_reach: number;
  valor_starter_estimado: number;
  valor_growth_estimado: number;
  colab_passada: boolean;
}

interface ArenaMeta {
  total: number;
  alta: number;
  reach_total: number;
  cities: string[];
  nichos: string[];
}

export function useArenaLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<ArenaMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchLeads() {
      try {
        const res = await fetch("http://localhost:5101/arena/leads");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled) {
          setLeads(json.data || []);
          setMeta(json.meta || null);
          setError(null);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchLeads();
    const id = setInterval(fetchLeads, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return { leads, meta, loading, error };
}
