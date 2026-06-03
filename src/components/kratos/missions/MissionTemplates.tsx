/**
 * MissionTemplates — W18-04
 * Grid de 5 templates que pré-preenchem o MissionLaunchModal.
 */
import { useCallback } from "react";
import { FileText, BarChart3, Users, Camera, ClipboardList } from "lucide-react";
import { useMissionTemplates } from "@/hooks/useMissionTemplates";
import type { MissionTemplate } from "@/hooks/useMissionTemplates";

interface MissionTemplatesProps {
  onSelect: (template: MissionTemplate) => void;
}

const ICON_MAP: Record<string, typeof FileText> = {
  "pesquisa-mercado": BarChart3,
  "criacao-conteudo": Camera,
  "qualificacao-lead": Users,
  "analise-campanha": BarChart3,
  "relatorio-semanal": ClipboardList,
};

const COLOR_MAP: Record<string, string> = {
  "pesquisa-mercado": "var(--kr-island-observatorio)",
  "criacao-conteudo": "var(--kr-island-agencia)",
  "qualificacao-lead": "var(--kr-island-arena)",
  "analise-campanha": "var(--kr-aurora)",
  "relatorio-semanal": "var(--kr-island-akasha)",
};

export function MissionTemplates({ onSelect }: MissionTemplatesProps) {
  const { templates } = useMissionTemplates();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
      {templates.map((t) => {
        const Icon = ICON_MAP[t.id] ?? FileText;
        const color = COLOR_MAP[t.id] ?? "var(--kr-text-muted)";
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelect(t)}
            className="flex flex-col items-start gap-2.5 rounded-lg p-3 text-left transition-colors hover:bg-white/5"
            style={{
              background: "var(--kr-surface-deep)",
              border: "1px solid var(--kr-glass-border)",
            }}
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-md"
              style={{ background: `color-mix(in oklab, ${color} 15%, transparent)` }}
            >
              <Icon className="h-4 w-4" style={{ color }} />
            </div>
            <div className="min-w-0 w-full">
              <div className="text-[12px] font-medium truncate" style={{ color: "var(--kr-text-primary)" }}>
                {t.title}
              </div>
              <div className="mt-0.5 text-[10px] line-clamp-2" style={{ color: "var(--kr-text-muted)" }}>
                {t.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
