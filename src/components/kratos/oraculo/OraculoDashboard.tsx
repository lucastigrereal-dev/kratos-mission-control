/**
 * OraculoDashboard — W7-06
 * Score geral 0-100 com cor semântica, 5 dimensões em barras de progresso,
 * histórico 7 dias em gráfico de linha, alertas ativos listados.
 * Dados via GET /omnis-health/score + GET /oraculo/history → KRATOS :5100.
 */
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AlertTriangle, Activity, TrendingUp } from "lucide-react";
import { useOraculo } from "../../../hooks/useOraculo";
import { OraculoDashboardSkeleton } from "@/components/kratos/ui/Skeleton";
import { ErrorState } from "../base/ErrorState";
import type { OmnisHealthDimension, OraculoHistoryPoint } from "../../../../api-contract/omnis-health.schema";

// ── Helpers ──────────────────────────────────────────────────────────────────

function scoreColor(score: number): string {
  if (score >= 80) return "var(--kratos-ok, #22c55e)";
  if (score >= 50) return "var(--kratos-warn, #f59e0b)";
  return "var(--kratos-critical, #ef4444)";
}

function scoreLabel(score: number): string {
  if (score >= 80) return "Saudável";
  if (score >= 50) return "Degradado";
  return "Crítico";
}

function fmtDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  } catch {
    return isoDate;
  }
}

// ── ScoreGauge ────────────────────────────────────────────────────────────────

function ScoreGauge({ score }: { score: number }) {
  const color = scoreColor(score);
  const label = scoreLabel(score);
  const circumference = 2 * Math.PI * 40;
  const dashOffset = circumference * (1 - score / 100);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-24">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          {/* Track */}
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            strokeWidth="8"
            style={{ stroke: "var(--kratos-surface-3)" }}
          />
          {/* Progress */}
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ stroke: color, transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[22px] font-bold tabular-nums" style={{ color }}>
            {Math.round(score)}
          </span>
        </div>
      </div>
      <span className="text-[11px] font-medium" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

// ── DimensionBar ──────────────────────────────────────────────────────────────

function DimensionBar({ dim }: { dim: OmnisHealthDimension }) {
  const color = scoreColor(dim.score * 100);
  const pct = Math.round(dim.score * 100);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px]">
        <span style={{ color: "var(--kratos-text-secondary)" }}>{dim.name}</span>
        <span className="font-medium kratos-mono" style={{ color }}>
          {pct}
        </span>
      </div>
      <div
        className="h-1.5 rounded-full overflow-hidden"
        style={{ background: "var(--kratos-surface-3)" }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: color,
            transition: "width 0.5s ease",
          }}
        />
      </div>
    </div>
  );
}

// ── HistoryChart ──────────────────────────────────────────────────────────────

function HistoryChart({ data }: { data: OraculoHistoryPoint[] }) {
  if (data.length === 0) {
    return (
      <div
        className="flex h-24 items-center justify-center rounded-md text-[11px]"
        style={{ background: "var(--kratos-surface-2)", color: "var(--kratos-text-muted)" }}
      >
        Histórico indisponível
      </div>
    );
  }

  const chartData = data.map((p) => ({
    date: fmtDate(p.date),
    score: Math.round(p.score),
  }));

  return (
    <div className="h-24 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
          <XAxis
            dataKey="date"
            tick={{ fontSize: 9, fill: "var(--kratos-text-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 9, fill: "var(--kratos-text-muted)" }}
            axisLine={false}
            tickLine={false}
            ticks={[0, 50, 80, 100]}
          />
          <Tooltip
            contentStyle={{
              background: "var(--kratos-surface-2)",
              border: "1px solid var(--kratos-border)",
              borderRadius: "6px",
              fontSize: "11px",
              color: "var(--kratos-text-primary)",
            }}
            itemStyle={{ color: "var(--kratos-text-secondary)" }}
            formatter={(value: number) => [`${value}`, "Score"]}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--kratos-border-live)"
            strokeWidth={2}
            dot={{ r: 2, fill: "var(--kratos-border-live)", strokeWidth: 0 }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function OraculoDashboard() {
  const { score, history, isLoading, isError } = useOraculo(7);

  if (isLoading) return <OraculoDashboardSkeleton />;

  if (isError || !score) {
    return (
      <ErrorState
        variant="external_unavailable"
        title="Oráculo indisponível"
        description="GET /omnis-health/score não respondeu"
        hint="verifique kratos :5100 e omnis-health endpoint"
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Score gauge + header */}
      <div className="flex items-center gap-5">
        <ScoreGauge score={score.score} />
        <div className="flex-1">
          <div className="flex items-center gap-2 text-[12px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
            <Activity className="h-4 w-4" style={{ color: "var(--kratos-border-live)" }} />
            ORÁCULO
          </div>
          <div className="mt-0.5 text-[10px] kratos-mono uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
            Health Score
          </div>
          <div className="mt-2 text-[10px]" style={{ color: "var(--kratos-text-muted)" }}>
            {new Date(score.timestamp).toLocaleString("pt-BR")}
          </div>
        </div>
      </div>

      {/* Dimensões */}
      {score.dimensions.length > 0 && (
        <section>
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
            Dimensões
          </h3>
          <div className="flex flex-col gap-2.5">
            {score.dimensions.map((dim) => (
              <DimensionBar key={dim.name} dim={dim} />
            ))}
          </div>
        </section>
      )}

      {/* Histórico 7 dias */}
      <section>
        <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
          <TrendingUp className="h-3 w-3" />
          Histórico 7 dias
        </h3>
        <HistoryChart data={history} />
      </section>

      {/* Alertas */}
      {score.alerts.length > 0 && (
        <section>
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
            Alertas ativos ({score.alerts.length})
          </h3>
          <div className="flex flex-col gap-1.5">
            {score.alerts.map((alert, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-md p-2 text-[11px]"
                style={{
                  background: "color-mix(in oklab, var(--kratos-warn) 10%, transparent)",
                  border: "1px solid color-mix(in oklab, var(--kratos-warn) 25%, transparent)",
                }}
              >
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--kratos-warn)" }}
                />
                <span style={{ color: "var(--kratos-text-primary)" }}>{alert}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
