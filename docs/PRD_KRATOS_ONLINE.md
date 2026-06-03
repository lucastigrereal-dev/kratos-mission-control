# PRD_KRATOS_ONLINE — Bloco 3
**Versão:** 1.0
**Data:** 2026-06-03
**Repo:** kratos-mission-control
**Worktree:** feat/kratos-online
**Modelo:** ollama-code (kimi-k2.6)
**Risk tier:** R1
**Objetivo:** KRATOS mostrar ONLINE com dados reais do OMNIS Core

---

## North Star
> KRATOS abre, bate em :8765, mostra ONLINE, dados reais
> de missões ativas, saúde do sistema e custo do dia.

---

## Paralelismo interno

```
Sub-wave A (paralela) — Corrigir health check
  src/hooks/useBackendHealth.ts
  → já corrigido (hardcode removido) — verificar se funcionou
  → se ainda offline: investigar CORS no uvicorn

Sub-wave B (paralela) — Conectar dados reais
  src/hooks/useOmnis.ts
  src/hooks/useOmnisHealthScore.ts
  src/hooks/useOmnisRuns.ts
  → apontar para endpoints reais :8765

Sub-wave C (paralela) — Player stats mock inteligente
  src/components/kratos/world/WorldTopHud.tsx
  → remover MockBadge hardcoded de Energia/Nível/XP
  → mostrar dados do operador vindos de /operator/profile

Sequência obrigatória:
  1. Verificar CORS no uvicorn (:8765)
  2. Confirmar ONLINE no browser
  3. Dados de missões reais aparecem
  4. Commit + push para main do kratos
```

---

## Allowed files

```
src/hooks/useBackendHealth.ts
src/hooks/useOmnis.ts
src/hooks/useOmnisHealthScore.ts
src/hooks/useOmnisRuns.ts
src/components/kratos/world/WorldTopHud.tsx
src/lib/api/client.ts
```

## Forbidden files

```
src/styles/              NÃO alterar
src/routes/              NÃO alterar sem PRD específico
.env.local               NÃO alterar (já configurado)
```

---

## Critérios de aceite

```
[ ] Badge OFFLINE desaparece — KRATOS mostra ONLINE
[ ] GET /health :8765 responde sem CORS error no browser
[ ] Missões ativas aparecem com dados reais
[ ] MockBadge removido de Energia/Nível/XP (ou substituído por dados reais)
[ ] Zero regressões nos componentes existentes
[ ] Commit para branch main do kratos
```
