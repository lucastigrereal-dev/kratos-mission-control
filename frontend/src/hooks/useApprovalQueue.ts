import { useState, useEffect } from "react";

interface ApprovalItem {
  id: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  risk: string;
  source: string;
  created_at: string;
}

export function useApprovalQueue() {
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchItems() {
    try {
      const res = await fetch("http://localhost:5101/approvals");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setItems(data.data || []);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function approve(id: string) {
    await fetch(`http://localhost:5101/approvals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "approved" }),
    });
    fetchItems();
  }

  async function reject(id: string) {
    await fetch(`http://localhost:5101/approvals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "rejected" }),
    });
    fetchItems();
  }

  useEffect(() => {
    fetchItems();
    const id = setInterval(fetchItems, 10000);
    return () => clearInterval(id);
  }, []);

  return { items, loading, error, approve, reject, refresh: fetchItems };
}
