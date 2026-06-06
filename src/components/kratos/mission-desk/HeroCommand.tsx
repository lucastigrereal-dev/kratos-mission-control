/**
 * HeroCommand — Campo de comando central da Mission Desk
 *
 * Design: desktop-first, textarea multiline, Ctrl+Enter para classificar
 * Placeholder rotativo para TDAH-first discovery
 */
import { useRef, useState, useEffect, type KeyboardEvent } from "react";
import { Terminal, Sparkles } from "lucide-react";
import { KratosCard } from "@/components/kratos/ui-primitives/KratosCard";
import { SectionTitle } from "@/components/kratos/ui-primitives/SectionTitle";

const PLACEHOLDERS = [
  "Descreva uma missão… ex: Auditar KRATOS",
  "Ex: Criar scaffold de nova skill",
  "Ex: Corrigir bug no pipeline",
  "Ex: Gerar conteúdo para Instagram",
  "Ex: Revisar status dos serviços",
];

interface HeroCommandProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export function HeroCommand({ value, onChange, onSubmit, disabled }: HeroCommandProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  // Rotating placeholder (TDAH-first: variação visual leve)
  useEffect(() => {
    const id = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % PLACEHOLDERS.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSubmit();
    }
    if (e.key === "Escape") {
      textareaRef.current?.blur();
    }
  }

  return (
    <KratosCard
      header={
        <div className="flex items-center justify-between w-full">
          <SectionTitle icon={Terminal} title="Mission Desk" />
          <span
            className="rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider"
            style={{
              background: "color-mix(in srgb, var(--kr-island-mission) 10%, transparent)",
              color: "var(--kr-island-mission)",
              border: "1px solid color-mix(in srgb, var(--kr-island-mission) 25%, transparent)",
            }}
          >
            MODO DESK
          </span>
        </div>
      }
    >
      <div className="space-y-3">
        <div
          className="rounded-xl p-3"
          style={{
            background: "color-mix(in srgb, var(--kratos-surface-3) 80%, transparent)",
            border: `1px solid color-mix(in srgb, var(--kr-island-mission) 15%, var(--kratos-text-muted) 8%)`,
          }}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={PLACEHOLDERS[placeholderIndex]}
            rows={4}
            disabled={disabled}
            className="w-full bg-transparent text-[13px] outline-none resize-none placeholder:text-[13px]"
            style={{ color: "var(--kratos-text-primary)" }}
            aria-label="Comando de missão"
            spellCheck={false}
          />
          <div className="flex items-center justify-between mt-1">
            <p className="text-[9px]" style={{ color: "var(--kratos-text-muted)" }}>
              Ctrl+Enter para classificar • Esc para sair do foco
            </p>
            <button
              type="button"
              onClick={onSubmit}
              disabled={disabled || value.trim().length < 3}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-all disabled:opacity-40"
              style={{
                background: `color-mix(in srgb, var(--kr-island-mission) 15%, transparent)`,
                color: "var(--kr-island-mission)",
                border: `1px solid color-mix(in srgb, var(--kr-island-mission) 25%, transparent)`,
              }}
            >
              <Sparkles className="h-3 w-3" aria-hidden />
              Classificar
            </button>
          </div>
        </div>
      </div>
    </KratosCard>
  );
}
