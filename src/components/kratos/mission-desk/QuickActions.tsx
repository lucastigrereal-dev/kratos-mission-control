/**
 * QuickActions — Botões de ação rápida que preenchem o campo de comando
 *
 * Shift+click = preenche sem executar
 * Click normal = preenche + classifica
 */
import { Zap, Wrench, Bug, PenTool, Search, RotateCcw } from "lucide-react";
import { KratosCard } from "@/components/kratos/ui-primitives/KratosCard";
import { SectionTitle } from "@/components/kratos/ui-primitives/SectionTitle";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  command: string;
  color: string;
}

const ACTIONS: QuickAction[] = [
  {
    id: "audit",
    label: "Auditar serviços",
    icon: Search,
    command: "Auditar status de todos os serviços do KRATOS e OMNIS",
    color: "var(--kr-island-analytics)",
  },
  {
    id: "structure",
    label: "Nova estrutura",
    icon: Wrench,
    command: "Criar scaffold de nova skill para o OMNIS",
    color: "var(--kr-island-project)",
  },
  {
    id: "bugfix",
    label: "Corrigir bug",
    icon: Bug,
    command: "Investigar e corrigir bug no pipeline de missões",
    color: "var(--kratos-critical)",
  },
  {
    id: "content",
    label: "Gerar conteúdo",
    icon: PenTool,
    command: "Gerar roteiro de Reels para o perfil @lucastigrereal",
    color: "var(--kr-island-content)",
  },
  {
    id: "recovery",
    label: "Recuperar estado",
    icon: RotateCcw,
    command: "Restaurar último checkpoint válido do sistema",
    color: "var(--kratos-warn)",
  },
];

interface QuickActionsProps {
  onSelect: (command: string, execute: boolean) => void;
}

export function QuickActions({ onSelect }: QuickActionsProps) {
  return (
    <KratosCard header={<SectionTitle icon={Zap} title="Ações Rápidas" />}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={(e) => onSelect(action.command, !e.shiftKey)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[11px] font-medium transition-all text-left hover:opacity-90 kratos-focus-ring"
              style={{
                background: `color-mix(in srgb, ${action.color} 8%, var(--kratos-surface-3) 60%)`,
                color: "var(--kratos-text-primary)",
                border: `1px solid color-mix(in srgb, ${action.color} 20%, transparent)`,
              }}
              title={`${action.label} • Shift+click para preencher sem classificar`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: action.color }} />
              <span className="truncate">{action.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[9px] mt-2" style={{ color: "var(--kratos-text-muted)" }}>
        Shift+click preenche sem classificar • Click normal preenche e classifica
      </p>
    </KratosCard>
  );
}
