# PRD_OPERATOR_PROFILE_REAL.md
**Versão:** 1.0
**Data:** 2026-06-03
**Repos:** omnis-control (dados) + kratos (exibição)
**Worktree kratos:** feat/operator-profile-real
**Modelo:** ollama-code (kimi-k2.6)
**Risk tier:** R1
**Bloco:** 4

---

## North Star
> Energia, Nível e XP no KRATOS mostram dados reais calculados
> a partir de missões completadas, hábitos e checkpoints —
> não valores hardcoded.

---

## Paralelismo interno

```
Sub-wave A (paralela) — Engine de cálculo no OMNIS
  src/operator/profile_engine.py
  → calcular energia: baseado em checkpoints, tempo de foco, streaks
  → calcular nível: baseado em missões completadas, complexidade
  → calcular XP: pontos por wave mergeada, teste passado, writeback

Sub-wave B (paralela) — Endpoint no backend KRATOS
  backend/app/routes/operator_profile.py (já existe — melhorar)
  → GET /operator/profile
  → retornar energia, nível, xp, streak, conquistas

Sub-wave C (paralela) — Componente KRATOS
  src/components/kratos/world/WorldTopHud.tsx (já tem LiveBadge)
  → garantir que dados reais chegam via useOperatorProfile
  → adicionar tooltip com breakdown do score

Sequência obrigatória:
  1. Definir fórmulas canônicas de energia/nível/xp
  2. Implementar engine no OMNIS
  3. Endpoint KRATOS retorna dados reais
  4. Componente exibe com animação quando muda
  5. Writeback AKASHA
```

---

## Fórmulas canônicas

```python
# ENERGIA (0-100%)
# Baseado em: checkpoints hoje, foco continuo, sem drift
energia = (
    checkpoints_hoje * 15 +
    minutos_foco_hoje / 60 * 20 +
    sem_drift_hoje * 10
).clip(0, 100)

# NÍVEL
# Baseado em: waves mergeadas totais
nivel = total_waves_mergeadas // 3 + 1

# XP
# Baseado em: testes passando + writebacks + missões completas
xp = (
    total_testes_passando * 0.5 +
    total_writebacks * 10 +
    total_missoes_completadas * 50
)
```

---

## Allowed files omnis-control

```
src/operator/__init__.py
src/operator/profile_engine.py
src/operator/models.py
tests/operator/test_profile_engine.py
tests/operator/__init__.py
```

## Allowed files kratos

```
backend/app/routes/operator_profile.py
src/hooks/useOperatorProfile.ts
src/components/kratos/world/WorldTopHud.tsx
```

## Forbidden files

```
src/credit_ledger/   NÃO alterar (só consultar)
.env                 NUNCA abrir
```

---

## Critérios de aceite

```
[ ] GET /operator/profile retorna energia/nivel/xp calculados
[ ] Energia muda conforme checkpoints do dia
[ ] Nível reflete waves mergeadas reais (hoje são ~20+ waves)
[ ] XP reflete testes passando reais (~12.000+)
[ ] WorldTopHud exibe dados com LiveBadge (já implementado)
[ ] Zero regressões TypeScript
[ ] Writeback AKASHA executado
```

---

## Rollback

```powershell
git worktree remove C:\Users\lucas\kratos-profile-real --force
git branch -D feat/operator-profile-real
```
