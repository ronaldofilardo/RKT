import type { OnboardingProfileContent } from './onboarding-content.types';

export const ATLETA_AVULSO_CONTENT: OnboardingProfileContent = {
  label: 'Atleta',
  icon: '🎾',
  steps: [
    {
      label: 'Início',
      title: 'Início e menu',
      description: 'Gerencie suas partidas, acompanhe estatísticas e revise sua evolução técnica.',
      highlights: [
        'Atalhos diretos para Nova Partida, Minhas Partidas e Relatórios',
        'Suas partidas pessoais ficam sincronizadas na sua conta',
        'Use o modo demo para testar o fluxo de anotação sem gravar dados',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/atleta',
    },
    {
      label: 'Nova Partida',
      title: 'Configurar partida e formato',
      description: 'Defina regras reais antes de iniciar a marcação.',
      highlights: [
        'Escolha simples ou duplas, número de sets, tiebreak e quadra',
        'O motor offline-first guarda os pontos localmente se a rede cair',
        'Você decide o nível de detalhe: marcação rápida ou completa',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/atleta',
    },
    {
      label: 'Partidas',
      title: 'Minhas Partidas e Relatórios',
      description: 'Transforme pontos anotados em leitura clara de desempenho.',
      highlights: [
        'Retome partidas em andamento em Minhas Partidas',
        'Em Relatórios, analise saque, devolução, Set Lens e Momentum & Score Runs',
        'Compare jogos anteriores para identificar padrões de erro e queda por set',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/atleta',
    },
    {
      label: 'Tela /scoring',
      title: 'Fluxo de anotação em 2–3 toques',
      description: 'Teste o placar real no modo demo (nada é gravado).',
      highlights: [
        'Desfecho + Situação pré-preenchem o modal de detalhes automaticamente',
        'No 2º saque, Out e Net viram Dupla Falta com ponto ao recebedor',
        'Detalhes de ACE/DF e Observações são opcionais para manter ritmo',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Atalhos operacionais do footer',
      description: 'Ferramentas rápidas fixas na base do placar.',
      highlights: [
        'Voltar (Undo imediato) e Quique (mapa da quadra por desfecho)',
        'Corrigir placar (bloqueado no 2º saque), Estatísticas, Timeline e Compartilhar',
        'Tema claro/escuro, Ajuda contextual e saída segura',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Treino',
      title: 'Treino: desfecho, modal e Undo',
      description: 'Valide o ciclo completo na demo sem afetar seu histórico.',
      highlights: [
        'Escolha um desfecho, toque no vencedor e veja o modal pré-preenchido',
        'Confirme para atualizar o placar em memória e teste o botão Voltar',
        'Ative Quique no footer se quiser visualizar o mapa da quadra',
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
    { label: 'Início', title: 'Início do painel', description: 'Painel de consulta centralizado para atletas vinculados a clube.', highlights: ['A criação própria de partidas fica bloqueada para preservar a integridade do CT', 'Jogos criados pelo clube chegam automaticamente ao seu histórico'], route: '/atleta' },
    { label: 'Partidas', title: 'Minhas Partidas', description: 'Histórico consolidado dos jogos vinculados à sua academia.', highlights: ['Filtre e revise placares e status de partidas finalizadas', 'Acompanhe sessões registradas pela comissão técnica'], targetSelector: '[data-tour="shortcut-minhas"]', route: '/atleta' },
    { label: 'Relatórios', title: 'Relatórios e leitura tática', description: 'Explore métricas profundas das partidas encerradas.', highlights: ['Consulte saque, devolução, Set Lens, Momentum & Score Runs e Heatmap', 'Use a Timeline para revisar sequências e pontos decisivos'], targetSelector: '[data-tour="shortcut-relatorios"]', route: '/atleta' },
    { label: 'Públicas', title: 'Partidas Públicas', description: 'Acompanhe transmissões abertas da plataforma.', highlights: ['Placar em tempo real para partidas autorizadas', 'Atletas menores aparecem sempre como Atleta #XXXXXX (nunca iniciais)'], route: '/atleta' },
    { label: 'Clubes', title: 'Meus Clubes', description: 'Visualize seus vínculos ativos e solicitações.', highlights: ['Confirme em qual CT seu perfil está vinculado', 'Acompanhe pedidos de vínculo ou transferência quando aplicável'], route: '/atleta' },
  ],
};

export const ATLETA_CLUBE_MENOR_CONTENT: OnboardingProfileContent = {
  label: 'Atleta de Clube',
  icon: '🎾',
  steps: ATLETA_CLUBE_ADULTO_CONTENT.steps.slice(0, 4),
};
