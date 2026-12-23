import type { OnboardingProfileContent } from './onboarding-content.types';

export const TREINADOR_CONTENT: OnboardingProfileContent = {
  label: 'Treinador Particular',
  icon: '📋',
  steps: [
    {
      label: 'Início',
      title: 'Início e menu',
      description: 'Reúna seus atletas particulares, partidas e relatórios em um só lugar.',
      highlights: [
        'Use os atalhos da tela inicial para acessar cada área rapidamente',
        'Veja avisos de partidas agendadas logo na entrada',
        'Consulte jogos anteriores antes do próximo treino',
      ],
      targetSelector: '[data-tour="home-shortcuts"]',
      route: '/treinador',
    },
    {
      label: 'Atletas',
      title: 'Cadastrar atletas',
      description: 'Monte sua base de atletas uma vez para reutilizar em novas partidas.',
      highlights: [
        'Abra Meus Atletas para cadastrar nome e data de nascimento',
        'Atletas menores de 18 anos exigem responsável legal',
        'O histórico fica separado de eventuais vínculos de clube',
      ],
      targetSelector: '[data-tour="shortcut-atletas"]',
      route: '/treinador',
    },
    {
      label: 'Nova Partida',
      title: 'Criar partida em Nova Partida',
      description: 'Configure jogadores, formato de sets e quadra em poucos segundos.',
      highlights: [
        'Clique em Nova Partida na tela inicial',
        'Escolha simples ou duplas e defina as regras de set/tiebreak',
        'A anotação funciona mesmo se a internet oscilar',
      ],
      targetSelector: '[data-tour="shortcut-nova"]',
      route: '/treinador',
    },
    {
      label: 'Histórico',
      title: 'Partidas Anotadas e Histórico',
      description: 'Retome partidas em andamento ou abra o relatório completo.',
      highlights: [
        'Abra Minhas Partidas para continuar uma anotação salva',
        'Acesse Relatórios para ver timelines e estatísticas finalizadas',
        'Compartilhe os resumos com seus atletas',
      ],
      targetSelector: '[data-tour="shortcut-minhas"]',
      route: '/treinador',
    },
    {
      label: 'Tela /scoring',
      title: 'Tela de anotação ao vivo',
      description: 'Teste o placar em modo demonstração. Nenhum dado é salvo.',
      highlights: [
        'Placar e sacador sempre atualizados no topo',
        'Ace, Out e Net (no 2º saque, Out e Net viram dupla falta)',
        'Escolha quem venceu o ponto e registre detalhes de ACE e DF',
      ],
      targetSelector: '[data-tour="scoring-main"]',
      route: '/match/demo/scoring',
      isDemoScoring: true,
    },
    {
      label: 'Footer',
      title: 'Controles do footer de /scoring',
      description: 'Conheça os atalhos fixos da barra inferior do placar.',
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
