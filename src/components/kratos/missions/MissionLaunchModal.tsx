/**
 * MissionLaunchModal — W18-01
 * Modal para lançar nova missão: request_text + objective + dry_run + preview econômico.
 * Neuro-UX: máximo 7±2 elementos, 1 ação primária proeminente.
 */
import { useState, useCallback, useMemo, useEffect } from "react";
import { Rocket, X, DollarSign, Zap, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMissionLaunch } from "@/hooks/useMissionLaunch";
import { LoadingState } from "@/components/kratos/base/LoadingState";
import { ErrorState } from "@/components/kratos/base/ErrorState";
import type { MissionLaunchInput } from "../../../../api-contract/missions.schema";

interface MissionLaunchModalProps {
  open: boolean;
  onClose: () => void;
  defaultRequestText?: string;
  defaultObjective?: string;
  defaultDryRun?: boolean;
}

const BASE_COST_USD = 0.002;
const COST_PER_STEP_USD = 0.0015;

function estimateCost(requestText: string, dryRun: boolean): number {
  if (dryRun) return 0;
  const words = requestText.trim().split(/\s+/).length;
  const steps = Math.max(1, Math.ceil(words / 30));
  return BASE_COST_USD + steps * COST_PER_STEP_USD;
}

function estimateRoi(requestText: string, dryRun: boolean): number | null {
  if (dryRun) return null;
  const lower = requestText.toLowerCase();
  let score = 0.5;
  if (lower.includes("venda") || lower.includes("collab") || lower.includes("publi")) score += 0.25;
  if (lower.includes("hotel") || lower.includes("restaurante")) score += 0.15;
  if (lower.includes("lead") || lower.includes("prospec")) score += 0.1;
  return Math.min(0.95, Math.round(score * 100) / 100);
}

