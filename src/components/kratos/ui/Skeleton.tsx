import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  lines?: number;
  circle?: boolean;
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  className,
  lines = 1,
  circle = false,
  width,
  height,
}: SkeletonProps) {
  return (
    <div className={cn("space-y-2", className)} aria-busy="true" aria-live="polite">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "animate-pulse",
            circle && "rounded-full",
            !circle && "rounded-md",
          )}
          style={{
            background: "var(--kratos-surface-4)",
            width: width ?? (circle ? "2rem" : "100%"),
            height: height ?? (circle ? "2rem" : "0.75rem"),
            animationDelay: `${i * 100}ms`,
          }}
        />
      ))}
    </div>
  );
}

/* ── Preset loaders ────────────────────────────────────────────────────── */

export function MissionCardSkeleton() {
  return (
    <div className="rounded-lg p-4 space-y-3" style={{ background: "var(--kratos-bg-card)", border: "1px solid var(--kratos-border)" }}>
      <div className="flex items-start gap-3">
        <Skeleton circle width="1rem" height="1rem" />
        <div className="flex-1 space-y-1.5">
          <Skeleton width="70%" height="0.875rem" />
          <div className="flex items-center gap-2">
            <Skeleton width="3rem" height="0.625rem" />
            <Skeleton width="4rem" height="0.625rem" />
          </div>
        </div>
      </div>
      <Skeleton width="60%" height="0.75rem" />
      <div className="flex items-center gap-2 pt-1" style={{ borderTop: "1px solid var(--kratos-border)" }}>
        <Skeleton width="4rem" height="0.625rem" />
        <Skeleton width="3rem" height="0.625rem" />
      </div>
    </div>
  );
}

export function FactoryCardSkeleton() {
  return (
    <div className="flex flex-col gap-2 rounded-lg p-3" style={{ background: "var(--kratos-bg-card)", border: "1px solid var(--kratos-border)", minHeight: 140 }}>
      <div className="flex items-center justify-between gap-2">
        <Skeleton width="60%" height="0.875rem" />
        <Skeleton width="3rem" height="0.625rem" />
      </div>
      <div className="flex-1 space-y-1">
        <Skeleton width="40%" height="0.625rem" />
        <Skeleton width="80%" height="0.75rem" />
        <Skeleton width="50%" height="0.625rem" />
      </div>
      <div className="flex items-center justify-between">
        <Skeleton width="4rem" height="0.625rem" />
        <Skeleton width="3.5rem" height="0.625rem" />
      </div>
    </div>
  );
}

export function HealthScoreCardSkeleton() {
  return (
    <div className="rounded-xl p-4 space-y-3" style={{ background: "var(--kratos-bg-card)", border: "1px solid var(--kratos-border)" }}>
      <div className="flex items-center gap-2">
        <Skeleton circle width="1rem" height="1rem" />
        <Skeleton width="50%" height="0.75rem" />
        <Skeleton width="3rem" height="0.625rem" className="ml-auto" />
      </div>
      <div className="flex items-end gap-1.5">
        <Skeleton width="3rem" height="2rem" />
        <Skeleton width="1.5rem" height="0.875rem" className="mb-0.5" />
      </div>
      <Skeleton width="100%" height="0.375rem" />
    </div>
  );
}

export function OraculoDashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <Skeleton circle width="6rem" height="6rem" />
        <div className="flex-1 space-y-2">
          <Skeleton width="60%" height="0.875rem" />
          <Skeleton width="40%" height="0.625rem" />
          <Skeleton width="50%" height="0.625rem" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton width="4rem" height="0.625rem" />
        <div className="space-y-1.5">
          <Skeleton width="100%" height="0.375rem" />
          <Skeleton width="100%" height="0.375rem" />
          <Skeleton width="100%" height="0.375rem" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton width="5rem" height="0.625rem" />
        <Skeleton width="100%" height="6rem" />
      </div>
    </div>
  );
}
