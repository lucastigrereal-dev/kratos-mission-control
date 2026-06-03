import { AlertCircle, Clock, RefreshCw, RotateCcw } from "lucide-react";
import { GlassPanel } from "@/components/kratos/ui-primitives/GlassPanel";
import { useRecovery, type RecoveryMission } from "@/hooks/useRecovery";

// ── Helpers ───────────────────────────────────────────────────────────────

function relativeTime(iso: string | null): string {
  if (!iso) return "";
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const min = Math.floor(diff / 60_000);
    if (min < 1) return "agora";
    if (min < 60) return `${min}m atrás`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h atrás`;
    return `${Math.floor(hr / 24)}d atrás`;
  } catch {
    return "";
  }
}

const STATUS_COLOR: Record<string, string> = {
  failed: "var(--kratos-critical)",
  paused: "var(--kr-warning)",
};

// ── Mission Row ───────────────────────────────────────────────────────────

interface MissionRowProps {
  mission: RecoveryMission;
  onResume: (id: string) => void;
  isResuming: boolean;
}

function MissionRow({ mission, onResume, isResuming }: MissionRowProps) {
  const color = STATUS_COLOR[mission.status] ?? "var(--kratos-text-muted)";

  return (
    <div
      className="flex flex-col gap-1.5 py-2.5 px-3 rounded-lg"
      style={{ background: "var(--kratos-bg-card)", border: "1px solid var(--kratos-border)" }}
    >
      {/* Mission ID + status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <AlertCircle className="h-3 w-3 shrink-0" style={{ color }} />
          <span className="text-[10px] kratos-mono font-medium truncate" style={{ color: "var(--kratos-text-muted)" }}>
            {mission.mission_id}
          </span>
        </div>
        <span
          className="text-[9px] kratos-mono shrink-0 rounded px-1 py-0.5"
          style={{
            color,
            background: "var(--kratos-bg-hover)",
            border: `1px solid ${color}`,
            opacity: 0.85,
          }}
        >
          {mission.status}
        </span>
      </div>

      {/* Title */}
      <span
        className="text-[12px] font-medium truncate"
        style={{ color: "var(--kratos-text-primary)" }}
        title={mission.title}
      >
        {mission.title || "—"}
      </span>

      {/* Last step + error */}
      {mission.last_step && (
        <span className="text-[10px] kratos-mono" style={{ color: "var(--kratos-text-muted)" }}>
          Último step: {mission.last_step}
        </span>
      )}
      {mission.error && (
        <span
          className="text-[10px] truncate"
          style={{ color: "var(--kratos-critical)", opacity: 0.8 }}
          title={mission.error}
        >
          Erro: {mission.error}
        </span>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[9px]" style={{ color: "var(--kratos-text-muted)" }}>
          {relativeTime(mission.updated_at)}
          {mission.sector ? ` · ${mission.sector}` : ""}
        </span>
        <button
          onClick={() => onResume(mission.mission_id)}
          disabled={isResuming}
          className="flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium transition-opacity hover:opacity-80 disabled:opacity-40"
          style={{
            background: "var(--kr-info)",
            color: "#fff",
          }}
          aria-label={`Retomar missão ${mission.mission_id} do checkpoint`}
        >
          <RotateCcw className="h-2.5 w-2.5" aria-hidden />
          Retomar do checkpoint
        </button>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────

export function RecoveryPanel() {
  const { missions, isLoading, isError, resume, isResuming } = useRecovery();

  if (isLoading) {
    return (
      <GlassPanel padding="md">
        <p className="text-[11px] font-semibold mb-3 uppercase tracking-wide" style={{ color: "var(--kratos-text-muted)" }}>
          Recovery Panel
        </p>
        <div className="flex items-center justify-center h-16">
          <Clock className="h-4 w-4 animate-spin" style={{ color: "var(--kratos-text-muted)" }} />
          <span className="ml-2 text-[12px]" style={{ color: "var(--kratos-text-muted)" }}>
            Carregando missões…
          </span>
        </div>
      </GlassPanel>
    );
  }

  if (isError) {
    return (
      <GlassPanel padding="md">
        <p className="text-[11px] font-semibold mb-3 uppercase tracking-wide" style={{ color: "var(--kratos-text-muted)" }}>
          Recovery Panel
        </p>
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" style={{ color: "var(--kratos-critical)" }} />
          <span className="text-[12px]" style={{ color: "var(--kratos-text-muted)" }}>
            Erro ao carregar missões
          </span>
        </div>
      </GlassPanel>
    );
  }

  return (
    <GlassPanel padding="md">
      <p className="text-[11px] font-semibold mb-3 uppercase tracking-wide" style={{ color: "var(--kratos-text-muted)" }}>
        Recovery Panel
      </p>
      {missions.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <span className="text-[12px]" style={{ color: "var(--kratos-text-muted)" }}>
            Nenhuma missão para recuperar
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <span className="text-[10px]" style={{ color: "var(--kratos-text-muted)" }}>
            {missions.length} missão{missions.length !== 1 ? "ões" : ""} com falha ou pausada
          </span>
          {missions.map((mission) => (
            <MissionRow
              key={mission.mission_id}
              mission={mission}
              onResume={resume}
              isResuming={isResuming}
            />
          ))}
        </div>
      )}
    </GlassPanel>
  );
}
