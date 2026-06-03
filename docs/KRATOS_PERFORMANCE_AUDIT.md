# KRATOS Performance Audit — Hooks
**Wave:** W7-10 | **Data:** 2026-06-03 | **Branch:** feat/aba7e

## Resultado do Audit

### Regra aplicada
`refetchInterval` mínimo: **15.000ms** em todos os hooks.
SSE é preferível a polling para dados que mudam via eventos.

---

## Hooks Corrigidos (< 15s → 15s)

| Hook | Antes | Depois | Contexto |
|------|-------|--------|----------|
| `useSystemPulse.ts` | `10_000` | `15_000` | Snapshot de serviços/sistema |
| `useLiveStatus.ts` | `SSE_POLL_NORMAL_MS = 10_000` | `15_000` | Backoff SSE — estado healthy |
| `useMissionDetail.ts` | `10_000` (running) | `15_000` | Detalhe de missão em execução |

---

## Mapa Completo de refetchInterval (pós-fix)

| Hook | Interval | Tipo |
|------|----------|------|
| `useSystemPulse.ts` | 15_000 | polling |
| `useLiveStatus.ts` | 15_000 (normal) → backoff → 120_000 (dead) | SSE-aware |
| `useMissionDetail.ts` | 15_000 (running) / 60_000 (otherwise) | dynamic |
| `useMissions.ts` | 30_000 | polling |
| `useMissionEvents.ts` | 30_000 | polling → SSE candidate |
| `useContexto.ts` | 30_000 (×3 queries) | polling → SSE candidate |
| `useServices.ts` | 30_000 (×2) | polling → SSE candidate |
| `useFactories.ts` | 30_000 | polling |
| `useRecovery.ts` | 30_000 | polling |
| `useApprovalQueue.ts` | 60_000 | polling |
| `useApprovals.ts` | 60_000 | polling |
| `useTasks.ts` | 60_000 (×2) | polling |
| `useOmnisRuns.ts` | 60_000 | polling |
| `useProjects.ts` | 60_000 | polling |
| `usePageMetrics.ts` | 60_000 | polling |
| `useAuroraInsight.ts` | 120_000 | polling |
| `useAgenciaQueue.ts` | 120_000 | polling (SSE fallback) |
| `useOmnisHealthScore.ts` | 120_000 | polling |
| `useCrossPageAnalytics.ts` | 120_000 | polling |
| `useOperatorProfile.ts` | 120_000 | polling |
| `useOraculo.ts` | 120_000 / 600_000 | polling |
| `useBackendHealth.ts` | 30_000 (`POLL_INTERVAL_MS`) | polling |
| `useLiveStream.ts` | — | SSE nativo (sem polling) |
| `useSSEToasts.ts` | — | SSE nativo (sem polling) |

---

## Candidatos a Migração SSE → Eliminar Polling

### P0 — Alto impacto (dados de evento em tempo real)

| Hook | Motivo | Endpoint SSE sugerido |
|------|--------|-----------------------|
| `useMissionEvents.ts` | Eventos de missão chegam em stream — polling 30s é lento | `/live/mission-events` (já existe `/live`) |
| `useContexto.ts` | Contexto muda via eventos de missão | `/live/context` |
| `useServices.ts` | Status de serviços muda via health events | `/live/services` |

### P1 — Médio impacto (dados semi-frequentes)

| Hook | Motivo | Observação |
|------|--------|------------|
| `useMissions.ts` | Lista de missões muda via eventos | Já tem SSE implícito via useLiveStatus |
| `useApprovalQueue.ts` | Aprovações chegam como eventos | Candidato natural |
| `useOmnisRuns.ts` | Runs aparecem via eventos de execução | Endpoint `/live/omnis-runs` |

### P2 — Baixo impacto (dados lentos)

Os demais hooks (tasks, projects, analytics, oraculo, aurora) têm ciclos lentos (60s–600s)
e não justificam migração SSE nesta wave.

---

## Hooks sem polling (correto)

| Hook | Mecanismo |
|------|-----------|
| `useLiveStream.ts` | EventSource nativo — sem polling |
| `useSSEToasts.ts` | SSE puro — sem polling |
| `useLiveStatus.ts` | SSE primário + polling de backoff |
| `useGlobalShortcuts.ts` | Event listeners — sem polling |
| `useOffline.ts` | `navigator.onLine` events — sem polling |
| `usePWAInstall.ts` | `beforeinstallprompt` event — sem polling |

---

## Resumo

- **Total hooks auditados:** 41
- **Com refetchInterval:** 28
- **Corrigidos (< 15s):** 3
- **Candidatos SSE P0:** 3
- **Candidatos SSE P1:** 3
- **Sem mudança necessária:** 22
