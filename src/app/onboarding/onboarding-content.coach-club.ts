import type { OnboardingProfileContent } from './onboarding-content.types';

export const TREINADOR_CLUBE_CONTENT: OnboardingProfileContent = {
  label: 'Treinador do Clube',
  icon: '📋',
  steps: [
    {
      label: 'Início',
      title: 'Início e menu do clube',
      description: 'Acompanhe os atletas do seu clube, partidas designadas e relatórios em um só lugar.',
      highlights: [
        'Veja logo na entrada as partidas marcadas para você anotar',
        'Os dados do clube ficam separados de eventuais atletas particulares',
        'Consulte jogos anteriores antes do próximo treino',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/clube/treinador',
    },
    {
      label: 'Atletas',
      title: 'Atletas do clube',
      description: 'Consulte a lista de atletas vinculados ao clube e acompanhe cada ficha.',
      highlights: [
        'Abra Atletas para conferir categorias e vínculos ativos',
        'Atletas menores de 18 anos dependem de autorização do responsável',
        'Use os relatórios para acompanhar evolução técnica',
      ],
      targetSelector: '[data-tour="shortcut-atletas"]',
      route: '/clube/treinador',
    },
    {
      label: 'Nova Partida',
      title: 'Criar partida em Nova Partida',
      description: 'Configure jogadores, formato de sets e quadra em poucos segundos.',
      highlights: [
        'Clique em Nova Partida na tela inicial',
        'Escolha simples ou duplas e defina as regras de set/tiebreak',
        'A anotação funciona mesmo se a internet oscilar',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/clube/treinador',
    },
    {
      label: 'Histórico',
      title: 'Minhas Partidas e Relatórios',
      description: 'Retome partidas em andamento ou abra o relatório completo.',
      highlights: [
        'Abra Minhas Partidas para continuar uma anotação salva',
        'Acesse Relatórios para ver timelines e estatísticas finalizadas',
        'Compartilhe os resumos com seus atletas',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/clube/treinador',
    },
    {
      label: 'Tela /scoring',
      title: 'Tela de anotação ao vivo',
      description: 'Teste o placar em modo demonstração. Nenhum dado é salvo.',
      highlights: [
        'Placar e sacador sempre atualizados no topo',
        'Ace, Out e Net (no 2º saque, Out e Net viram dupla falta)',
        'Escolha quem venceu o ponto e registre detalhes de ACE e DF',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer de /scoring',
      description: 'Conheça os atalhos fixos da barra inferior do placar.',
      highlights: [
        'Voltar (desfazer), Pique e comentário',
        'Corrigir placar, estatísticas, timeline e compartilhar',
        'Tema claro/escuro, ajuda e sair da partida',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
