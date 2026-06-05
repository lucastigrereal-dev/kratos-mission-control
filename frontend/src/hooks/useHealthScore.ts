import { useState, useEffect } from "react";

interface HealthData {
  status: string;
  collector_status: string;
  data: {
    status: string;
    collectors: Record<string, { status: string; source: string }>;
    degraded: string[];
    errors: string[];
  };
}

export function useHealthScore() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchHealth() {
      try {
        const res = await fetch("http://localhost:5101/health");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setHealth(data);
          setError(null);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchHealth();
    const id = setInterval(fetchHealth, 10000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const score = health?.data?.status === "ok" ? 100 : health?.data?.status === "degraded" ? 60 : 0;
  return { health, score, loading, error };
}
