/**
 * PromptPreview — Gera preview do comando para Claude Code
 *
 * Mostra o prompt formatado com contexto da missão.
 * Botão copiar para clipboard.
 */
import { useState } from "react";
import { Code2, Copy, Check } from "lucide-react";
import { KratosCard } from "@/components/kratos/ui-primitives/KratosCard";
import { SectionTitle } from "@/components/kratos/ui-primitives/SectionTitle";
import type { MissionMode } from "./AuroraMissionGuide";

interface PromptPreviewProps {
  intent: string;
  mode: MissionMode;
}

function buildPrompt(intent: string, mode: MissionMode): string {
  const header = `<!-- Contexto: KRATOS Mission Desk | Modo: ${mode} -->`;
  const body = `\nMissão: ${intent}\n\nPróximo passo concreto: \n- [ ] Definir escopo\n- [ ] Executar ação principal\n- [ ] Verificar resultado\n\nRestrições:\n- Não commitar sem aprovação\n- Não push/merge/deploy sem gate humano\n- Sempre verificar build/lint antes de declarar pronto\n`;
  return header + body;
}

export function PromptPreview({ intent, mode }: PromptPreviewProps) {
  const [copied, setCopied] = useState(false);

  if (!intent.trim()) {
    return (
      <KratosCard header={<SectionTitle icon={Code2} title="Claude Code Prompt" />}>
        <div
          className="rounded-lg px-3 py-6 text-center"
          style={{
            background: "color-mix(in srgb, var(--kratos-surface-3) 40%, transparent)",
            border: "1px solid color-mix(in srgb, var(--kratos-text-muted) 8%, transparent)",
          }}
        >
          <p className="text-[12px]" style={{ color: "var(--kratos-text-secondary)" }}>
            Digite uma missão para gerar o prompt do Claude Code.
          </p>
        </div>
      </KratosCard>
    );
  }

  const prompt = buildPrompt(intent, mode);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: ignore
    }
  };

  return (
    <KratosCard
      header={
        <div className="flex items-center justify-between w-full">
          <SectionTitle icon={Code2} title="Claude Code Prompt" />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-medium transition-all hover:opacity-80"
            style={{
              background: "var(--kratos-surface-3)",
              color: copied ? "var(--kratos-ok)" : "var(--kratos-text-secondary)",
              border: "1px solid var(--kratos-border)",
            }}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copiar
              </>
            )}
          </button>
        </div>
      }
    >
      <div
        className="rounded-lg p-3 overflow-x-auto"
        style={{
          background: "color-mix(in srgb, var(--kratos-surface-3) 60%, transparent)",
          border: "1px solid color-mix(in srgb, var(--kratos-text-muted) 8%, transparent)",
        }}
      >
        <pre
          className="text-[10px] whitespace-pre-wrap break-words"
          style={{
            color: "var(--kratos-text-secondary)",
            fontFamily: "var(--kr-font-mono, monospace)",
          }}
        >
          {prompt}
        </pre>
      </div>
    </KratosCard>
  );
}
