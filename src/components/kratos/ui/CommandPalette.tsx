import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import {
  Rocket,
  Factory,
  Activity,
  Crosshair,
  Search,
  Command,
  CrosshairIcon,
  Zap,
} from "lucide-react";
import { useMissions } from "@/hooks/useMissions";

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { missions, isLoading: missionsLoading } = useMissions(20);

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: "new-mission",
        label: "Nova missão",
        description: "Iniciar uma nova missão no OMNIS",
        icon: <Rocket className="h-4 w-4" />,
        shortcut: "Ctrl+M",
        action: () => {
          window.dispatchEvent(new CustomEvent("kratos:open-mission-launch"));
          onClose();
        },
      },
      {
        id: "open-factory",
        label: "Abrir Factory",
        description: "Ir para o cockpit de factories",
        icon: <Factory className="h-4 w-4" />,
        shortcut: "Ctrl+F",
        action: () => {
          navigate({ to: "/ilhas/$islandId", params: { islandId: "omnis" } });
          onClose();
        },
      },
      {
        id: "go-mission",
        label: "Ir para missão por ID",
        description: "Navegar diretamente para uma missão",
        icon: <Crosshair className="h-4 w-4" />,
        action: () => {
          const id = prompt("ID da missão:");
          if (id) {
            navigate({ to: "/agora", search: { mission: id } });
            onClose();
          }
        },
      },
      {
        id: "health-score",
        label: "Ver Health Score",
        description: "Abrir dashboard de saúde do OMNIS",
        icon: <Activity className="h-4 w-4" />,
        shortcut: "Ctrl+H",
        action: () => {
          navigate({ to: "/sistema" });
          onClose();
        },
      },
      {
        id: "home",
        label: "Visão Geral",
        description: "Ir para o mapa mundi",
        icon: <Command className="h-4 w-4" />,
        action: () => {
          navigate({ to: "/" });
          onClose();
        },
      },
      // W18-03: Missões passadas como comandos dinâmicos
      ...missions.map((m) => ({
        id: `mission-${m.mission_id}`,
        label: m.title,
        description: `${m.sector} · ${m.status}`,
        icon: <CrosshairIcon className="h-4 w-4" />,
        action: () => {
          navigate({ to: "/agora", search: { mission: m.mission_id } });
          onClose();
        },
      })),
    ],
    [navigate, onClose, missions],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.description?.toLowerCase().includes(q) ?? false),
    );
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex((prev) => Math.min(prev, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        filtered[selectedIndex]?.action();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    },
    [filtered, selectedIndex, onClose],
  );

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>("[data-selected='true']");
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center pt-[20vh]"
      style={{ background: "rgba(0,0,0,0.50)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-lg rounded-xl overflow-hidden shadow-2xl flex flex-col"
        style={{
          background: "var(--kratos-surface-2, #0B1A3A)",
          border: "1px solid var(--kratos-border, rgba(255,255,255,0.10))",
        }}
        onKeyDown={handleKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid var(--kratos-border)" }}>
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--kratos-text-muted)" }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar comando ou missão..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--kratos-text-muted)]"
            style={{ color: "var(--kratos-text-primary)" }}
            aria-label="Buscar comando"
          />
          {query && (
            <span className="text-[10px] kratos-mono px-1.5 py-0.5 rounded" style={{ background: "var(--kratos-surface-4)", color: "var(--kratos-text-muted)" }}>
              ESC para fechar
            </span>
          )}
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[40vh] overflow-y-auto py-1">
          {missionsLoading && filtered.length === 0 && (
            <div className="px-4 py-6 text-center text-sm" style={{ color: "var(--kratos-text-muted)" }}>
              Carregando missões...
            </div>
          )}
          {filtered.length === 0 && !missionsLoading && (
            <div className="px-4 py-6 text-center text-sm" style={{ color: "var(--kratos-text-muted)" }}>
              Nenhum comando encontrado
            </div>
          )}
          {filtered.map((cmd, idx) => {
            const selected = idx === selectedIndex;
            return (
              <button
                key={cmd.id}
                type="button"
                data-selected={selected}
                onClick={() => cmd.action()}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                  selected && "bg-white/5",
                )}
                style={{
                  background: selected ? "rgba(255,255,255,0.06)" : "transparent",
                }}
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: "var(--kratos-surface-4)", color: "var(--kratos-text-secondary)" }}
                >
                  {cmd.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium" style={{ color: "var(--kratos-text-primary)" }}>
                    {cmd.label}
                  </div>
                  {cmd.description && (
                    <div className="text-[11px]" style={{ color: "var(--kratos-text-muted)" }}>
                      {cmd.description}
                    </div>
                  )}
                </div>
                {cmd.shortcut && (
                  <span
                    className="text-[10px] kratos-mono px-1.5 py-0.5 rounded shrink-0"
                    style={{ background: "var(--kratos-surface-4)", color: "var(--kratos-text-muted)" }}
                  >
                    {cmd.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer hints */}
        <div
          className="flex items-center justify-between px-4 py-2 text-[10px]"
          style={{
            color: "var(--kratos-text-muted)",
            borderTop: "1px solid var(--kratos-border)",
            background: "var(--kratos-surface-3)",
          }}
        >
          <span className="flex items-center gap-2">
            <span>↑↓ navegar</span>
            <span>·</span>
            <span>↵ selecionar</span>
          </span>
          <span className="flex items-center gap-1">
            <Zap className="h-3 w-3" />
            {missions.length} missões
          </span>
        </div>
      </div>
    </div>
  );
}
