import type { OnboardingProfileContent } from './onboarding-content.types';

export const ANOTADOR_CONTENT: OnboardingProfileContent = {
  label: 'Anotador',
  icon: '✍️',
  steps: [
    {
      label: 'Início',
      title: 'Início e menu do Anotador',
      description: 'Acesse rapidamente suas partidas atribuídas, nova partida e histórico.',
      highlights: [
        'Use os atalhos da tela inicial para iniciar ou retomar anotações',
        'Suas partidas ficam sincronizadas mesmo após oscilações de rede',
        'Consulte relatórios prontos após o término do jogo',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/anotador',
    },
    {
      label: 'Nova Partida',
      title: 'Criar ou retomar partida',
      description: 'Escolha os jogadores, formato e quadra para iniciar a marcação ponto a ponto.',
      highlights: [
        'Clique em Nova Partida para configurar o confronto',
        'Retome partidas em andamento em Minhas Partidas',
        'Partidas atribuídas a você aparecem prontas para anotar',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/anotador',
    },
    {
      label: 'Histórico',
      title: 'Minhas Partidas e Relatórios',
      description: 'Acompanhe os jogos já anotados e consulte estatísticas completas.',
      highlights: [
        'Veja placares e status de cada partida',
        'Abra Relatórios para conferir timeline, saque e devolução',
        'Compartilhe o link de acompanhamento quando autorizado',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/anotador',
    },
    {
      label: 'Tela /scoring',
      title: 'Tela de anotação ao vivo',
      description: 'Pratique no placar em modo demonstração. Nada aqui é gravado.',
      highlights: [
        'Placar e sacador sempre visíveis no topo',
        'Ace, Out e Net (no 2º saque, Out e Net viram dupla falta)',
        'Escolha o vencedor e registre detalhes de ACE, DF ou ponto',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer de /scoring',
      description: 'Use os atalhos fixos da barra inferior durante o jogo.',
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
