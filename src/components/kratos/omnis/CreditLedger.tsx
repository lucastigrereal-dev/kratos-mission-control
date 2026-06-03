import { DollarSign, TrendingUp, AlertTriangle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLedger, type MissionCost } from "@/hooks/useLedger";

// ── helpers ───────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
}

function BudgetBar({ pct, warn }: { pct: number; warn: boolean }) {
  const filled = Math.min(pct * 100, 100);
  return (
    <div className="w-full rounded-full h-1" style={{ background: "rgba(255,255,255,0.10)" }}>
      <div
        className="h-1 rounded-full transition-all duration-500"
        style={{
          width: `${filled}%`,
          background: warn ? "#EF4444" : filled > 50 ? "#FACC15" : "#34D399",
        }}
      />
    </div>
  );
}

function MissionRow({ m, rank }: { m: MissionCost; rank: number }) {
  const rankColors = ["#FFD700", "#C0C0C0", "#CD7F32"];
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          className="text-[9px] font-black tabular-nums w-3 shrink-0"
          style={{ color: rankColors[rank] ?? "rgba(255,255,255,0.40)" }}
        >
          #{rank + 1}
        </span>
        <span className="text-[10px] truncate" style={{ color: "rgba(255,255,255,0.65)" }}>
          {m.title || m.mission_id}
        </span>
      </div>
      <span className="text-[10px] font-bold tabular-nums shrink-0" style={{ color: "#E5E7EB" }}>
        ${fmt(m.cost_usd)}
      </span>
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────

interface CreditLedgerProps {
  className?: string;
}

export function CreditLedger({ className }: CreditLedgerProps) {
  const { ledger, budgetPct, isOverBudgetWarning, isLoading, isError } = useLedger();

  return (
    <div
      className={cn("rounded-xl p-4 flex flex-col gap-3", className)}
      style={{
        background: isOverBudgetWarning
          ? "rgba(60,10,10,0.92)"
          : "rgba(2,38,93,0.90)",
        border: `1px solid ${isOverBudgetWarning ? "rgba(239,68,68,0.35)" : "rgba(255,255,255,0.10)"}`,
        backdropFilter: "blur(8px)",
        transition: "background 0.3s, border-color 0.3s",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4" style={{ color: isOverBudgetWarning ? "#EF4444" : "#60A5FA" }} />
          <span
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: isOverBudgetWarning ? "#EF4444" : "#60A5FA" }}
          >
            Credit Ledger
          </span>
        </div>
        {isOverBudgetWarning && (
          <div className="flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#EF4444" }} />
            <span className="text-[9px] font-bold uppercase" style={{ color: "#EF4444" }}>
              {Math.round(budgetPct * 100)}% do limite
            </span>
          </div>
        )}
      </div>

      {/* States */}
      {isLoading && (
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.40)" }}>Carregando…</p>
      )}
      {isError && (
        <p className="text-xs" style={{ color: "#EF4444" }}>OMNIS indisponível</p>
      )}

      {ledger && (
        <>
          {/* Main stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-[9px] font-medium uppercase tracking-wider"
                style={{ color: "rgba(255,255,255,0.45)" }}>
                Hoje
              </p>
              <p
                className="text-sm font-black tabular-nums leading-tight"
                style={{ color: isOverBudgetWarning ? "#EF4444" : "#E5E7EB" }}
              >
                ${fmt(ledger.custo_hoje)}
              </p>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" style={{ color: "rgba(255,255,255,0.35)" }} />
                <p className="text-[9px] font-medium uppercase tracking-wider"
                  style={{ color: "rgba(255,255,255,0.45)" }}>
                  Semana
                </p>
              </div>
              <p className="text-sm font-black tabular-nums leading-tight" style={{ color: "#E5E7EB" }}>
                ${fmt(ledger.custo_semana)}
              </p>
            </div>
          </div>

          {/* Budget bar */}
          {ledger.budget_limit > 0 && (
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[9px]" style={{ color: "rgba(255,255,255,0.40)" }}>
                <span>Budget usado</span>
                <span className="tabular-nums">
                  ${fmt(ledger.custo_hoje)} / ${fmt(ledger.budget_limit)}
                </span>
              </div>
              <BudgetBar pct={budgetPct} warn={isOverBudgetWarning} />
            </div>
          )}

          {/* Top missions */}
          {ledger.top_missions.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1">
                <Zap className="h-3 w-3" style={{ color: "rgba(255,255,255,0.30)" }} />
                <p className="text-[9px] font-bold uppercase tracking-wider"
                  style={{ color: "rgba(255,255,255,0.35)" }}>
                  Top missões
                </p>
              </div>
              {ledger.top_missions.slice(0, 3).map((m, i) => (
                <MissionRow key={m.mission_id} m={m} rank={i} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
