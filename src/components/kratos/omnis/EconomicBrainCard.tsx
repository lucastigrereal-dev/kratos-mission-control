import { useState } from "react";
import { TrendingUp, DollarSign, Zap, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEconomicBrain, type EvaluateInput, type GoDecision } from "@/hooks/useEconomicBrain";

// ── Colour tokens ─────────────────────────────────────────────────────────────
const DECISION_STYLES: Record<GoDecision, { label: string; color: string; bg: string; border: string; Icon: React.ElementType }> = {
  "go": {
    label: "GO",
    color: "#34D399",
    bg: "rgba(52,211,153,0.12)",
    border: "rgba(52,211,153,0.30)",
    Icon: Zap,
  },
  "go-with-caution": {
    label: "GO ⚠",
    color: "#FACC15",
    bg: "rgba(250,204,21,0.12)",
    border: "rgba(250,204,21,0.30)",
    Icon: AlertTriangle,
  },
  "no-go": {
    label: "NO-GO",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.12)",
    border: "rgba(239,68,68,0.30)",
    Icon: XCircle,
  },
};

interface EconomicBrainCardProps {
  className?: string;
  defaultInput?: EvaluateInput;
}

export function EconomicBrainCard({ className, defaultInput }: EconomicBrainCardProps) {
  const { evaluate, result, isLoading, isError, reset } = useEconomicBrain();

  const [description, setDescription] = useState(defaultInput?.description ?? "");
  const [costUsd, setCostUsd] = useState(String(defaultInput?.estimated_cost_usd ?? ""));
  const [revenueUsd, setRevenueUsd] = useState(String(defaultInput?.expected_revenue_usd ?? ""));

  function handleEvaluate() {
    evaluate({
      description,
      estimated_cost_usd: parseFloat(costUsd) || 0,
      expected_revenue_usd: parseFloat(revenueUsd) || 0,
    });
  }

  const decision = result?.recommendation ?? null;
  const style = decision ? DECISION_STYLES[decision] : null;
  const DecisionIcon = style?.Icon ?? Zap;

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
      <div className="flex items-center gap-2">
        <TrendingUp className="h-4 w-4" style={{ color: "#60A5FA" }} />
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#60A5FA" }}>
          Economic Brain
        </span>
      </div>

      {/* Inputs */}
      <div className="flex flex-col gap-2">
        <input
          type="text"
          placeholder="Descrição da missão…"
          value={description}
          onChange={(e) => { reset(); setDescription(e.target.value); }}
          className="rounded px-2 py-1 text-xs bg-transparent border text-white placeholder-white/30 focus:outline-none"
          style={{ borderColor: "rgba(255,255,255,0.15)" }}
        />
        <div className="flex gap-2">
          <div className="flex items-center gap-1 flex-1 rounded px-2 py-1 border text-xs"
            style={{ borderColor: "rgba(255,255,255,0.15)" }}>
            <DollarSign className="h-3 w-3" style={{ color: "#EF4444" }} />
            <input
              type="number"
              placeholder="Custo USD"
              value={costUsd}
              onChange={(e) => { reset(); setCostUsd(e.target.value); }}
              className="w-full bg-transparent text-white placeholder-white/30 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 flex-1 rounded px-2 py-1 border text-xs"
            style={{ borderColor: "rgba(255,255,255,0.15)" }}>
            <DollarSign className="h-3 w-3" style={{ color: "#34D399" }} />
            <input
              type="number"
              placeholder="Receita USD"
              value={revenueUsd}
              onChange={(e) => { reset(); setRevenueUsd(e.target.value); }}
              className="w-full bg-transparent text-white placeholder-white/30 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Evaluate button */}
      <button
        onClick={handleEvaluate}
        disabled={isLoading || !description}
        className="rounded px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-opacity disabled:opacity-40"
        style={{ background: "#3B82F6", color: "#fff" }}
      >
        {isLoading ? "Avaliando…" : "Avaliar Missão"}
      </button>

      {/* Result */}
      {isError && (
        <p className="text-xs" style={{ color: "#EF4444" }}>
          OMNIS indisponível — tente novamente
        </p>
      )}
      {result && style && (
        <div
          className="rounded-lg p-3 flex flex-col gap-2"
          style={{ background: style.bg, border: `1px solid ${style.border}` }}
        >
          {/* Decision badge */}
          <div className="flex items-center gap-2">
            <DecisionIcon className="h-4 w-4" style={{ color: style.color }} />
            <span className="text-sm font-black tracking-widest" style={{ color: style.color }}>
              {style.label}
            </span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="font-medium" style={{ color: "rgba(255,255,255,0.50)" }}>ROI Score</p>
              <p className="font-bold tabular-nums" style={{ color: style.color }}>
                {(result.roi_score * 100).toFixed(0)}%
              </p>
            </div>
            <div>
              <p className="font-medium" style={{ color: "rgba(255,255,255,0.50)" }}>Custo</p>
              <p className="font-bold tabular-nums" style={{ color: "#E5E7EB" }}>
                ${result.cost_usd.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Reasoning */}
          {result.reasoning && (
            <p className="text-[10px] leading-relaxed" style={{ color: "rgba(255,255,255,0.60)" }}>
              {result.reasoning}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
