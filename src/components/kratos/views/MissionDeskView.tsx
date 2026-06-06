/**
 * MissionDeskView — View principal da aba Mission Desk
 *
 * Layout: 2 colunas em desktop, 1 em mobile.
 * Esquerda: HeroCommand + PromptPreview
 * Direita: AuroraMissionGuide + QuickActions + TruthStatusPanel
 */
import { useState, useCallback } from "react";
import { SectionHeader } from "@/components/kratos/base/SectionHeader";
import {
  HeroCommand,
  AuroraMissionGuide,
  QuickActions,
  TruthStatusPanel,
  PromptPreview,
  type MissionMode,
} from "@/components/kratos/mission-desk";

function classifyMode(text: string): MissionMode {
  const lower = text.toLowerCase();
  if (
    [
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
    ].some((k) => lower.includes(k))
  )
    return "STRUCTURE_BUILD";
  if (
    [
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
    ].some((k) => lower.includes(k))
  )
    return "BUGFIX";
  if (
    [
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
    ].some((k) => lower.includes(k))
  )
    return "CONTENT";
  if (
    [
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
    ].some((k) => lower.includes(k))
  )
    return "AUDIT";
  if (
    [
      "recuperar",
      "restaurar",
      "backup",
      "rollback",
      "perdeu",
      "deletar",
      "apagar",
      "undo",
      "reverter",
    ].some((k) => lower.includes(k))
  )
    return "RECOVERY";
  if (
    [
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
    ].some((k) => lower.includes(k))
  )
    return "RELEASE_GATE";
  return "UNKNOWN";
}

export function MissionDeskView() {
  const [command, setCommand] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback(() => {
    if (command.trim().length >= 3) {
      setSubmitted(true);
    }
  }, [command]);

  const handleSelectQuickAction = useCallback((cmd: string, execute: boolean) => {
    setCommand(cmd);
    if (execute) {
      setSubmitted(true);
    } else {
      setSubmitted(false);
    }
  }, []);

  const mode = classifyMode(command);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-6 py-8 space-y-8">
      <SectionHeader
        eyebrow="Mission Desk"
        title="Mesa de Decisão"
        description="Uma intenção. Uma classificação. O próximo passo concreto."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coluna esquerda */}
        <div className="space-y-6">
          <HeroCommand value={command} onChange={setCommand} onSubmit={handleSubmit} />

          {submitted && <PromptPreview intent={command} mode={mode} />}
        </div>

        {/* Coluna direita */}
        <div className="space-y-6">
          <AuroraMissionGuide intent={command} />

          <QuickActions onSelect={handleSelectQuickAction} />

          <TruthStatusPanel />
        </div>
      </div>
    </div>
  );
}
