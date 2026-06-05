import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { apiGet, apiPost, OMNIS_SSE_BASE } from "../lib/api/client";

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "deferred"
  | "needs_context";

export interface ApprovalItem {
  id: string;
  title: string;
  description: string;
  risk: string;
  source: string;
  status: ApprovalStatus;
  created_at: string;
  updated_at?: string;
}

interface ApprovalsResponse {
  source: string;
  data: ApprovalItem[];
  meta: { count: number };
}

// ── Fetchers ──────────────────────────────────────────────────────────────────

async function fetchApprovals(status?: ApprovalStatus): Promise<ApprovalItem[]> {
  const qs = status ? `?status=${status}` : "";
  const result = await apiGet(`/approvals/${qs}`);
  if (!result.ok) return [];
  return (result.raw as ApprovalsResponse)?.data ?? [];
}

async function postApprove(id: string): Promise<boolean> {
  const result = await apiPost(`/approvals/${id}/approve`, {});
  return result.ok;
}

async function postReject(id: string): Promise<boolean> {
  const result = await apiPost(`/approvals/${id}/reject`, {});
  return result.ok;
}

// ── SSE invalidation ──────────────────────────────────────────────────────────

function useApprovalSSE(onEvent: () => void) {
  useEffect(() => {
    // W18-B2: conecta direto ao OMNIS Bus, bypass proxy KRATOS quebrado
    const src = new EventSource(OMNIS_SSE_BASE);
    src.addEventListener("message", (e: MessageEvent) => {
      try {
        const msg = JSON.parse(e.data as string) as { type?: string };
        if (msg.type?.includes("approval") || msg.type?.includes("mission")) {
          onEvent();
        }
      } catch { /* ignore parse errors */ }
    });
    src.onerror = () => src.close();
    return () => src.close();
  }, [onEvent]);
}

// ── Public hook ───────────────────────────────────────────────────────────────

export function useApprovals(filterStatus?: ApprovalStatus) {
  const queryClient = useQueryClient();
  const queryKey = ["approvals", filterStatus ?? "all"];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchApprovals(filterStatus),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["approvals"] });
  };

  useApprovalSSE(invalidate);

  const approveMutation = useMutation({
    mutationFn: postApprove,
    onSuccess: invalidate,
  });

  const rejectMutation = useMutation({
    mutationFn: postReject,
    onSuccess: invalidate,
  });

  return {
    approvals: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    approve: approveMutation.mutate,
    reject: rejectMutation.mutate,
    isActing: approveMutation.isPending || rejectMutation.isPending,
    refetch: query.refetch,
  };
}
