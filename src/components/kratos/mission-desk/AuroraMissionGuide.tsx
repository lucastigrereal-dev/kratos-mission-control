/**
 * AuroraMissionGuide — Classificador rules-based de intenção
 *
 * Sem chamada a LLM. Keywords em português.
 * Retorna: modo, cor, descrição, confiança.
 */
import { useMemo } from "react";
import {
  Wrench,
  Bug,
  PenTool,
  Search,
  RotateCcw,
  Rocket,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import { KratosCard } from "@/components/kratos/ui-primitives/KratosCard";
import { SectionTitle } from "@/components/kratos/ui-primitives/SectionTitle";

export type MissionMode =
  | "STRUCTURE_BUILD"
  | "BUGFIX"
  | "CONTENT"
  | "AUDIT"
  | "RECOVERY"
  | "RELEASE_GATE"
  | "UNKNOWN";

interface ModeMeta {
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

const MODE_MAP: Record<MissionMode, ModeMeta> = {
  STRUCTURE_BUILD: {
    label: "ESTRUTURA",
    description: "Criar, configurar ou escalar arquitetura.",
    icon: Wrench,
    color: "var(--kr-island-project)",
  },
  BUGFIX: {
    label: "CORREÇÃO",
    description: "Resolver erro, bug ou regressão.",
    icon: Bug,
    color: "var(--kratos-critical)",
  },
  CONTENT: {
    label: "CONTEÚDO",
    description: "Gerar post, caption, roteiro ou carrossel.",
    icon: PenTool,
    color: "var(--kr-island-content)",
  },
  AUDIT: {
    label: "AUDITORIA",
    description: "Revisar status, saúde ou métricas.",
    icon: Search,
    color: "var(--kr-island-analytics)",
  },
  RECOVERY: {
    label: "RECUPERAÇÃO",
    description: "Restaurar, fazer rollback ou recuperar dados.",
    icon: RotateCcw,
    color: "var(--kratos-warn)",
  },
  RELEASE_GATE: {
    label: "LANÇAMENTO",
    description: "Deploy, publicar, merge ou tag.",
    icon: Rocket,
    color: "var(--kratos-ok)",
  },
  UNKNOWN: {
    label: "INDEFINIDO",
    description: "Padrão não reconhecido. Especifique mais.",
    icon: HelpCircle,
    color: "var(--kratos-text-muted)",
  },
};

const RULES: { mode: MissionMode; keywords: string[] }[] = [
  {
    mode: "STRUCTURE_BUILD",
    keywords: [
      "estrutura",
      "scaffold",
      "arquitetura",
      "setup",
      "configurar",
      "criar repo",
      "inicializar",
      "bootstrap",
      "template",
      "boilerplate",
      "factory",
      "skill",
    ],
  },
  {
    mode: "BUGFIX",
    keywords: [
      "bug",
      "erro",
      "fix",
      "corrigir",
      "quebrado",
      "falha",
      "crash",
      "exception",
      "timeout",
      "refused",
      "failed",
      "broken",
    ],
  },
  {
    mode: "CONTENT",
    keywords: [
      "conteúdo",
      "post",
      "caption",
      "roteiro",
      "reels",
      "carrossel",
      "instagram",
      "story",
      "feed",
      "copy",
      "texto",
      "legenda",
    ],
  },
  {
    mode: "AUDIT",
    keywords: [
      "auditar",
      "revisar",
      "analisar",
      "status",
      "health",
      "check",
      "verificar",
      "diagnóstico",
      "inspect",
      "monitorar",
      "validar",
    ],
  },
  {
    mode: "RECOVERY",
    keywords: [
      "recuperar",
      "restaurar",
      "backup",
      "rollback",
      "perdeu",
      "deletar",
      "apagar",
      "undo",
      "reverter",
    ],
  },
  {
    mode: "RELEASE_GATE",
    keywords: [
      "deploy",
      "publicar",
      "lançar",
      "release",
      "merge",
      "tag",
      "push",
      "enviar",
      "subir",
      "promover",
    ],
  },
];

function classifyMission(text: string): { mode: MissionMode; confidence: number } {
  const lower = text.toLowerCase();
  let bestMode: MissionMode = "UNKNOWN";
  let bestScore = 0;

  for (const rule of RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMode = rule.mode;
    }
  }

  // Confidence heuristic: score / keywords length ratio
  const rule = RULES.find((r) => r.mode === bestMode);
  const confidence = rule
    ? Math.min(100, Math.round((bestScore / Math.max(1, rule.keywords.length)) * 200))
    : 0;

  return { mode: bestMode, confidence: confidence < 15 ? Math.max(0, confidence) : confidence };
}

interface AuroraMissionGuideProps {
  intent: string;
}

export function AuroraMissionGuide({ intent }: AuroraMissionGuideProps) {
  const result = useMemo(() => classifyMission(intent), [intent]);
  const meta = MODE_MAP[result.mode];
  const Icon = meta.icon;

  if (!intent.trim()) {
    return (
      <KratosCard header={<SectionTitle icon={HelpCircle} title="Aurora Guide" />}>
        <div
          className="rounded-lg px-3 py-6 text-center"
          style={{
            background: "color-mix(in srgb, var(--kratos-surface-3) 40%, transparent)",
            border: "1px solid color-mix(in srgb, var(--kratos-text-muted) 8%, transparent)",
          }}
        >
          <p className="text-[12px]" style={{ color: "var(--kratos-text-secondary)" }}>
            Digite uma missão acima para ver a classificação da Aurora.
          </p>
        </div>
      </KratosCard>
    );
  }

  return (
    <KratosCard
      header={
        <div className="flex items-center justify-between w-full">
          <SectionTitle icon={Icon} title="Aurora Guide" />
          <span
            className="rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
            style={{
              background: `color-mix(in srgb, ${meta.color} 10%, transparent)`,
              color: meta.color,
              border: `1px solid color-mix(in srgb, ${meta.color} 25%, transparent)`,
            }}
          >
            {meta.label}
          </span>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-[12px]" style={{ color: "var(--kratos-text-secondary)" }}>
          {meta.description}
        </p>

        <div className="flex items-center gap-2">
          <div
            className="flex-1 h-1.5 rounded-full overflow-hidden"
            style={{ background: "var(--kratos-surface-3)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${result.confidence}%`,
                background: meta.color,
              }}
            />
          </div>
          <span
            className="text-[10px] kratos-mono uppercase tracking-wider"
            style={{ color: "var(--kratos-text-muted)" }}
          >
            Confiança {result.confidence}%
          </span>
        </div>
      </div>
    </KratosCard>
  );
}
