/**
 * TruthStatusPanel — Status real dos serviços via useLiveStatus
 *
 * Reusa hooks e componentes existentes do KRATOS.
 * Mostra: estado geral, lista de serviços, última atualização.
 */
import { useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { KratosCard } from "@/components/kratos/ui-primitives/KratosCard";
import { SectionTitle } from "@/components/kratos/ui-primitives/SectionTitle";
import { LiveStatusIndicator } from "@/components/kratos/base/LiveStatusIndicator";
import { StatusDot } from "@/components/kratos/base/StatusDot";
import { useLiveStatus } from "@/hooks/useLiveStatus";
import type { LiveState } from "@/components/kratos/base/LiveStatusIndicator";

interface TruthStatusPanelProps {
  checkpointCount?: number;
}

export function TruthStatusPanel({ checkpointCount = 0 }: TruthStatusPanelProps) {
  const [manualRefresh, setManualRefresh] = useState(0);
  // useLiveStatus expects a number arg (checkpointCount)
  const live = useLiveStatus(checkpointCount);

  // Force re-render to trigger refresh ( TanStack Query refetch is automatic via staleTime )
  const handleRefresh = () => {
    setManualRefresh((n) => n + 1);
  };

  // Derive a clean LiveState from sourceType
  const derivedState: LiveState = live.isLoading
    ? "loading"
    : live.isSSEDeadState
      ? "offline"
      : live.sourceType === "live"
        ? "live"
        : live.sourceType === "stale"
          ? "cached"
          : live.sourceType === "error"
            ? "error"
            : "fallback";

  return (
    <KratosCard
      header={
        <div className="flex items-center justify-between w-full">
          <SectionTitle icon={Activity} title="Truth Status" />
          <div className="flex items-center gap-2">
            <LiveStatusIndicator state={derivedState} lastUpdate={live.lastUpdate} />
            <button
              type="button"
              onClick={handleRefresh}
              className="p-1 rounded-md transition-opacity hover:opacity-70"
              style={{ color: "var(--kratos-text-muted)" }}
              title="Atualizar status"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        {live.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-6 rounded animate-pulse"
                style={{ background: "var(--kratos-surface-3)" }}
              />
            ))}
          </div>
        ) : live.systems.length === 0 ? (
          <p className="text-[12px]" style={{ color: "var(--kratos-text-secondary)" }}>
            Nenhum serviço monitorado no momento.
          </p>
        ) : (
          <ul className="space-y-2">
            {live.systems.map((s, i) => (
              <li
                key={`${s.name}-${i}`}
                className="flex items-center justify-between rounded-md px-2.5 py-2"
                style={{
                  background: "color-mix(in srgb, var(--kratos-surface-3) 40%, transparent)",
                }}
              >
                <div className="flex items-center gap-2">
                  <StatusDot severity={s.severity} size="sm" />
                  <span
                    className="text-[11px] font-medium"
                    style={{ color: "var(--kratos-text-primary)" }}
                  >
                    {s.name}
                  </span>
                </div>
                {s.hint && (
                  <span
                    className="text-[10px] kratos-mono"
                    style={{ color: "var(--kratos-text-muted)" }}
                  >
                    {s.hint}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div
          className="flex items-center justify-between pt-2"
          style={{ borderTop: "1px solid var(--kratos-border)" }}
        >
          <span className="text-[9px]" style={{ color: "var(--kratos-text-muted)" }}>
            SSE: {live.isSSEConnected ? "conectado" : "desconectado"}
            {live.isSSEDeadState && " (modo manutenção)"}
          </span>
          <span className="text-[9px]" style={{ color: "var(--kratos-text-muted)" }}>
            {live.systems.length} sistemas
          </span>
        </div>
      </div>
    </KratosCard>
  );
}
