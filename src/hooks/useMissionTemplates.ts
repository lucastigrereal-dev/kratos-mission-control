/**
 * useMissionTemplates — W18-04
 * 5 templates pré-configurados de missão para o operador.
 */

export interface MissionTemplate {
  id: string;
  title: string;
  description: string;
  request_text: string;
  objective: string;
  dry_run: boolean;
}

const TEMPLATES: MissionTemplate[] = [
  {
    id: "pesquisa-mercado",
    title: "Pesquisa de Mercado",
    description: "Analisar concorrência e oportunidades em um nicho",
    request_text: "Pesquisar hotéis e pousadas em Natal/RN que trabalham com influencers de viagem. Identificar gaps de conteúdo e oportunidades de collab.",
    objective: "Gerar lista de 15 leads qualificados com contato",
    dry_run: true,
  },
  {
    id: "criacao-conteudo",
    title: "Criação de Conteúdo",
    description: "Produzir carrossel, reel ou caption para Instagram",
    request_text: "Criar carrossel sobre melhores praias de Natal para o perfil @oinatalrn. Foco em engajamento e compartilhamento.",
    objective: "Publicar nas 6 contas com SEO otimizado",
    dry_run: true,
  },
  {
    id: "qualificacao-lead",
    title: "Qualificação de Lead",
    description: "Qualificar leads de hotelaria para pacote Growth",
    request_text: "Qualificar leads do setor hoteleiro em Natal/RN. Verificar se já trabalham com influencers, budget médio e decisor.",
    objective: "Classificar 20 leads em quente/morno/frio",
    dry_run: true,
  },
  {
    id: "analise-campanha",
    title: "Análise de Campanha",
    description: "Analisar performance de posts dos últimos 7 dias",
    request_text: "Analisar métricas dos últimos 7 dias dos 6 perfis. Identificar top posts, horários de pico e recomendações.",
    objective: "Relatório com 3 ações para semana seguinte",
    dry_run: true,
  },
  {
    id: "relatorio-semanal",
    title: "Relatório Semanal",
    description: "Consolidar resultado da semana para review",
    request_text: "Consolidar entregas da semana: posts publicados, collabs fechadas, leads gerados, custo total e ROI.",
    objective: "Relatório executivo em PDF para review de 15min",
    dry_run: true,
  },
];

export function useMissionTemplates() {
  return {
    templates: TEMPLATES,
  };
}
