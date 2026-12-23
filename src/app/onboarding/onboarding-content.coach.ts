import type { OnboardingProfileContent } from './onboarding-content.types';

export const TREINADOR_CONTENT: OnboardingProfileContent = {
  label: 'Treinador Particular',
  icon: '📋',
  steps: [
    {
      label: 'Início',
      title: 'Início e rotina de quadra',
      description: 'Organize atletas particulares, retomadas e análises pós-jogo em um único fluxo.',
      highlights: [
        'Atalhos diretos para Nova Partida, Meus Atletas, Histórico e Relatórios',
        'Seu contexto particular permanece segregado de vínculos de clube',
        'Avisos na entrada destacam partidas agendadas ou atribuídas',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/treinador',
    },
    {
      label: 'Atletas',
      title: 'Base reutilizável de atletas',
      description: 'Cadastre uma vez e reutilize em treinos e torneios com histórico consolidado.',
      highlights: [
        'Dados de nascimento e lateralidade alimentam categorias e análises',
        'Treinadores particulares não cadastram menores: o responsável cadastra e envia o pedido de vínculo',
        'Use o histórico por atleta para preparar o próximo plano de treino',
      ],
      targetSelector: '[data-tour="shortcut-atletas"]',
      route: '/treinador',
    },
    {
      label: 'Nova Partida',
      title: 'Configurar formato e regras do jogo',
      description: 'Defina parâmetros reais da partida antes de entrar em quadra.',
      highlights: [
        'Configure simples/duplas, sets, tiebreak, super tiebreak e tipo de quadra',
        'Motor offline-first: você pode anotar mesmo com sinal instável',
        'Os pontos ficam em fila local até confirmar sincronização com o servidor',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/treinador',
    },
    {
      label: 'Histórico',
      title: 'Retomada e leitura pós-jogo',
      description: 'Volte a jogos interrompidos ou abra os indicadores táticos completos.',
      highlights: [
        'Em Minhas Partidas você retoma sessões salvas sem perder a sequência',
        'Em Relatórios explore Timeline, Set Lens, Momentum & Score Runs e Heatmap',
        'Use os cortes por set para comparar consistência, saque e devolução',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/treinador',
    },
    {
      label: 'Tela /scoring',
      title: 'Profundidade opcional na anotação',
      description: 'Experimente o fluxo real no modo demo (nada é gravado).',
      highlights: [
        'Registre rápido em 2–3 toques ou aprofunde com Detalhes de ACE/DF',
        'Escolha Desfecho e Situação para pré-preencher o modal de detalhes',
        'Observações em texto ou áudio ficam vinculadas ao ponto na Timeline',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Ferramentas do footer em quadra',
      description: 'Ajuste, corrija e compartilhe sem sair do placar.',
      highlights: [
        'Voltar (Undo imediato) e Quique (mapa da quadra por desfecho)',
        'Estatísticas, Timeline e Corrigir placar (bloqueado no 2º saque)',
        'Compartilhar link de acompanhamento, alternar tema e acessar Ajuda',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
