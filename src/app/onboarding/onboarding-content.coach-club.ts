import type { OnboardingProfileContent } from './onboarding-content.types';

export const TREINADOR_CLUBE_CONTENT: OnboardingProfileContent = {
  label: 'Treinador do Clube',
  icon: '📋',
  steps: [
    {
      label: 'Início',
      title: 'Início e fila do clube',
      description: 'Acompanhe partidas designadas pelo gestor, atletas da academia e relatórios.',
      highlights: [
        'Partidas atribuídas a você aparecem prontas para iniciar ou retomar',
        'Dados do clube ficam segregados de eventuais atendimentos particulares',
        'Use os atalhos para alternar rápido entre quadra e análise',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/clube/treinador',
    },
    {
      label: 'Atletas',
      title: 'Atletas vinculados à academia',
      description: 'Consulte fichas, vínculos e histórico consolidado de cada atleta do clube.',
      highlights: [
        'Menores de 18 anos respeitam as autorizações concedidas pelo responsável',
        'A base centralizada evita cadastros duplicados entre treinadores',
        'Revise partidas anteriores para direcionar o treino técnico',
      ],
      targetSelector: '[data-tour="shortcut-atletas"]',
      route: '/clube/treinador',
    },
    {
      label: 'Nova Partida',
      title: 'Criar partida no contexto do clube',
      description: 'Configure formato de sets, tiebreak e quadra antes da anotação.',
      highlights: [
        'Partidas criadas aqui entram automaticamente no histórico da academia',
        'Operação offline-first com sincronização segura ao reconectar',
        'Escolha entre marcação rápida ou detalhada conforme o objetivo do treino',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/clube/treinador',
    },
    {
      label: 'Histórico',
      title: 'Minhas Partidas e Relatórios',
      description: 'Retome sessões pendentes e entregue leitura tática pós-jogo.',
      highlights: [
        'Minhas Partidas reúne sessões em andamento e jogos concluídos',
        'Relatórios entregam Timeline, Set Lens, Momentum & Score Runs e Heatmap',
        'Métricas de agressividade separam Winners, EF e ENF por lado',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/clube/treinador',
    },
    {
      label: 'Tela /scoring',
      title: 'Anotação ao vivo e pré-preenchimento',
      description: 'Pratique no placar real em modo demo (nada é gravado).',
      highlights: [
        'Desfecho + Situação pré-preenchem o modal de detalhes automaticamente',
        'Ative Detalhes de ACE/DF apenas quando precisar de direção e efeito',
        'Observações em texto ou áudio ficam ligadas ao ponto na Timeline',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer em quadra',
      description: 'Todas as funções operacionais fixas na barra inferior.',
      highlights: [
        'Voltar (Undo imediato) e Quique (mapa de quique por desfecho)',
        'Corrigir placar (bloqueado no 2º saque), Estatísticas, Timeline e Compartilhar',
        'Alternar tema claro/escuro, Ajuda contextual e sair da sessão',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
