import type { OnboardingProfileContent } from './onboarding-content.types';

export const RESPONSAVEL_ANOTADOR_MINI_TOUR: OnboardingProfileContent = {
  label: 'Responsável Anotador',
  icon: '🎾',
  steps: [
    {
      label: 'Tela /scoring',
      title: 'Anotação ao vivo e offline-first',
      description: 'Com o modo Anotador ativo, teste o fluxo real em modo demo (nada é gravado).',
      highlights: [
        'Desfecho + Situação pré-preenchem o modal para manter ritmo de quadra',
        'No 2º saque, Out e Net viram Dupla Falta automaticamente',
        'Detalhes de ACE/DF e Observações são opcionais e vão para a Timeline',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles operacionais do footer',
      description: 'Ajustes rápidos e privacidade sempre acessíveis na barra inferior.',
      highlights: [
        'Voltar (Undo), Quique (mapa da quadra) e Corrigir placar (bloqueado no 2º saque)',
        'Estatísticas ao Vivo, Timeline e Comentários durante a partida',
        'Compartilhar transmissão respeita a autorização de BROADCAST do menor',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
