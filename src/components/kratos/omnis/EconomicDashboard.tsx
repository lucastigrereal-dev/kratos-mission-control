import { DollarSign, TrendingUp, BarChart3, AlertTriangle } from "lucide-react";
import { GlassPanel } from "@/components/kratos/ui-primitives/GlassPanel";
import { LoadingState } from "@/components/kratos/base/LoadingState";
import { EmptyState } from "@/components/kratos/base/EmptyState";
import { ErrorState } from "@/components/kratos/base/ErrorState";
import { useEconomicLoop } from "@/hooks/useEconomicLoop";

export function EconomicDashboard() {
  const { data, isLoading, isError, error } = useEconomicLoop();

  if (isLoading) {
    return (
      <GlassPanel padding="md">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4" style={{ color: "var(--kratos-text-primary)" }} />
          <span className="text-[12px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
            Economic Dashboard
          </span>
        </div>
        <LoadingState lines={4} />
      </GlassPanel>
    );
  }

  if (isError) {
    return (
      <GlassPanel padding="md">
        <ErrorState
          title="Erro ao carregar dashboard"
          description={error?.message ?? "OMNIS indisponível"}
        />
      </GlassPanel>
    );
  }

  if (!data) {
    return (
      <GlassPanel padding="md">
        <EmptyState
          title="Dashboard offline"
          description="Dados econômicos não disponíveis."
        />
      </GlassPanel>
    );
  }

  const accentColor = "var(--kratos-accent-cyan)";

  return (
    <GlassPanel padding="md" className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
        <span className="text-[12px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
          Economic Dashboard
        </span>
        <span
          className="ml-auto text-[10px] kratos-mono px-1.5 py-0.5 rounded"
          style={{
            background: `color-mix(in oklab, ${accentColor} 10%, transparent)`,
            color: accentColor,
          }}
        >
          {data.cost_week?.period === "week" ? "7 dias" : data.cost_week?.period ?? "—"}
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3">
        <div
          className="rounded-xl p-3 space-y-1"
          style={{ background: "var(--kratos-surface-3)" }}
        >
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5" style={{ color: "#34D399" }} />
            <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
              ROI médio 7d
            </span>
          </div>
          <div className="text-[18px] font-bold kratos-mono" style={{ color: "#34D399" }}>
            {data.roi_avg_7d.toFixed(2)}x
          </div>
        </div>

        <div
          className="rounded-xl p-3 space-y-1"
          style={{ background: "var(--kratos-surface-3)" }}
        >
          <div className="flex items-center gap-1.5">
            <DollarSign className="h-3.5 w-3.5" style={{ color: "#FACC15" }} />
            <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
              Custo semana
            </span>
          </div>
          <div className="text-[18px] font-bold kratos-mono" style={{ color: "#FACC15" }}>
            ${(data.cost_week?.total_usd ?? 0).toFixed(4)}
          </div>
        </div>
      </div>

      {/* Top 3 mais caras */}
      {data.top3_expensive && data.top3_expensive.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#EF4444" }} />
            <span className="text-[11px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
              Top 3 — Missões mais caras
            </span>
          </div>
          <div className="space-y-0">
            {data.top3_expensive.map((m) => (
              <div
                key={m.mission_id}
                className="flex items-center gap-2 py-1.5"
                style={{ borderBottom: "1px solid var(--kratos-border)" }}
              >
                <span
                  className="flex-1 min-w-0 text-[11px] truncate"
                  style={{ color: "var(--kratos-text-primary)" }}
                >
                  {m.mission_id}
                </span>
                <span className="text-[10px] kratos-mono shrink-0" style={{ color: "#EF4444" }}>
                  ${m.total_usd.toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top 3 mais rentáveis */}
      {data.top3_profitable && data.top3_profitable.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5" style={{ color: "#34D399" }} />
            <span className="text-[11px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
              Top 3 — Missões mais rentáveis
            </span>
          </div>
          <div className="space-y-0">
            {data.top3_profitable.map((m) => (
              <div
                key={m.mission_id}
                className="flex items-center gap-2 py-1.5"
                style={{ borderBottom: "1px solid var(--kratos-border)" }}
              >
                <span
                  className="flex-1 min-w-0 text-[11px] truncate"
                  style={{ color: "var(--kratos-text-primary)" }}
                >
                  {m.mission_id}
                </span>
                <span
                  className="text-[10px] kratos-mono shrink-0 px-1 py-0.5 rounded"
                  style={{ background: "rgba(52,211,153,0.12)", color: "#34D399" }}
                >
                  {m.roi.toFixed(2)}x
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer timestamp */}
      <div className="text-[9px] text-right" style={{ color: "var(--kratos-text-muted)" }}>
        Atualizado: {data.generated_at ? new Date(data.generated_at).toLocaleString("pt-BR") : "—"}
      </div>
    </GlassPanel>
  );
}
