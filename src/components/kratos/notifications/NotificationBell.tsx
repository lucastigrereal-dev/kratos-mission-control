/**
 * NotificationBell — W18-05
 * Notification Center completo com filtros por tipo, lidas/não-lidas e data.
 */
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Bell, CheckCheck, Trash2, Zap, DollarSign, XCircle, AlertTriangle, Filter, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications, type Notification, type NotificationType } from "@/hooks/useNotifications";

// ── Type config ───────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<NotificationType, { Icon: typeof AlertTriangle; color: string; label: string; category: NotificationFilterType }> = {
  health_alert:     { Icon: AlertTriangle, color: "var(--kr-danger)",     label: "Saúde",      category: "alerta" },
  cost_alert:       { Icon: DollarSign,    color: "var(--kr-warning)",    label: "Custo",      category: "alerta" },
  mission_failed:   { Icon: XCircle,       color: "var(--kr-island-arena)", label: "Missão",     category: "missao" },
  approval_needed:  { Icon: Zap,           color: "var(--kr-sky)",        label: "Aprovação",  category: "aprovacao" },
};

type NotificationFilterType = "all" | "alerta" | "missao" | "aprovacao";
type ReadFilterType = "all" | "read" | "unread";

// ── Helpers ────────────────────────────────────────────────────────────────────

function getCategory(type: NotificationType): NotificationFilterType {
  return TYPE_CONFIG[type]?.category ?? "alerta";
}

function filterNotifications(
  notifications: Notification[],
  typeFilter: NotificationFilterType,
  readFilter: ReadFilterType,
): Notification[] {
  return notifications.filter((n) => {
    if (typeFilter !== "all" && getCategory(n.type) !== typeFilter) return false;
    if (readFilter === "read" && !n.read) return false;
    if (readFilter === "unread" && n.read) return false;
    return true;
  });
}

function sortByDateDesc(a: Notification, b: Notification): number {
  return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
}

// ── Notification item ─────────────────────────────────────────────────────────

