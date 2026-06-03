import { useState, useRef, useEffect } from "react";
import { Bell, CheckCheck, Trash2, Zap, DollarSign, XCircle, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications, type Notification, type NotificationType } from "@/hooks/useNotifications";

// ── Type config ───────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<NotificationType, { Icon: React.ElementType; color: string; label: string }> = {
  health_alert:     { Icon: AlertTriangle, color: "#EF4444", label: "Saúde" },
  cost_alert:       { Icon: DollarSign,    color: "#FACC15", label: "Custo" },
  mission_failed:   { Icon: XCircle,       color: "#F97316", label: "Missão" },
  approval_needed:  { Icon: Zap,           color: "#60A5FA", label: "Aprovação" },
};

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
        style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.color}33` }}
      >
        <Icon className="h-3 w-3" style={{ color: cfg.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-1">
          <p className="text-[10px] font-bold leading-tight truncate" style={{ color: "#E5E7EB" }}>
            {n.title}
          </p>
          <span className="text-[9px] shrink-0" style={{ color: "rgba(255,255,255,0.35)" }}>
            {ts}
          </span>
        </div>
        <p className="text-[10px] leading-snug mt-0.5 line-clamp-2"
          style={{ color: "rgba(255,255,255,0.55)" }}>
          {n.message}
        </p>
      </div>
      {!n.read && (
        <div className="shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full" style={{ background: cfg.color }} />
      )}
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
  const drawerRef = useRef<HTMLDivElement>(null);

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
          style={{ color: unreadCount > 0 ? "#FACC15" : "rgba(255,255,255,0.55)" }}
        />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex items-center justify-center rounded-full text-[8px] font-black min-w-[14px] h-[14px] px-0.5 tabular-nums"
            style={{ background: "#EF4444", color: "#fff" }}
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
            width: 280,
            background: "rgba(4,20,60,0.97)",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(16px)",
            maxHeight: 420,
          }}
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between px-3 py-2.5 border-b"
            style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-2">
              <Bell className="h-3.5 w-3.5" style={{ color: "#60A5FA" }} />
              <span className="text-xs font-bold" style={{ color: "#E5E7EB" }}>
                Notificações
              </span>
              {unreadCount > 0 && (
                <span className="text-[9px] font-bold tabular-nums rounded-full px-1.5 py-0.5"
                  style={{ background: "rgba(239,68,68,0.20)", color: "#EF4444" }}>
                  {unreadCount} nova{unreadCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="rounded p-1 transition-colors hover:bg-white/8"
                  title="Marcar todas como lidas"
                >
                  <CheckCheck className="h-3.5 w-3.5" style={{ color: "rgba(255,255,255,0.45)" }} />
                </button>
              )}
              <button
                onClick={clear}
                className="rounded p-1 transition-colors hover:bg-white/8"
                title="Limpar tudo"
              >
                <Trash2 className="h-3.5 w-3.5" style={{ color: "rgba(255,255,255,0.35)" }} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1 p-1.5" style={{ maxHeight: 340 }}>
            {notifications.length === 0 ? (
              <p className="text-center py-8 text-xs" style={{ color: "rgba(255,255,255,0.30)" }}>
                Sem notificações
              </p>
            ) : (
              notifications.map((n) => (
                <NotifItem key={n.id} n={n} onRead={markRead} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