export function MissionLaunchModal({
  open,
  onClose,
  defaultRequestText = "",
  defaultObjective = "",
  defaultDryRun = true,
}: MissionLaunchModalProps) {
  const [requestText, setRequestText] = useState(defaultRequestText);
  const [objective, setObjective] = useState(defaultObjective);
  const [dryRun, setDryRun] = useState(defaultDryRun);
  const { launch, data, isPending, isError, error } = useMissionLaunch();

  useEffect(() => {
    if (open) {
      setRequestText(defaultRequestText);
      setObjective(defaultObjective);
      setDryRun(defaultDryRun);
    }
  }, [open, defaultRequestText, defaultObjective, defaultDryRun]);

  const cost = useMemo(() => estimateCost(requestText, dryRun), [requestText, dryRun]);
  const roi = useMemo(() => estimateRoi(requestText, dryRun), [requestText, dryRun]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!requestText.trim()) return;
      const payload: MissionLaunchInput = {
        request_text: requestText.trim(),
        objective: objective.trim() || undefined,
        dry_run: dryRun,
      };
      launch(payload);
    },
    [requestText, objective, dryRun, launch],
  );

  const handleClose = useCallback(() => {
    setRequestText(defaultRequestText);
    setObjective(defaultObjective);
    setDryRun(defaultDryRun);
    onClose();
  }, [onClose, defaultRequestText, defaultObjective, defaultDryRun]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh]"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Lançar nova missão"
    >
      <div
        className="w-full max-w-md rounded-xl overflow-hidden shadow-2xl flex flex-col"
        style={{
          background: "var(--kr-glass-strong-bg)",
          border: "1px solid var(--kr-glass-strong-border)",
          backdropFilter: "blur(var(--kr-panel-blur))",
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") handleClose();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid var(--kr-glass-border)" }}>
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4" style={{ color: "var(--kr-aurora)" }} />
            <span className="text-[13px] font-semibold" style={{ color: "var(--kr-text-primary)" }}>
              Nova Missão
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded p-1 transition-colors hover:bg-white/5"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" style={{ color: "var(--kr-text-muted)" }} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 py-4">
          {isError && (
            <ErrorState
              variant="error"
              title="Falha ao lançar"
              description={error?.message ?? "Não foi possível iniciar a missão."}
              hint="Tente novamente ou verifique o backend."
            />
          )}

          {isPending && <LoadingState lines={3} compact />}

          {!isPending && data && (
            <div
              className="flex flex-col gap-2 rounded-lg p-3"
              style={{ background: "color-mix(in oklab, var(--kr-success) 10%, transparent)", border: "1px solid var(--kr-success)" }}
            >
              <div className="flex items-center gap-2">
                <Zap className="h-3.5 w-3.5" style={{ color: "var(--kr-success)" }} />
                <span className="text-[12px] font-medium" style={{ color: "var(--kr-text-primary)" }}>
                  Missão lançada
                </span>
              </div>
              <span className="text-[11px] kratos-mono" style={{ color: "var(--kr-text-secondary)" }}>
                {data.mission_id} · {data.title}
              </span>
              {!data.dry_run && (
                <span className="text-[10px]" style={{ color: "var(--kr-text-muted)" }}>
                  Estimado: US${data.estimated_cost_usd?.toFixed(4) ?? "0.0000"}
                </span>
              )}
            </div>
          )}

          {!isPending && !data && (
            <>
              {/* Request text */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="request-text" className="text-[11px] font-medium" style={{ color: "var(--kr-text-secondary)" }}>
                  O que precisa ser feito?
                </label>
                <textarea
                  id="request-text"
                  value={requestText}
                  onChange={(e) => setRequestText(e.target.value)}
                  placeholder="Ex: Pesquisar hotéis em Natal para collab de agosto..."
                  rows={3}
                  required
                  className="w-full rounded-md border bg-transparent px-3 py-2 text-[12px] outline-none resize-none placeholder:text-[var(--kr-text-muted)]"
                  style={{
                    borderColor: "var(--kr-glass-border)",
                    color: "var(--kr-text-primary)",
                    background: "var(--kr-surface-deep)",
                  }}
                />
              </div>

              {/* Objective */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="objective" className="text-[11px] font-medium" style={{ color: "var(--kr-text-secondary)" }}>
                  Objetivo (opcional)
                </label>
                <input
                  id="objective"
                  type="text"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Ex: Gerar lista de 10 leads qualificados"
                  className="w-full rounded-md border bg-transparent px-3 py-2 text-[12px] outline-none placeholder:text-[var(--kr-text-muted)]"
                  style={{
                    borderColor: "var(--kr-glass-border)",
                    color: "var(--kr-text-primary)",
                    background: "var(--kr-surface-deep)",
                  }}
                />
              </div>

              {/* Dry run toggle */}
              <div className="flex items-center justify-between rounded-md p-2.5"
                style={{ background: "var(--kr-surface-deep)", border: "1px solid var(--kr-glass-border)" }}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-medium" style={{ color: "var(--kr-text-primary)" }}>
                    Dry-run
                  </span>
                  <span className="text-[10px]" style={{ color: "var(--kr-text-muted)" }}>
                    Simular sem executar
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={dryRun}
                  onClick={() => setDryRun((v) => !v)}
                  className={cn(
                    "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none",
                    dryRun ? "bg-primary" : "bg-input",
                  )}
                  style={{
                    background: dryRun ? "var(--kr-aurora)" : "var(--kr-surface-high)",
                  }}
                >
                  <span
                    className={cn(
                      "pointer-events-none block h-4 w-4 rounded-full shadow-lg ring-0 transition-transform",
                      dryRun ? "translate-x-4" : "translate-x-0",
                    )}
                    style={{ background: "var(--kr-text-primary)" }}
                  />
                </button>
              </div>

              {/* Economic preview */}
              {!dryRun && (
                <div
                  className="flex flex-col gap-2 rounded-md p-3"
                  style={{ background: "var(--kr-surface-deep)", border: "1px solid var(--kr-glass-border)" }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="h-3.5 w-3.5" style={{ color: "var(--kr-text-muted)" }} />
                      <span className="text-[11px]" style={{ color: "var(--kr-text-secondary)" }}>
                        Custo estimado
                      </span>
                    </div>
                    <span className="text-[11px] font-medium kratos-mono" style={{ color: "var(--kr-text-primary)" }}>
                      US${cost.toFixed(4)}
                    </span>
                  </div>
                  {roi !== null && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5" style={{ color: "var(--kr-text-muted)" }} />
                        <span className="text-[11px]" style={{ color: "var(--kr-text-secondary)" }}>
                          ROI estimado
                        </span>
                      </div>
                      <span
                        className="text-[11px] font-medium kratos-mono"
                        style={{ color: roi >= 0.7 ? "var(--kr-success)" : roi >= 0.5 ? "var(--kr-warning)" : "var(--kr-danger)" }}
                      >
                        {(roi * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                  {cost > 0.01 && (
                    <div className="flex items-start gap-1.5 mt-1">
                      <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" style={{ color: "var(--kr-warning)" }} />
                      <span className="text-[10px]" style={{ color: "var(--kr-text-muted)" }}>
                        Missões reais consomem tokens. Dry-run para validar antes.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="rounded-md px-3 py-2 text-[11px] font-medium transition-colors hover:bg-white/5 disabled:opacity-50"
              style={{ color: "var(--kr-text-secondary)" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending || !requestText.trim() || Boolean(data)}
              className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[12px] font-semibold transition-colors disabled:opacity-50"
              style={{
                background: dryRun ? "var(--kr-aurora)" : "var(--kr-island-arena)",
                color: "#fff",
              }}
            >
              {isPending ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Lançando...
                </>
              ) : (
                <>
                  <Rocket className="h-3.5 w-3.5" />
                  {dryRun ? "Simular Missão" : "Lançar Missão"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