function NotifItem({ n, onRead }: { n: Notification; onRead: (id: string) => void }) {
  const cfg = TYPE_CONFIG[n.type];
  const Icon = cfg.Icon;
  const ts = new Date(n.timestamp).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <button
      onClick={() => onRead(n.id)}
      className={cn(
        "w-full text-left rounded-lg p-2.5 flex gap-2.5 transition-colors",
        n.read ? "opacity-50" : "hover:bg-white/5",
      )}
    >
      <div
        className="shrink-0 mt-0.5 flex items-center justify-center rounded-md h-6 w-6"
        style={{ background: `color-mix(in oklab, ${cfg.color} 12%, transparent)`, border: `1px solid color-mix(in oklab, ${cfg.color} 20%, transparent)` }}
      >
        <Icon className="h-3 w-3" style={{ color: cfg.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-1">
          <p className="text-[10px] font-bold leading-tight truncate" style={{ color: "var(--kr-text-primary)" }}>
            {n.title}
          </p>
          <span className="text-[9px] shrink-0" style={{ color: "var(--kr-text-muted)" }}>
            {ts}
          </span>
        </div>
        <p className="text-[10px] leading-snug mt-0.5 line-clamp-2" style={{ color: "var(--kr-text-secondary)" }}>
          {n.message}
        </p>
      </div>
      {!n.read && (
        <div className="shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full" style={{ background: cfg.color }} />
      )}
    </button>
  );
}

// ── Filter chips ──────────────────────────────────────────────────────────────

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function FilterChip({ label, active, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors"
      style={{
        background: active ? "var(--kr-aurora)" : "var(--kr-surface-high)",
        color: active ? "#fff" : "var(--kr-text-muted)",
      }}
    >
      {label}
    </button>
  );
}

// ── Bell button ───────────────────────────────────────────────────────────────

interface NotificationBellProps {
  className?: string;
}

export function NotificationBell({ className }: NotificationBellProps) {
  const { notifications, unreadCount, markRead, markAllRead, clear } = useNotifications();
  const [open, setOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<NotificationFilterType>("all");
  const [readFilter, setReadFilter] = useState<ReadFilterType>("all");
  const drawerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => filterNotifications([...notifications].sort(sortByDateDesc), typeFilter, readFilter),
    [notifications, typeFilter, readFilter],
  );

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleClear = useCallback(() => {
    clear();
    setTypeFilter("all");
    setReadFilter("all");
  }, [clear]);

  return (
    <div className={cn("relative", className)} ref={drawerRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex items-center justify-center rounded-lg h-8 w-8 transition-colors hover:bg-white/8"
        aria-label={`Notificações${unreadCount > 0 ? ` (${unreadCount} novas)` : ""}`}
        title="Notificações"
      >
        <Bell
          className="h-4 w-4"
          style={{ color: unreadCount > 0 ? "var(--kr-warning)" : "var(--kr-text-muted)" }}
        />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex items-center justify-center rounded-full text-[8px] font-black min-w-[14px] h-[14px] px-0.5 tabular-nums"
            style={{ background: "var(--kr-danger)", color: "#fff" }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Drawer */}
      {open && (
        <div
          className="absolute right-0 mt-1 z-50 flex flex-col rounded-xl shadow-2xl"
          style={{
            width: 300,
            background: "var(--kr-glass-strong-bg)",
            border: "1px solid var(--kr-glass-strong-border)",
            backdropFilter: "blur(var(--kr-panel-blur))",
            maxHeight: 480,
          }}
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between px-3 py-2.5 border-b"
            style={{ borderColor: "var(--kr-glass-border)" }}>
            <div className="flex items-center gap-2">
              <Bell className="h-3.5 w-3.5" style={{ color: "var(--kr-sky)" }} />
              <span className="text-xs font-bold" style={{ color: "var(--kr-text-primary)" }}>
                Notificações
              </span>
              {unreadCount > 0 && (
                <span className="text-[9px] font-bold tabular-nums rounded-full px-1.5 py-0.5"
                  style={{ background: "color-mix(in oklab, var(--kr-danger) 15%, transparent)", color: "var(--kr-danger)" }}
                >
                  {unreadCount} nova{unreadCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="rounded p-1 transition-colors hover:bg-white/5"
                  title="Marcar todas como lidas"
                >
                  <CheckCheck className="h-3.5 w-3.5" style={{ color: "var(--kr-text-muted)" }} />
                </button>
              )}
              <button
                onClick={handleClear}
                className="rounded p-1 transition-colors hover:bg-white/5"
                title="Limpar tudo"
              >
                <Trash2 className="h-3.5 w-3.5" style={{ color: "var(--kr-text-muted)" }} />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-1.5 px-3 py-2 border-b" style={{ borderColor: "var(--kr-glass-border)" }}>
            <div className="flex items-center gap-1">
              <Filter className="h-3 w-3" style={{ color: "var(--kr-text-muted)" }} />
              <span className="text-[10px] font-medium" style={{ color: "var(--kr-text-muted)" }}>Tipo</span>
              <div className="flex items-center gap-1 ml-auto">
                <FilterChip label="Todas" active={typeFilter === "all"} onClick={() => setTypeFilter("all")} />
                <FilterChip label="Alerta" active={typeFilter === "alerta"} onClick={() => setTypeFilter("alerta")} />
                <FilterChip label="Missão" active={typeFilter === "missao"} onClick={() => setTypeFilter("missao")} />
                <FilterChip label="Aprovação" active={typeFilter === "aprovacao"} onClick={() => setTypeFilter("aprovacao")} />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" style={{ color: "var(--kr-text-muted)" }} />
              <span className="text-[10px] font-medium" style={{ color: "var(--kr-text-muted)" }}>Status</span>
              <div className="flex items-center gap-1 ml-auto">
                <FilterChip label="Todas" active={readFilter === "all"} onClick={() => setReadFilter("all")} />
                <FilterChip label="Lidas" active={readFilter === "read"} onClick={() => setReadFilter("read")} />
                <FilterChip label="Não lidas" active={readFilter === "unread"} onClick={() => setReadFilter("unread")} />
              </div>
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1 p-1.5" style={{ maxHeight: 340 }}>
            {filtered.length === 0 ? (
              <p className="text-center py-8 text-xs" style={{ color: "var(--kr-text-muted)" }}>
                Sem notificações neste filtro
              </p>
            ) : (
              filtered.map((n) => (
                <NotifItem key={n.id} n={n} onRead={markRead} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
