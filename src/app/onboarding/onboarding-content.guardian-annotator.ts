import type { OnboardingProfileContent } from './onboarding-content.types';

export const RESPONSAVEL_ANOTADOR_MINI_TOUR: OnboardingProfileContent = {
  label: 'Responsável Anotador',
  icon: '🎾',
  steps: [
    {
      label: 'Tela /scoring',
      title: 'Tela de anotação ao vivo',
      description: 'Agora que o modo Anotador está ativo, conheça o placar em modo demonstração (nada é gravado).',
      highlights: [
        'Placar e sacador sempre visíveis no topo',
        'Ace, Out e Net (no 2º saque, Out e Net viram dupla falta)',
        'Escolha quem venceu o ponto e as opções de detalhe de ACE e DF',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer de /scoring',
      description: 'Ações rápidas da partida sempre acessíveis na barra inferior.',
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
