# SYSTEM_CANON.md
**Versão:** 1.0
**Data:** 2026-06-02
**Status:** FONTE DE VERDADE — prevalece sobre qualquer outro documento

## 1. O que é o OMNISVERSO

O OMNISVERSO é um Sistema Operacional Cognitivo privado, local-first, single-tenant.
Não é produto para vender. É a usina de produção pessoal de Lucas Tigre.

## 2. Stack canônico (NÃO alterar sem Decision Log)

```
BACKEND
  Python 3.12.10 + FastAPI
  SQLite WAL (omnis-core SaaS) / PostgreSQL 16 :5432 (akasha)
  pgvector 1536 dims + Qdrant :6333 + Redis :6382
  JSONL append-only (audit trail)

LLM via LiteLLM :4001 → Ollama → Cloud
  ollama-fast    → glm-5.1:cloud
  ollama-code    → kimi-k2.6:cloud
  ollama-smart   → deepseek-v4-pro:cloud
  ollama-build   → minimax-m2.7:cloud
  ollama-longctx → minimax-m2.7:cloud
  ollama-backup  → qwen3.5:397b:cloud

NUNCA: claude-opus*, gpt-4*, gpt-5*, SDK Anthropic/OpenAI direto

FRONTEND: KRATOS Next.js 16.2 + React 19.2 + TanStack + Tailwind v4 + shadcn/ui

PORTAS: 8765 omnis-core | 4001 LiteLLM | 11434 Ollama | 5432 PostgreSQL
        6333 Qdrant | 6382 Redis | 5678 n8n | 3000 KRATOS
```

## 3. Repos

| Repo | Stack | Status |
|---|---|---|
| omnis-core | Python 3.12 + FastAPI :8765 | v1 hardened OK |
| akasha | Python 3.12 + PostgreSQL :5432 | rc0.6 ativo OK |
| omnis-marketing | Python 3.12 | W62 dry-run |
| kratos | TypeScript + Next.js :3000 | aguarda merge |

## 4. Regras invioláveis

```
1. dryrun=True UNIVERSAL em toda ação externa
2. NUNCA expor secrets em código ou commit
3. NUNCA git add -A
4. NUNCA migration sem: backup + dry-run + aprovação
5. NUNCA modificar arquivos fora do allowed_files da wave
6. NUNCA antecipar feature de wave futura
7. SEMPRE writeback AKASHA ao finalizar wave
8. SEMPRE parar e reportar ambiguidade de escopo
```

## 5. Risk Tiers

```
R0 — leitura, análise, dry-run           → automático, log apenas
R1 — criação local                       → automático, log obrigatório
R2 — migration aditiva, sandbox          → human approval recomendado
R3 — produção, deploy, delete, envio     → aprovação OBRIGATÓRIA Lucas
```
