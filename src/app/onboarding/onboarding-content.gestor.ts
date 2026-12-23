import type { OnboardingProfileContent } from './onboarding-content.types';

export const GESTOR_CONTENT: OnboardingProfileContent = {
  label: 'Gestor',
  icon: '🏛️',
  steps: [
    {
      label: 'Visão Geral',
      title: 'Visão Geral e menu do clube',
      description: 'Gerencie treinadores, atletas, partidas e dados do clube em abas no topo do painel.',
      highlights: [
        'Use as abas Treinadores, Atletas, Partidas, Clube e Ajuda',
        'Acompanhe quem já ativou a conta e quem ainda precisa criar senha',
        'Todo o histórico do clube fica salvo e organizado',
      ],
      targetSelector: '[data-tour="gestor-tabs"]',
      route: '/clube/gestor',
    },
    {
      label: 'Treinadores',
      title: 'Cadastrar treinadores e enviar o link de acesso',
      description: 'Adicione sua comissão técnica e compartilhe o link de primeiro acesso.',
      highlights: [
        'Abra a aba Treinadores e clique em cadastrar',
        'Use o botão Link para enviar o acesso seguro ao treinador',
        'O próprio treinador cria a senha ao abrir o link',
      ],
      targetSelector: '[data-tour="gestor-tab-coaches"]',
      route: '/clube/gestor',
    },
    {
      label: 'Atletas',
      title: 'Cadastrar atletas',
      description: 'Cadastre os atletas do clube uma única vez para usar em qualquer partida.',
      highlights: [
        'Abra a aba Atletas para adicionar ou editar fichas',
        'Atletas menores de 18 anos exigem responsável legal vinculado',
        'Use Inativar para pausar o acesso sem perder o histórico',
      ],
      targetSelector: '[data-tour="gestor-tab-athletes"]',
      route: '/clube/gestor',
    },
    {
      label: 'Partidas',
      title: 'Aba Partidas: Nova Partida, designar e Anotar',
      description: 'Crie partidas, designe um treinador anotador ou anote você mesmo.',
      highlights: [
        'Clique em Nova Partida para escolher jogadores, formato e quadra',
        'Designe quem vai anotar ou clique em Anotar para abrir o placar',
        'Consulte relatórios e histórico completo na mesma aba',
      ],
      targetSelector: '[data-tour="gestor-tab-matches"]',
      route: '/clube/gestor',
    },
    {
      label: 'Tela /scoring',
      title: 'Tela de anotação ao vivo',
      description: 'Experimente o placar em modo demonstração. Nada aqui é gravado.',
      highlights: [
        'Acompanhe placar e sacador sempre visíveis no topo',
        'Marque Ace, Out ou Net (no 2º saque, Out e Net viram dupla falta)',
        'Escolha quem venceu o ponto e use as opções de detalhe de ACE e DF',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer de /scoring',
      description: 'Acesse todas as ações rápidas da partida sem sair do placar.',
      highlights: [
        'Voltar (desfazer), Pique e comentário rápido',
        'Corrigir placar, estatísticas, timeline e compartilhar',
        'Tema claro/escuro, ajuda e sair da partida',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
