# PRD T4 — KRATOS Advanced

## Contexto
Lucas Tigre, operação solo de mídia viagem/gastronomia/família, 2.32M seguidores. KRATOS é o cockpit de missão pessoal — frontend React 19, Tailwind v4, shadcn/ui, TanStack Router/Query. Operador tem TDAH. Interface deve ser operacional, focada, sem frescura. Máximo 7±2 elementos de decisão por tela. 1 ação primária proeminente.

## Waves

### W18-01 — Mission Launch UI
- `src/components/kratos/missions/MissionLaunchModal.tsx` + `src/hooks/useMissionLaunch.ts`
- Modal: request_text + objective + dry_run toggle + economic preview (ROI estimado antes de lançar)
- Dados via useMutation para POST /missions/execute
- bun run typecheck obrigatório após esta wave

### W18-02 — Live Mission Monitor
- `src/components/kratos/missions/LiveMissionMonitor.tsx`
- Steps progress bar + badge animado + score reflection + custo acumulado via SSE
- Consumir useMissionProgress (SSE por mission_id)
- bun run typecheck obrigatório após esta wave

### W18-03 — Command Palette Missões Reais
- `src/components/kratos/ui/CommandPalette.tsx` (completar existente)
- Busca missões passadas + launch nova + ir para health
- Dados reais via useQuery (não mocks estáticos)
- bun run typecheck obrigatório após esta wave

### W18-04 — Mission Templates
- `src/components/kratos/missions/MissionTemplates.tsx` + `src/hooks/useMissionTemplates.ts`
- 5 templates: pesquisa mercado, criação conteúdo, qualificação lead, análise campanha, relatório semanal
- Pré-preenche MissionLaunchModal ao selecionar
- bun run typecheck obrigatório após esta wave

### W18-05 — Notification Center Completo
- `src/components/kratos/notifications/` (completar existente)
- Filtros: tipo (alerta/missao/aprovacao) + lidas/não-lidas + data
- "Marcar todas como lidas" funcional
- bun run typecheck obrigatório após esta wave

## Validação (obrigatório a cada wave)
- `bun run typecheck` limpo — zero erros novos
- Zero botões decorativos — todo CTA tem handler funcional
- Loading, Empty, Error states em toda tela com dados
- Tokens CSS `var(--kr-*)` obrigatórios — nenhum hex inline
- Dark mode verificado
- Mobile 375px sem quebra de layout
- `prefers-reduced-motion: reduce` desliga animações
- Zero `console.log` no código final

## Commit
```
git add -A && git commit -m "feat(t4): kratos advanced launch+monitor+templates+notifications"
```

NÃO fazer merge. Reportar cada wave TRUE/FALSE.
