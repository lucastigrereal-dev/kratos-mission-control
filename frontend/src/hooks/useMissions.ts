import { useState, useEffect } from "react";

interface Mission {
  id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchMissions() {
      try {
        const res = await fetch("http://localhost:5101/missions");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setMissions(data.data?.missions || []);
          setError(null);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchMissions();
    const id = setInterval(fetchMissions, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return { missions, loading, error };
}
