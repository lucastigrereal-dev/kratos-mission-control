import { Activity, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { GlassPanel } from "@/components/kratos/ui-primitives/GlassPanel";
import { useOmnisHealthScore } from "@/hooks/useOmnisHealthScore";
import type { OmnisHealthDimension } from "../../../../api-contract/omnis-health.schema";

// ── Cor semântica por score ────────────────────────────────────────────────

const COLOR_MAP = {
  green:  { fg: "var(--kr-success)",   bg: "color-mix(in oklab, var(--kr-success)   12%, transparent)", label: "Saudável" },
  yellow: { fg: "var(--kr-warning)",   bg: "color-mix(in oklab, var(--kr-warning)   12%, transparent)", label: "Atenção"  },
  red:    { fg: "var(--kratos-critical)", bg: "color-mix(in oklab, var(--kratos-critical) 12%, transparent)", label: "Crítico" },
} as const;

function deriveColor(score: number): keyof typeof COLOR_MAP {
  if (score >= 80) return "green";
  if (score >= 50) return "yellow";
  return "red";
}

// ── Barra de progresso do score ────────────────────────────────────────────

function ScoreBar({ score, color }: { score: number; color: keyof typeof COLOR_MAP }) {
  const { fg, bg } = COLOR_MAP[color] ?? COLOR_MAP.yellow;
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--kratos-surface-4)" }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${Math.min(100, Math.max(0, score))}%`, background: fg, boxShadow: `0 0 6px ${bg}` }}
        role="progressbar"
        aria-valuenow={Math.round(score)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Health score: ${Math.round(score)}/100`}
      />
    </div>
  );
}

// ── Breakdown de dimensão ──────────────────────────────────────────────────

function DimensionRow({ dim }: { dim: OmnisHealthDimension }) {
  const colorKey = deriveColor(dim.score);
  const { fg } = COLOR_MAP[colorKey] ?? COLOR_MAP.yellow;
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="shrink-0 w-20 truncate" style={{ color: "var(--kratos-text-secondary)" }}>
        {dim.name}
      </span>
      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "var(--kratos-surface-4)" }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(100, Math.max(0, dim.score))}%`, background: fg }}
        />
      </div>
      <span className="kratos-mono shrink-0 w-8 text-right" style={{ color: fg }}>
        {Math.round(dim.score)}
      </span>
    </div>
  );
}

// ── Card principal ───────────────────────────────────────────────────────────

export function HealthScoreCard() {
  const { healthScore, isLoading } = useOmnisHealthScore();
  const [expanded, setExpanded] = useState(false);

  if (isLoading) {
    return (
      <GlassPanel padding="md" className="animate-pulse space-y-2">
        <div className="h-3 w-32 rounded" style={{ background: "var(--kratos-surface-4)" }} />
        <div className="h-6 w-16 rounded" style={{ background: "var(--kratos-surface-4)" }} />
        <div className="h-1.5 w-full rounded" style={{ background: "var(--kratos-surface-4)" }} />
      </GlassPanel>
    );
  }

  if (!healthScore) {
    return (
      <GlassPanel padding="md">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 shrink-0" style={{ color: "var(--kratos-text-muted)" }} />
          <span className="text-[12px]" style={{ color: "var(--kratos-text-muted)" }}>
            Health score indisponível — aguardando OMNIS
          </span>
        </div>
      </GlassPanel>
    );
  }

  const colorKey = deriveColor(healthScore.score);
  const { fg, bg, label } = COLOR_MAP[colorKey] ?? COLOR_MAP.yellow;
  const hasDimensions = healthScore.dimensions && healthScore.dimensions.length > 0;

  return (
    <GlassPanel padding="md" className="space-y-3">
      {/* ── Header ── */}
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 shrink-0" style={{ color: fg }} />
        <span className="text-[12px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
          Health Score OMNIS
        </span>
        <span
          className="ml-auto text-[10px] kratos-mono px-1.5 py-0.5 rounded"
          style={{ background: bg, color: fg }}
        >
          {label}
        </span>
      </div>

      {/* ── Score em destaque ── */}
      <div className="flex items-end gap-1.5">
        <span className="text-[36px] font-black kratos-mono leading-none" style={{ color: fg }}>
          {Math.round(healthScore.score)}
        </span>
        <span className="text-[14px] font-medium mb-1" style={{ color: "var(--kratos-text-muted)" }}>
          /100
        </span>
      </div>

      {/* ── Barra ── */}
      <ScoreBar score={healthScore.score} color={colorKey} />

      {/* ── Breakdown por dimensão ── */}
      {hasDimensions && (
        <div className="space-y-1.5 pt-1" style={{ borderTop: "1px solid var(--kratos-border)" }}>
          {expanded ? (
            <>
              {healthScore.dimensions.map((d) => (
                <DimensionRow key={d.name} dim={d} />
              ))}
              <button
                onClick={() => setExpanded(false)}
                className="flex items-center gap-1 text-[10px] kratos-mono w-full justify-center mt-1"
                style={{ color: "var(--kratos-text-muted)" }}
              >
                <ChevronUp className="h-3 w-3" /> Recolher
              </button>
            </>
          ) : (
            <>
              {healthScore.dimensions.slice(0, 2).map((d) => (
                <DimensionRow key={d.name} dim={d} />
              ))}
              {healthScore.dimensions.length > 2 && (
                <button
                  onClick={() => setExpanded(true)}
                  className="flex items-center gap-1 text-[10px] kratos-mono w-full justify-center mt-1"
                  style={{ color: "var(--kratos-text-muted)" }}
                >
                  <ChevronDown className="h-3 w-3" /> Ver todas ({healthScore.dimensions.length})
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Alerts ── */}
      {healthScore.alerts && healthScore.alerts.length > 0 && (
        <div className="space-y-1 pt-1" style={{ borderTop: "1px solid var(--kratos-border)" }}>
          {healthScore.alerts.map((alert, i) => (
            <div key={i} className="text-[10px]" style={{ color: "var(--kratos-critical)" }}>
              ⚠ {alert}
            </div>
          ))}
        </div>
      )}

      {/* ── Timestamp ── */}
      {healthScore.timestamp && (
        <p className="text-[9px] kratos-mono" style={{ color: "var(--kratos-text-muted)" }}>
          {healthScore.timestamp.slice(0, 16).replace("T", " ")}
        </p>
      )}
    </GlassPanel>
  );
}
