/**
 * LiveMissionMonitor — W18-02
 * Painel de monitoramento em tempo real de uma missão ativa.
 * Steps progress bar + badge animado + score reflection + custo acumulado.
 */
import { useMemo } from "react";
import { Activity, DollarSign, Zap, PauseCircle, CheckCircle, XCircle, Clock, SkipForward } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMissionProgress } from "@/hooks/useMissionProgress";
import { LoadingState } from "@/components/kratos/base/LoadingState";
import { ErrorState } from "@/components/kratos/base/ErrorState";
import type { MissionProgressStep } from "../../../../api-contract/missions.schema";

interface LiveMissionMonitorProps {
  missionId: string | null;
}

const STATUS_META: Record<
  MissionProgressStep["status"],
  { icon: typeof CheckCircle; color: string; label: string }
> = {
  done:    { icon: CheckCircle, color: "var(--kr-success)",       label: "Concluído" },
  failed:  { icon: XCircle,     color: "var(--kr-danger)",       label: "Falhou"    },
  running: { icon: Activity,    color: "var(--kr-aurora)",       label: "Rodando"   },
  pending: { icon: Clock,       color: "var(--kr-text-muted)",   label: "Pendente" },
  skipped: { icon: SkipForward, color: "var(--kr-text-muted)",   label: "Pulado"  },
};

const MISSION_STATUS_META: Record<string, { color: string; label: string; animate: boolean }> = {
  running:  { color: "var(--kr-aurora)",   label: "Rodando",  animate: true },
  paused:   { color: "var(--kr-warning)",  label: "Pausada",  animate: false },
  draft:    { color: "var(--kr-text-muted)", label: "Rascunho", animate: false },
  completed:{ color: "var(--kr-success)",  label: "Concluída",animate: false },
  failed:   { color: "var(--kr-danger)",   label: "Falhou",   animate: false },
  cancelled:{ color: "var(--kr-text-muted)", label: "Cancelada",animate: false },
};

function StepBar({ step, index }: { step: MissionProgressStep; index: number }) {
  const meta = STATUS_META[step.status];
  const Icon = meta.icon;

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-center gap-0.5">
        <div
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-full shrink-0",
            step.status === "running" && "animate-pulse",
          )}
          style={{
            background: step.status === "done" ? "var(--kr-success)" : step.status === "running" ? "var(--kr-aurora)" : "var(--kr-surface-high)",
            color: step.status === "pending" || step.status === "skipped" ? "var(--kr-text-muted)" : "#fff",
          }}
        >
          <Icon className="h-3 w-3" />
        </div>
        {index !== 0 && (
          <div className="w-px flex-1" style={{ background: "var(--kr-surface-high)" }} />
        )}
      </div>
      <div className="min-w-0 flex-1 pb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium" style={{ color: "var(--kr-text-primary)" }}>
            {step.label}
          </span>
          <span className="text-[10px] kratos-mono" style={{ color: meta.color }}>
            {meta.label}
          </span>
        </div>
        <div className="mt-1 h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--kr-surface-high)" }}>
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${step.progress_pct}%`,
              background: step.status === "failed" ? "var(--kr-danger)" : "var(--kr-aurora)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function LiveMissionMonitor({ missionId }: LiveMissionMonitorProps) {
  const { progress, isLoading, isError } = useMissionProgress(missionId);

  const statusMeta = useMemo(() => {
    if (!progress) return null;
    return MISSION_STATUS_META[progress.status] ?? { color: "var(--kr-text-muted)", label: progress.status, animate: false };
  }, [progress]);

  if (!missionId) {
    return (
      <div className="flex items-center justify-center py-8 text-[11px]" style={{ color: "var(--kr-text-muted)" }}>
        Selecione uma missão para monitorar
      </div>
    );
  }

  if (isLoading) return <LoadingState lines={4} compact />;

  if (isError || !progress) {
    return (
      <ErrorState
        variant="external_unavailable"
        title="Monitor indisponível"
        description={`GET /missions/${missionId}/progress — backend não respondeu`}
        hint="Verifique se a missão existe e o backend está ativo."
      />
    );
  }

  const totalSteps = progress.steps.length;
  const doneSteps = progress.steps.filter((s) => s.status === "done").length;

  return (
    <div className="flex flex-col gap-4">
      {/* Header: status badge + cost + score */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
              statusMeta?.animate && "animate-pulse",
            )}
            style={{
              background: `color-mix(in oklab, ${statusMeta?.color ?? "var(--kr-text-muted)"} 15%, transparent)`,
              color: statusMeta?.color ?? "var(--kr-text-muted)",
              border: `1px solid color-mix(in oklab, ${statusMeta?.color ?? "var(--kr-text-muted)"} 25%, transparent)`,
            }}
          >
            {progress.status === "running" && <Activity className="h-3 w-3" />}
            {progress.status === "paused" && <PauseCircle className="h-3 w-3" />}
            {statusMeta?.label ?? progress.status}
          </div>
          <span className="text-[10px] kratos-mono" style={{ color: "var(--kr-text-muted)" }}>
            {doneSteps}/{totalSteps} steps
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <DollarSign className="h-3 w-3" style={{ color: "var(--kr-text-muted)" }} />
            <span className="text-[10px] kratos-mono" style={{ color: "var(--kr-text-secondary)" }}>
              ${progress.cumulative_cost_usd.toFixed(4)}
            </span>
          </div>
          {progress.score_reflection !== undefined && (
            <div className="flex items-center gap-1">
              <Zap className="h-3 w-3" style={{ color: "var(--kr-gold)" }} />
              <span className="text-[10px] font-medium kratos-mono" style={{ color: "var(--kr-gold)" }}>
                {(progress.score_reflection * 100).toFixed(0)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Steps */}
      <div className="flex flex-col">
        {[...progress.steps].reverse().map((step, idx, arr) => (
          <StepBar key={step.step_id} step={step} index={arr.length - 1 - idx} />
        ))}
      </div>

      {/* Footer meta */}
      <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--kr-text-muted)" }}>
        <span className="kratos-mono">
          {progress.mission_id}
        </span>
        <span>
          Atualizado {new Date(progress.updated_at ?? Date.now()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      </div>
    </div>
  );
}
