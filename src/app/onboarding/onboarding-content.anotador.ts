import type { OnboardingProfileContent } from './onboarding-content.types';

export const ANOTADOR_CONTENT: OnboardingProfileContent = {
  label: 'Anotador',
  icon: '✍️',
  steps: [
    {
      label: 'Início',
      title: 'Início e menu do Anotador',
      description: 'Foco em velocidade, confiabilidade e sincronização das partidas designadas.',
      highlights: [
        'Atalhos rápidos para iniciar, retomar e consultar jogos',
        'Motor offline-first mantém os pontos seguros em sinal instável',
        'Relatórios ficam prontos assim que a partida é encerrada',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/anotador',
    },
    {
      label: 'Nova Partida',
      title: 'Criar ou retomar sessão',
      description: 'Configure rapidamente os parâmetros ou retome uma sessão pendente.',
      highlights: [
        'Em Nova Partida defina jogadores, formato, tiebreak e quadra',
        'Partidas designadas a você aparecem prontas para abrir o placar',
        'Retome em Minhas Partidas sem duplicar registros',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/anotador',
    },
    {
      label: 'Histórico',
      title: 'Minhas Partidas e Relatórios',
      description: 'Confira status de sincronização e qualidade dos registros finalizados.',
      highlights: [
        'Verifique placares e encerramento correto das partidas',
        'Abra Relatórios para validar Timeline, saque e distribuição de erros',
        'Compartilhe links de acompanhamento quando autorizado',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/anotador',
    },
    {
      label: 'Tela /scoring',
      title: 'Anotação rápida em 2–3 toques',
      description: 'Pratique no placar real em modo demo (nada é gravado).',
      highlights: [
        'Desfecho + Situação pré-preenchem o modal para manter o ritmo ao vivo',
        'Detalhes de ACE/DF, Quique e Observações são opcionais',
        'No 2º saque, Out e Net viram Dupla Falta automaticamente',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Correção e controle no footer',
      description: 'Resolva qualquer ajuste sem sair da tela de jogo.',
      highlights: [
        'Voltar desfaz o último ponto imediatamente',
        'Corrigir placar aplica ajuste auditado (bloqueado durante o 2º saque)',
        'Estatísticas ao Vivo, Timeline, Compartilhar, Tema e Ajuda',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
