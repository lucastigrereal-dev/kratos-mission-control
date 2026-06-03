/**
 * MissionDetail — W7-05
 * Exibe steps, event_log timeline, todo.md e custo total de uma missão.
 * Dados via GET /missions/{id}/detail → OMNIS :8765 (proxiado pelo KRATOS :5100).
 */
import { CheckCircle, XCircle, Clock, Loader2, SkipForward, AlertTriangle, DollarSign, FileText } from "lucide-react";
import { useMissionDetail } from "../../../hooks/useMissionDetail";
import { LoadingState } from "../base/LoadingState";
import { ErrorState } from "../base/ErrorState";
import type { MissionStep, MissionEvent } from "../../../../api-contract/missions.schema";

// ── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_META: Record<
  MissionStep["status"],
  { icon: typeof CheckCircle; color: string; label: string }
> = {
  done:    { icon: CheckCircle, color: "var(--kratos-ok)",       label: "Concluído" },
  failed:  { icon: XCircle,     color: "var(--kratos-critical)", label: "Falhou"    },
  running: { icon: Loader2,     color: "var(--kratos-warn)",     label: "Rodando"   },
  pending: { icon: Clock,       color: "var(--kratos-text-muted)", label: "Pendente" },
  skipped: { icon: SkipForward, color: "var(--kratos-text-muted)", label: "Pulado"  },
};

function fmtDuration(ms?: number): string {
  if (!ms) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function fmtTs(ts?: string | null): string {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch {
    return ts;
  }
}

// ── StepRow ──────────────────────────────────────────────────────────────────

function StepRow({ step }: { step: MissionStep }) {
  const meta = STATUS_META[step.status];
  const Icon = meta.icon;

  return (
    <div
      className="flex gap-3 rounded-md p-2.5"
      style={{ background: "var(--kratos-surface-2)" }}
    >
      <div className="mt-0.5 shrink-0">
        <Icon
          className={`h-4 w-4 ${step.status === "running" ? "animate-spin" : ""}`}
          style={{ color: meta.color }}
          aria-label={meta.label}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium" style={{ color: "var(--kratos-text-primary)" }}>
            {step.label}
          </span>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] kratos-mono uppercase"
            style={{ background: "var(--kratos-surface-3)", color: "var(--kratos-text-muted)" }}
          >
            {step.step_id}
          </span>
          <span className="ml-auto text-[10px]" style={{ color: "var(--kratos-text-muted)" }}>
            {fmtDuration(step.duration_ms)}
          </span>
        </div>
        {step.command && (
          <div className="mt-0.5 truncate text-[10px] kratos-mono" style={{ color: "var(--kratos-text-secondary)" }}>
            {step.command}
          </div>
        )}
        {step.output && (
          <pre
            className="mt-1.5 max-h-24 overflow-auto rounded p-2 text-[10px] kratos-mono whitespace-pre-wrap"
            style={{ background: "var(--kratos-surface-3)", color: "var(--kratos-text-secondary)" }}
          >
            {step.output}
          </pre>
        )}
        {step.notes && (
          <div className="mt-1 text-[10px] italic" style={{ color: "var(--kratos-text-muted)" }}>
            {step.notes}
          </div>
        )}
      </div>
    </div>
  );
}

// ── EventRow (timeline) ───────────────────────────────────────────────────────

