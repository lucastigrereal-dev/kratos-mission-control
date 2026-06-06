# PR: Mission Desk MVP

## Resumo
Adiciona a aba **Mission Desk** ao KRATOS — mesa de decisão para classificação, status e geração de comandos.

## O que foi entregue
- **HeroCommand** — campo de comando multiline com placeholder rotativo
- **AuroraMissionGuide** — classificador rules-based (7 modos) + barra de confiança
- **QuickActions** — 5 ações rápidas (Shift+click preenche sem executar)
- **TruthStatusPanel** — status real dos serviços via `useLiveStatus`
- **PromptPreview** — gera prompt Claude Code + copiar
- **Rota** `/mission-desk` via TanStack file-based routing
- **SidebarV2** — link "DESK" adicionado
- **Relatórios** de validação e smoke test incluídos

## Validações
| Ferramenta | Resultado |
|---|---|
| Build (`vite build`) | ✅ 4.83s |
| Typecheck (`tsc --noEmit`) | ✅ 0 erros |
| Lint (Mission Desk files) | ✅ 0 erros |
| Smoke test (`curl` + grep) | ✅ 7/7 classificações corretas |
| Aba visual antiga (`/`) | ✅ intacta |

## Arquivos
13 arquivos, 1447 linhas adicionadas.

## Riscos
- Nenhuma dependência nova
- Nenhuma alteração em `.env`
- Nenhum dado sensível exposto
- Nenhuma deleção acidental

## Checklist de Segurança
- [x] Sem dependências novas
- [x] Sem `.env` alterado
- [x] Sem secrets expostos
- [x] Sem deleções pré-existentes no commit
- [x] Sem ROI/SDR/campanha/deploy/OAuth

## Links
- PR: `https://github.com/lucastigrereal-dev/kratos-mission-control/pull/new/feat/mission-desk-mvp`
- Relatório de validação: `docs/kratos/mission_desk/MISSION_DESK_POST_MVP_VALIDATION.md`
- Smoke test: `docs/kratos/mission_desk/MISSION_DESK_VISUAL_SMOKE_REPORT.md`
- Push readiness: `docs/kratos/mission_desk/MISSION_DESK_PUSH_READINESS.md`

## Próximo passo
Após merge, testar interação real no browser (typing, click, copy).
