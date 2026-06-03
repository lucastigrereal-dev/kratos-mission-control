import { Activity, AlertCircle, CheckCircle2, Clock, ExternalLink, Pause } from "lucide-react";
import { GlassPanel } from "@/components/kratos/ui-primitives/GlassPanel";
import { EmptyState } from "@/components/kratos/ui/EmptyState";
import { FactoryCardSkeleton } from "@/components/kratos/ui/Skeleton";
import { useFactories, type Factory, type FactoryStatus } from "@/hooks/useFactories";

// ── Status config ─────────────────────────────────────────────────────────

const STATUS_CFG: Record<FactoryStatus, { icon: React.ElementType; color: string; label: string }> = {
  running: { icon: Activity,      color: "var(--kr-success)",        label: "Rodando"  },
  active:  { icon: CheckCircle2,  color: "var(--kr-info)",           label: "Ativo"    },
  paused:  { icon: Pause,         color: "var(--kr-warning)",        label: "Pausado"  },
  failed:  { icon: AlertCircle,   color: "var(--kratos-critical)",   label: "Falhou"   },
  idle:    { icon: Clock,         color: "var(--kratos-text-muted)", label: "Ocioso"   },
};

// ── Helpers ───────────────────────────────────────────────────────────────

function relativeTime(iso: string | null): string {
  if (!iso) return "";
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const min = Math.floor(diff / 60_000);
    if (min < 1) return "agora";
    if (min < 60) return `${min}m`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h`;
    return `${Math.floor(hr / 24)}d`;
  } catch {
    return "";
  }
}

// ── Factory Card ──────────────────────────────────────────────────────────

function FactoryCard({ factory }: { factory: Factory }) {
  const cfg = STATUS_CFG[factory.status] ?? STATUS_CFG.idle;
  const Icon = cfg.icon;
  const lastMission = factory.last_missions[0] ?? null;

  return (
    <div
      className="flex flex-col gap-2 rounded-lg p-3"
      style={{
        background: "var(--kratos-bg-card)",
        border: `1px solid var(--kratos-border)`,
        minHeight: 140,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold truncate" style={{ color: "var(--kratos-text-primary)" }}>
          {factory.name}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <Icon className="h-3.5 w-3.5" style={{ color: cfg.color }} aria-hidden />
          <span className="text-[10px] font-medium kratos-mono" style={{ color: cfg.color }}>
            {cfg.label}
          </span>
        </div>
      </div>

      {/* Última missão */}
      <div className="flex-1">
        {lastMission ? (
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px]" style={{ color: "var(--kratos-text-muted)" }}>
              Última missão
            </span>
            <span
              className="text-[11px] truncate"
              style={{ color: "var(--kratos-text-secondary)" }}
              title={lastMission.title}
            >
              {lastMission.title || lastMission.mission_id}
            </span>
            <span className="text-[9px] kratos-mono" style={{ color: "var(--kratos-text-muted)" }}>
              {relativeTime(lastMission.updated_at)} · {lastMission.status}
            </span>
          </div>
        ) : (
          <span className="text-[11px]" style={{ color: "var(--kratos-text-muted)" }}>
            Sem missões
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] kratos-mono" style={{ color: "var(--kratos-text-muted)" }}>
          {factory.total_missions} missão{factory.total_missions !== 1 ? "ões" : ""}
        </span>
        <button
          className="flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium transition-opacity hover:opacity-80"
          style={{
            background: "var(--kratos-bg-hover)",
            color: "var(--kratos-text-secondary)",
            border: "1px solid var(--kratos-border)",
          }}
          aria-label={`Ver missões de ${factory.name}`}
        >
          <ExternalLink className="h-2.5 w-2.5" aria-hidden />
          Ver missões
        </button>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────

export function FactoryCockpit() {
  const { factories, isLoading, isError } = useFactories();

  if (isLoading) {
    return (
      <GlassPanel padding="md">
        <p className="text-[11px] font-semibold mb-3 uppercase tracking-wide" style={{ color: "var(--kratos-text-muted)" }}>
          Multi-Factory Cockpit
        </p>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
          <FactoryCardSkeleton />
          <FactoryCardSkeleton />
          <FactoryCardSkeleton />
        </div>
      </GlassPanel>
    );
  }

  if (isError) {
    return (
      <GlassPanel padding="md">
        <p className="text-[11px] font-semibold mb-3 uppercase tracking-wide" style={{ color: "var(--kratos-text-muted)" }}>
          Multi-Factory Cockpit
        </p>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4" style={{ color: "var(--kratos-critical)" }} />
          <span className="text-[12px]" style={{ color: "var(--kratos-text-muted)" }}>
            Erro ao carregar factories
          </span>
        </div>
      </GlassPanel>
    );
  }

  return (
    <GlassPanel padding="md">
      <p className="text-[11px] font-semibold mb-3 uppercase tracking-wide" style={{ color: "var(--kratos-text-muted)" }}>
        Multi-Factory Cockpit
      </p>
      {factories.length === 0 ? (
        <EmptyState
          title="Nenhuma factory ativa"
          description="Nenhuma factory encontrada no momento."
          action={{ label: "Nova factory", onClick: () => {} }}
        />
      ) : (
        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}
        >
          {factories.map((factory) => (
            <FactoryCard key={factory.id} factory={factory} />
          ))}
        </div>
      )}
    </GlassPanel>
  );
}
