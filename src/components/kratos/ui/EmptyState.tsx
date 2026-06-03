import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: { label: string; onClick: () => void };
  compact?: boolean;
  className?: string;
};

export function EmptyState({
  title = "Sem dados",
  description = "Nada para exibir agora.",
  icon,
  action,
  compact = false,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-6" : "py-10",
        className,
      )}
      style={{ color: "var(--kratos-text-secondary)" }}
    >
      <div
        className="mb-3 flex h-9 w-9 items-center justify-center rounded-full"
        style={{
          background: "var(--kratos-surface-3)",
          color: "var(--kratos-text-muted)",
        }}
      >
        {icon ?? <Inbox className="h-4 w-4" />}
      </div>
      <div
        className="text-[13px] font-medium"
        style={{ color: "var(--kratos-text-primary)" }}
      >
        {title}
      </div>
      <div className="mt-1 max-w-[24ch] text-[11px]" style={{ color: "var(--kratos-text-muted)" }}>
        {description}
      </div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-3 rounded-md px-3 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-80"
          style={{
            background: "var(--kratos-surface-4)",
            color: "var(--kratos-text-primary)",
            border: "1px solid var(--kratos-border)",
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
