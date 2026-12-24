/** Metadados puros das páginas de referência transversais (sem imports `.mdx`). */
export interface HelpReferenciaMeta {
  slug: string;
  href: string;
  title: string;
  shortLabel: string;
  description: string;
}

export const HELP_REFERENCIA_META: readonly HelpReferenciaMeta[] = [
  {
    slug: 'guia-scoring',
    href: '/help/guia-scoring',
    title: 'Guia visual de /scoring',
    shortLabel: 'Guia de /scoring',
    description: 'Passo a passo visual para marcar pontos, saque, detalhes do golpe, quique e notas de voz.',
  },
  {
    slug: 'estatisticas-avancadas',
    href: '/help/estatisticas-avancadas',
    title: 'Estatísticas Avançadas',
    shortLabel: 'Estatísticas Avançadas',
    description: 'Explicação simples de cada gráfico, radar, heatmap e seção de /report.',
  },
  {
    slug: 'timeline',
    href: '/help/timeline',
    title: 'Timeline da Partida',
    shortLabel: 'Timeline',
    description: 'Filtros, todas as 25 colunas da tabela ponto a ponto, notas e legenda.',
  },
  {
    slug: 'glosario',
    href: '/help/glosario',
    title: 'Glossário',
    shortLabel: 'Glossário',
    description: 'Termos de pontuação, siglas da timeline, transmissão e privacidade.',
  },
  {
    slug: 'faq',
    href: '/help/faq',
    title: 'Perguntas frequentes',
    shortLabel: 'FAQ',
    description: 'Dúvidas sobre convites, placar, planos, privacidade e estatísticas.',
  },
];

/** Links dinâmicos da seção Referência (rotas TSX fora de `content/help/referencia/*.mdx`). */
export const HELP_DYNAMIC_LINKS: readonly HelpReferenciaMeta[] = [
  {
    slug: 'planos',
    href: '/help/planos',
    title: 'Planos por perfil',
    shortLabel: 'Planos',
    description: 'Valores, franquias e recursos atualizados diretamente pelo Admin.',
  },
];
