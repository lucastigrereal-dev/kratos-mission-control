/**
 * SettingsPage — W7-09
 * 4 configurações do KRATOS cockpit:
 *   1. Modelo LLM padrão (select: ollama-fast / ollama-code / ollama-smart)
 *   2. Budget limit diário USD (input number)
 *   3. Notificações habilitadas (toggle)
 *   4. Theme dark / light (toggle)
 *
 * Estado em useState — sem localStorage (per PRD).
 */

import { useState } from "react";
import { Brain, Bell, Moon, Sun, DollarSign, ChevronDown } from "lucide-react";
import { GlassPanel } from "@/components/kratos/ui-primitives/GlassPanel";

// ── Types ─────────────────────────────────────────────────────────────────────

type LlmModel = "ollama-fast" | "ollama-code" | "ollama-smart";
type Theme = "dark" | "light";

interface KratosSettings {
  llmModel: LlmModel;
  budgetLimitUsd: number;
  notificationsEnabled: boolean;
  theme: Theme;
}

const DEFAULT_SETTINGS: KratosSettings = {
  llmModel: "ollama-fast",
  budgetLimitUsd: 20,
  notificationsEnabled: true,
  theme: "dark",
};

const LLM_OPTIONS: { value: LlmModel; label: string; description: string }[] = [
  { value: "ollama-fast",  label: "ollama-fast",  description: "glm-5.1:cloud — operação geral (~70%)" },
  { value: "ollama-code",  label: "ollama-code",  description: "kimi-k2.6:cloud — código e SDR" },
  { value: "ollama-smart", label: "ollama-smart",  description: "deepseek-v4-pro:cloud — raciocínio profundo" },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function SettingRow({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex items-center justify-between gap-4 py-3"
      style={{ borderBottom: "1px solid var(--kratos-border)" }}
    >
      {children}
    </div>
  );
}

function SettingLabel({
  icon: Icon,
  label,
  description,
}: {
  icon: React.ElementType;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      <Icon className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "var(--kratos-text-muted)" }} />
      <div className="flex flex-col min-w-0">
        <span className="text-[13px] font-medium" style={{ color: "var(--kratos-text-primary)" }}>
          {label}
        </span>
        {description && (
          <span className="text-[11px]" style={{ color: "var(--kratos-text-muted)" }}>
            {description}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Toggle ────────────────────────────────────────────────────────────────────

function Toggle({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors"
      style={{
        background: checked ? "var(--kr-success)" : "var(--kratos-bg-hover)",
        border: "1px solid var(--kratos-border)",
      }}
    >
      <span
        className="inline-block h-3.5 w-3.5 rounded-full transition-transform"
        style={{
          background: "#fff",
          transform: checked ? "translateX(18px)" : "translateX(2px)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }}
      />
    </button>
  );
}

// ── Select ────────────────────────────────────────────────────────────────────

function ModelSelect({
  value,
  onChange,
}: {
  value: LlmModel;
  onChange: (v: LlmModel) => void;
}) {
  return (
    <div className="relative shrink-0">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LlmModel)}
        className="appearance-none rounded-md px-3 py-1.5 pr-7 text-[12px] font-medium kratos-mono cursor-pointer"
        style={{
          background: "var(--kratos-bg-hover)",
          border: "1px solid var(--kratos-border)",
          color: "var(--kratos-text-primary)",
          outline: "none",
        }}
        aria-label="Modelo LLM padrão"
      >
        {LLM_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2"
        style={{ color: "var(--kratos-text-muted)" }}
        aria-hidden
      />
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function SettingsPage() {
  const [settings, setSettings] = useState<KratosSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof KratosSettings>(key: K, value: KratosSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function handleSave() {
    // Estado em memória apenas (per PRD — sem localStorage)
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const selectedModel = LLM_OPTIONS.find((o) => o.value === settings.llmModel);

  return (
    <div className="flex flex-col gap-4 p-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold" style={{ color: "var(--kratos-text-primary)" }}>
          Configurações
        </h2>
        <button
          onClick={handleSave}
          className="rounded-md px-3 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-80"
          style={{
            background: saved ? "var(--kr-success)" : "var(--kr-info)",
            color: "#fff",
          }}
          aria-label="Salvar configurações"
        >
          {saved ? "Salvo!" : "Salvar"}
        </button>
      </div>

      <GlassPanel padding="md">
        {/* 1. Modelo LLM */}
        <SettingRow>
          <SettingLabel
            icon={Brain}
            label="Modelo LLM padrão"
            description={selectedModel?.description}
          />
          <ModelSelect value={settings.llmModel} onChange={(v) => update("llmModel", v)} />
        </SettingRow>

        {/* 2. Budget limit diário */}
        <SettingRow>
          <SettingLabel
            icon={DollarSign}
            label="Budget diário"
            description="Limite de custo em USD por dia"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px]" style={{ color: "var(--kratos-text-muted)" }}>
              USD
            </span>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={settings.budgetLimitUsd}
              onChange={(e) => update("budgetLimitUsd", Math.max(0, Number(e.target.value)))}
              className="w-16 rounded-md px-2 py-1.5 text-[12px] font-medium kratos-mono text-right"
              style={{
                background: "var(--kratos-bg-hover)",
                border: "1px solid var(--kratos-border)",
                color: "var(--kratos-text-primary)",
                outline: "none",
              }}
              aria-label="Budget diário em USD"
            />
          </div>
        </SettingRow>

        {/* 3. Notificações */}
        <SettingRow>
          <SettingLabel
            icon={Bell}
            label="Notificações"
            description="Toasts de eventos e alertas"
          />
          <Toggle
            checked={settings.notificationsEnabled}
            onChange={(v) => update("notificationsEnabled", v)}
            ariaLabel="Habilitar notificações"
          />
        </SettingRow>

        {/* 4. Theme */}
        <div className="flex items-center justify-between gap-4 py-3">
          <SettingLabel
            icon={settings.theme === "dark" ? Moon : Sun}
            label="Tema"
            description={settings.theme === "dark" ? "Modo escuro ativo" : "Modo claro ativo"}
          />
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => update("theme", "light")}
              className="flex items-center gap-1 rounded-l-md px-2.5 py-1.5 text-[11px] font-medium transition-colors"
              style={{
                background:
                  settings.theme === "light"
                    ? "var(--kr-info)"
                    : "var(--kratos-bg-hover)",
                color:
                  settings.theme === "light" ? "#fff" : "var(--kratos-text-muted)",
                border: "1px solid var(--kratos-border)",
                borderRight: "none",
              }}
              aria-pressed={settings.theme === "light"}
            >
              <Sun className="h-3 w-3" aria-hidden /> Light
            </button>
            <button
              onClick={() => update("theme", "dark")}
              className="flex items-center gap-1 rounded-r-md px-2.5 py-1.5 text-[11px] font-medium transition-colors"
              style={{
                background:
                  settings.theme === "dark"
                    ? "var(--kr-info)"
                    : "var(--kratos-bg-hover)",
                color:
                  settings.theme === "dark" ? "#fff" : "var(--kratos-text-muted)",
                border: "1px solid var(--kratos-border)",
              }}
              aria-pressed={settings.theme === "dark"}
            >
              <Moon className="h-3 w-3" aria-hidden /> Dark
            </button>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
