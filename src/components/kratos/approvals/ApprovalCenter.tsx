import { CheckCircle, XCircle, Clock, AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/kratos/ui/EmptyState";
import { useApprovals, type ApprovalItem, type ApprovalStatus } from "@/hooks/useApprovals";

// ── Risk badge ────────────────────────────────────────────────────────────────

const RISK_STYLES: Record<string, { color: string; bg: string }> = {
  low:      { color: "#34D399", bg: "rgba(52,211,153,0.12)" },
  medium:   { color: "#FACC15", bg: "rgba(250,204,21,0.12)" },
  high:     { color: "#F97316", bg: "rgba(249,115,22,0.12)" },
  critical: { color: "#EF4444", bg: "rgba(239,68,68,0.12)" },
};

function RiskBadge({ risk }: { risk: string }) {
  const s = RISK_STYLES[risk] ?? RISK_STYLES.medium;
  return (
    <span
      className="inline-flex rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
      style={{ color: s.color, background: s.bg }}
    >
      {risk}
    </span>
  );
}

// ── Status icon ───────────────────────────────────────────────────────────────

function StatusIcon({ status }: { status: ApprovalStatus }) {
  if (status === "approved")
    return <CheckCircle className="h-3.5 w-3.5" style={{ color: "#34D399" }} />;
  if (status === "rejected")
    return <XCircle className="h-3.5 w-3.5" style={{ color: "#EF4444" }} />;
  return <Clock className="h-3.5 w-3.5" style={{ color: "#FACC15" }} />;
}

// ── Single approval row ───────────────────────────────────────────────────────

interface ApprovalRowProps {
  item: ApprovalItem;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  isActing: boolean;
}

function ApprovalRow({ item, onApprove, onReject, isActing }: ApprovalRowProps) {
  const isPending = item.status === "pending" || item.status === "needs_context";

  return (
    <div
      className="rounded-lg p-3 flex flex-col gap-2"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <StatusIcon status={item.status} />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white leading-tight truncate">
              {item.title}
            </p>
            {item.description && (
              <p className="text-[10px] mt-0.5 leading-relaxed"
                style={{ color: "rgba(255,255,255,0.50)" }}>
                {item.description}
              </p>
            )}
          </div>
        </div>
        <RiskBadge risk={item.risk} />
      </div>

      {isPending && (
        <div className="flex gap-2">
          <button
            onClick={() => onApprove(item.id)}
            disabled={isActing}
            className="flex-1 flex items-center justify-center gap-1 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition-opacity disabled:opacity-40"
            style={{ background: "rgba(52,211,153,0.15)", color: "#34D399", border: "1px solid rgba(52,211,153,0.30)" }}
          >
            <CheckCircle className="h-3 w-3" />
            Aprovar
          </button>
          <button
            onClick={() => onReject(item.id)}
            disabled={isActing}
            className="flex-1 flex items-center justify-center gap-1 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition-opacity disabled:opacity-40"
            style={{ background: "rgba(239,68,68,0.15)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.30)" }}
          >
            <XCircle className="h-3 w-3" />
            Rejeitar
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface ApprovalCenterProps {
  className?: string;
  showAll?: boolean;
}

export function ApprovalCenter({ className, showAll = false }: ApprovalCenterProps) {
  const filter: ApprovalStatus | undefined = showAll ? undefined : "pending";
  const { approvals, isLoading, isError, approve, reject, isActing, refetch } =
    useApprovals(filter);

  const pending = approvals.filter((a) => a.status === "pending" || a.status === "needs_context");
  const others = showAll ? approvals.filter((a) => a.status !== "pending" && a.status !== "needs_context") : [];

  return (
    <div
      className={cn("rounded-xl p-4 flex flex-col gap-3", className)}
      style={{
        background: "rgba(2,38,93,0.90)",
        border: "1px solid rgba(255,255,255,0.10)",
        backdropFilter: "blur(8px)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" style={{ color: "#FACC15" }} />
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#FACC15" }}>
            Approval Center
          </span>
          {pending.length > 0 && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[9px] font-bold tabular-nums"
              style={{ background: "rgba(250,204,21,0.20)", color: "#FACC15" }}
            >
              {pending.length}
            </span>
          )}
        </div>
        <button
          onClick={() => void refetch()}
          disabled={isLoading}
          className="rounded p-1 transition-opacity disabled:opacity-40 hover:bg-white/5"
          title="Atualizar"
        >
          <RefreshCw className="h-3 w-3" style={{ color: "rgba(255,255,255,0.40)" }} />
        </button>
      </div>

      {/* States */}
      {isError && (
        <p className="text-xs" style={{ color: "#EF4444" }}>
          Erro ao carregar aprovações
        </p>
      )}
      {isLoading && (
        <div className="space-y-2 py-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
          ))}
        </div>
      )}
      {!isLoading && !isError && approvals.length === 0 && (
        <EmptyState
          title="Nenhuma aprovação pendente"
          description="Todas as aprovações foram resolvidas."
          compact
        />
      )}

      {/* Pending */}
      {pending.length > 0 && (
        <div className="flex flex-col gap-2">
          {pending.map((item) => (
            <ApprovalRow
              key={item.id}
              item={item}
              onApprove={approve}
              onReject={reject}
              isActing={isActing}
            />
          ))}
        </div>
      )}

      {/* History */}
      {showAll && others.length > 0 && (
        <>
          <p className="text-[9px] font-bold uppercase tracking-wider mt-1"
            style={{ color: "rgba(255,255,255,0.30)" }}>
            Histórico
          </p>
          <div className="flex flex-col gap-2">
            {others.map((item) => (
              <ApprovalRow
                key={item.id}
                item={item}
                onApprove={approve}
                onReject={reject}
                isActing={isActing}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
