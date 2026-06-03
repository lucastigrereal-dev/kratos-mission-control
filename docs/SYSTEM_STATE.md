# SYSTEM_STATE.md
**Versão:** 1.0
**Data:** 2026-06-02

## Estado atual do omnis-control

```
Branch ativo:   feature/omnis-5waves-runtime-supreme
Testes:         11.459 coletados
SaaS Layer:     30 módulos, pipeline Prospect→Invoice completo
APIs:           /saas/*, health deep, cockpit :8765
```

## Waves em andamento (Bloco 1 — aguardando writeback AKASHA)

```
PRECONDIÇÃO:    feat/writeback-protocol-v1 (repo akasha) — EM EXECUÇÃO
                Não abrir Bloco 1 antes desta wave ser mergeada

Bloco 1 Aba 1:  feat/tool-registry        → PRD_TOOL_REGISTRY.md
Bloco 1 Aba 2:  feat/intent-classifier    → PRD_INTENT_CLASSIFIER.md
Bloco 1 Aba 3:  feat/sandbox-runner       → PRD_SANDBOX_DOCKER.md

As 3 podem rodar em PARALELO entre si (arquivos diferentes, sem conflito).
```

## Bancos AKASHA (container akasha-postgres)

```
Usuário:  akasha
Banco:    akasha (15.4 GB)
Outros:   biblioteca_sabedoria, gringotts, daily_prophet_hotels, instagram_publisher
```

## Gaps críticos desta fase

```
GAP-001 — Tool Registry não existe           → feat/tool-registry
GAP-002 — Intent Classifier não existe       → feat/intent-classifier
GAP-003 — Sandbox Docker não existe          → feat/sandbox-runner
GAP-004 — Bridges entre repos = ZERO         → resolver no Bloco 2
GAP-005 — Research Factory não existe        → Bloco 2
```