function EventRow({ event, index }: { event: MissionEvent; index: number }) {
  const isError = event.event_type.includes("error") || event.event_type.includes("fail");

  return (
    <div className="flex gap-3">
      {/* timeline line */}
      <div className="flex flex-col items-center">
        <div
          className="h-2 w-2 rounded-full shrink-0 mt-1"
          style={{ background: isError ? "var(--kratos-critical)" : "var(--kratos-border-live)" }}
        />
        {index !== 0 && (
          <div className="w-px flex-1 mt-1" style={{ background: "var(--kratos-border)" }} />
        )}
      </div>
      <div className="pb-3 min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className="text-[11px] font-medium kratos-mono"
            style={{ color: isError ? "var(--kratos-critical)" : "var(--kratos-text-primary)" }}
          >
            {event.event_type}
          </span>
          <span className="text-[10px]" style={{ color: "var(--kratos-text-muted)" }}>
            {fmtTs(event.timestamp)}
          </span>
          {event.cumulative_cost_usd !== undefined && (
            <span className="ml-auto text-[10px] kratos-mono" style={{ color: "var(--kratos-text-muted)" }}>
              ${event.cumulative_cost_usd.toFixed(4)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface MissionDetailProps {
  missionId: string | null;
}

export function MissionDetail({ missionId }: MissionDetailProps) {
  const { detail, isLoading, isError } = useMissionDetail(missionId);

  if (!missionId) {
    return (
      <div className="flex items-center justify-center py-10 text-[12px]" style={{ color: "var(--kratos-text-muted)" }}>
        Selecione uma missão para ver os detalhes
      </div>
    );
  }

  if (isLoading) return <LoadingState lines={5} />;
  if (isError || !detail) {
    return (
      <ErrorState
        variant="external_unavailable"
        title="Missão não encontrada"
        description={`GET /missions/${missionId}/detail — OMNIS não respondeu`}
        hint="verifique se omnis-core está em :8765"
      />
    );
  }

  const totalCostBrl = detail.cumulative_cost_usd * 5.8; // rough BRL conversion

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <h2 className="text-[14px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
          {detail.title}
        </h2>
        <div className="mt-1 flex items-center gap-3 text-[11px]" style={{ color: "var(--kratos-text-muted)" }}>
          <span className="kratos-mono uppercase">{detail.mission_id}</span>
          <span>•</span>
          <span>{detail.sector}</span>
          {detail.dry_run && (
            <>
              <span>•</span>
              <span className="text-amber-400">DRY-RUN</span>
            </>
          )}
        </div>
        {detail.objective && (
          <p className="mt-1.5 text-[11px]" style={{ color: "var(--kratos-text-secondary)" }}>
            {detail.objective}
          </p>
        )}
      </div>

      {/* Custo total */}
      <div
        className="flex items-center gap-2 rounded-md p-2.5"
        style={{ background: "var(--kratos-surface-2)" }}
      >
        <DollarSign className="h-3.5 w-3.5" style={{ color: "var(--kratos-text-muted)" }} />
        <span className="text-[11px]" style={{ color: "var(--kratos-text-secondary)" }}>
          Custo total:
        </span>
        <span className="kratos-mono text-[11px] font-medium" style={{ color: "var(--kratos-text-primary)" }}>
          US${detail.cumulative_cost_usd.toFixed(4)}
        </span>
        <span className="text-[10px]" style={{ color: "var(--kratos-text-muted)" }}>
          ≈ R${totalCostBrl.toFixed(2)}
        </span>
      </div>

      {/* Blockers / Warnings */}
      {detail.blockers.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {detail.blockers.map((b, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-md p-2 text-[11px]"
              style={{ background: "color-mix(in oklab, var(--kratos-critical) 10%, transparent)", border: "1px solid var(--kratos-border-off-focus)" }}
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--kratos-critical)" }} />
              <span style={{ color: "var(--kratos-text-primary)" }}>{b}</span>
            </div>
          ))}
        </div>
      )}

      {/* Steps */}
      {detail.steps.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
            Steps ({detail.steps.length})
          </h3>
          <div className="flex flex-col gap-1.5">
            {detail.steps.map((step) => (
              <StepRow key={step.step_id} step={step} />
            ))}
          </div>
        </section>
      )}

      {/* Event log timeline */}
      {detail.event_log.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
            Event Log ({detail.event_log.length})
          </h3>
          <div className="flex flex-col">
            {[...detail.event_log].reverse().map((ev, i) => (
              <EventRow key={i} event={ev} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* todo.md */}
      {detail.todo_md && (
        <section>
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--kratos-text-muted)" }}>
            <FileText className="h-3.5 w-3.5" />
            Todo
          </h3>
          <pre
            className="max-h-64 overflow-auto rounded-md p-3 text-[11px] whitespace-pre-wrap kratos-mono"
            style={{ background: "var(--kratos-surface-2)", color: "var(--kratos-text-secondary)" }}
          >
            {detail.todo_md}
          </pre>
        </section>
      )}
    </div>
  );
}
