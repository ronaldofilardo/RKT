import type { OnboardingProfileContent } from './onboarding-content.types';

export const GESTOR_CONTENT: OnboardingProfileContent = {
  label: 'Gestor',
  icon: '🏛️',
  steps: [
    {
      label: 'Visão Geral',
      title: 'Governança e painel do clube',
      description: 'Centralize operação, vínculos e auditoria da academia em abas dedicadas.',
      highlights: [
        'Use Treinadores, Atletas, Partidas, Clube e Ajuda para navegar sem perder contexto',
        'Acompanhe pendências de ativação, vínculos ECA e status de cobrança da academia',
        'Inativar um membro bloqueia o acesso sem apagar histórico nem estatísticas',
      ],
      targetSelector: '[data-tour="gestor-tabs"]',
      route: '/clube/gestor',
    },
    {
      label: 'Treinadores',
      title: 'Treinadores e links de primeiro acesso',
      description: 'Controle quem pode anotar partidas da academia e audite o status de ativação.',
      highlights: [
        'Cadastre a comissão e gere o link único de primeiro acesso',
        'Cada treinador define a própria senha ao abrir o link seguro',
        'O contexto do clube fica isolado de atletas particulares do treinador',
      ],
      targetSelector: '[data-tour="gestor-tab-coaches"]',
      route: '/clube/gestor',
    },
    {
      label: 'Atletas',
      title: 'Base de atletas e conformidade ECA',
      description: 'Cadastre atletas uma única vez para uso recorrente em partidas e relatórios.',
      highlights: [
        'Menores de 18 anos exigem vínculo e consentimento do responsável legal',
        'Use editar ficha para manter lateralidade, categoria e dados de vínculo atualizados',
        'Atletas de clube têm criação própria de partida bloqueada para centralizar o histórico',
      ],
      targetSelector: '[data-tour="gestor-tab-athletes"]',
      route: '/clube/gestor',
    },
    {
      label: 'Partidas',
      title: 'Partidas: criar, designar e Anotar',
      description: 'Orquestre a agenda de jogos e acompanhe cada relatório do início ao fim.',
      highlights: [
        'Crie a partida, designe um treinador anotador ou assuma a anotação em Anotar',
        'Acompanhe partidas em andamento, pendentes de finalização e concluídas',
        'Exclusão e edição de placar respeitam as permissões e trilhas de auditoria',
      ],
      targetSelector: '[data-tour="gestor-tab-matches"]',
      route: '/clube/gestor',
    },
    {
      label: 'Tela /scoring',
      title: 'Anotação ao vivo e offline-first',
      description: 'Teste a tela real no modo demo (nada é gravado no servidor).',
      highlights: [
        'O fluxo Desfecho → Situação → Card pré-preenche o modal e acelera a marcação',
        'No 2º saque, Out e Net convertem automaticamente para Dupla Falta',
        'Pontos são salvos localmente e sincronizados quando a conexão estabiliza',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles operacionais do footer',
      description: 'Ações rápidas sem sair da tela de placar.',
      highlights: [
        'Voltar desfaz a última ação; Quique ativa o mapa da quadra ao escolher o desfecho',
        'Corrigir placar (bloqueado no 2º saque), Estatísticas, Timeline e Comentários',
        'Compartilhar transmissão respeita trava de BROADCAST para menores',
      ],
      targetSelector: '[data-tour="scoring-footer"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
  ],
};
