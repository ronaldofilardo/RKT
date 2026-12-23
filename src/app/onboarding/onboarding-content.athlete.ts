import type { OnboardingProfileContent } from './onboarding-content.types';

export const ATLETA_AVULSO_CONTENT: OnboardingProfileContent = {
  label: 'Atleta',
  icon: '🎾',
  steps: [
    {
      label: 'Início',
      title: 'Início e menu',
      description: 'Acompanhe suas partidas, estatísticas e evolução direto pelo painel.',
      highlights: [
        'Use os atalhos rápidos para criar ou consultar jogos',
        'Funciona no celular ou no computador',
        'Seus dados ficam salvos na sua conta',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/atleta',
    },
    {
      label: 'Nova Partida',
      title: 'Criar partida: jogadores, formato e quadra',
      description: 'Abra Nova Partida para configurar seu jogo ou treino.',
      highlights: [
        'Selecione os jogadores (simples ou duplas)',
        'Defina o formato de sets, tiebreak e tipo de quadra',
        'Inicie a anotação na hora',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/atleta',
    },
    {
      label: 'Partidas',
      title: 'Minhas Partidas e Relatórios',
      description: 'Consulte jogos anteriores e acompanhe seus indicadores.',
      highlights: [
        'Veja o histórico completo em Minhas Partidas',
        'Abra Relatórios para revisar momentum, saque e timeline',
        'Compare sua evolução entre partidas',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/atleta',
    },
    {
      label: 'Tela /scoring',
      title: 'Tela de anotação ao vivo',
      description: 'Conheça o placar em modo demonstração. Nada é gravado.',
      highlights: [
        'Placar e sacador em destaque no topo',
        'Botões Ace, Out e Net (no 2º saque, Out e Net viram dupla falta)',
        'Marque quem venceu o ponto e detalhes opcionais de ACE e DF',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer de /scoring',
      description: 'Todas as ferramentas rápidas ficam reunidas na barra inferior.',
      highlights: [
        'Voltar (desfazer), Pique e comentário',
        'Corrigir placar, estatísticas, timeline e compartilhar',
        'Tema claro/escuro, ajuda e sair da partida',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Treino',
      title: 'Treino: marcar um ponto e desfazer',
      description: 'Pratique rapidamente no placar de demonstração sem medo de errar.',
      highlights: [
        'Toque em Ace ou em um vencedor para somar um ponto',
        'Use Voltar no footer para desfazer o último ponto',
        'Quando terminar, avance para concluir o tour',
      ],
      targetSelector: '[data-tour="scoring-undo"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};

export const ATLETA_CLUBE_ADULTO_CONTENT: OnboardingProfileContent = {
  label: 'Atleta de Clube',
  icon: '🎾',
  steps: [
    { label: 'Início', title: 'Início do painel', description: 'Veja suas partidas e atalhos de consulta do clube.', highlights: ['Partidas criadas pelo clube aparecem aqui automaticamente', 'Você não precisa criar partidas para acompanhar sua evolução'], route: '/atleta' },
    { label: 'Partidas', title: 'Minhas Partidas', description: 'Acompanhe seu histórico completo de jogos vinculados ao clube.', highlights: ['Confira placares e status de cada partida', 'Revise jogos recentes antes dos treinos'], targetSelector: '[data-tour="shortcut-minhas"]', route: '/atleta' },
    { label: 'Relatórios', title: 'Relatórios', description: 'Explore estatísticas detalhadas das partidas finalizadas.', highlights: ['Consulte saque, devolução e timeline ponto a ponto', 'Compare seu desempenho ao longo da temporada'], targetSelector: '[data-tour="shortcut-relatorios"]', route: '/atleta' },
    { label: 'Públicas', title: 'Partidas Públicas', description: 'Acompanhe jogos liberados para visualização pública.', highlights: ['Placar ao vivo quando a partida estiver em andamento', 'Dados de menores aparecem sempre anonimizados'], route: '/atleta' },
    { label: 'Clubes', title: 'Meus Clubes', description: 'Confira seus vínculos e convites de clubes.', highlights: ['Veja em qual academia seu perfil está vinculado', 'Gerencie solicitações de vínculo quando aplicável'], route: '/atleta' },
  ],
};

export const ATLETA_CLUBE_MENOR_CONTENT: OnboardingProfileContent = {
  label: 'Atleta de Clube',
  icon: '🎾',
  steps: ATLETA_CLUBE_ADULTO_CONTENT.steps.slice(0, 4),
};
