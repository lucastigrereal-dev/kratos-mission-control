# GOVERNANCE_POLICY.md
**Versão:** 1.0
**Data:** 2026-06-02

## Risk Tiers

```
R0 — leitura, análise, dry-run           → automático, log apenas
R1 — criação local                       → automático, log obrigatório
R2 — migration aditiva, sandbox          → human approval recomendado
R3 — produção, deploy, delete, envio     → aprovação OBRIGATÓRIA Lucas
```

## Regras de wave

```
ANTES:
  [ ] Ler SYSTEM_CANON.md, SYSTEM_STATE.md, GOVERNANCE_POLICY.md
  [ ] Ler o PRD da wave
  [ ] Criar worktree: git worktree add ../nome-wave nome-branch
  [ ] Confirmar allowed_files

DURANTE:
  [ ] Modificar APENAS arquivos do allowed_files do PRD
  [ ] Se arquivo necessário não está em allowed_files: PARAR e reportar
  [ ] NUNCA hardcodar secrets
  [ ] dryrun=True em qualquer chamada externa

AO FINALIZAR:
  [ ] Relatório: cada critério de aceite TRUE/FALSE com evidência
  [ ] Lista de arquivos modificados
  [ ] Testes passando
  [ ] Writeback AKASHA via POST http://localhost:5432/akasha/writeback/
  [ ] NÃO fazer merge — aguardar aprovação de Lucas
```

## Quando ABORTAR

```
- Instrução contradiz SYSTEM_CANON ou este documento
- Arquivo necessário não está em allowed_files
- Secret detectada em output
- Ação é R3 sem aprovação de Lucas
- Mesmo erro 3x seguidos
```

## Comandos PROIBIDOS

```
NUNCA: git add -A | git reset --hard | rm -rf
NUNCA: cat .env | printenv (secrets)
NUNCA: git push main sem aprovação
```

## Modelo por task

```
ollama-code    → código Python, testes, migrations
ollama-fast    → operação geral, parsing
ollama-smart   → raciocínio profundo, arquitetura
ollama-build   → scaffolding
NUNCA: claude-opus*, gpt-4*, SDK Anthropic direto
```

## Writeback AKASHA — endpoint

```
POST http://localhost:5432/akasha/writeback/
{
  "class_": "B",
  "sector": "nome_do_modulo",
  "summary": "O que foi feito (max 500 chars)",
  "mission_id": "mis_bloco1",
  "wave_id": "feat/nome-da-wave",
  "tags": ["tag1", "tag2"],
  "full_text": "Detalhes completos...",
  "confidence": 0.90
}
```
