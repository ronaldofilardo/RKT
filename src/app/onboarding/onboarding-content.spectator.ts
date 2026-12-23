import type { OnboardingProfileContent } from './onboarding-content.types';

export const ESPECTADOR_CONTENT: OnboardingProfileContent = {
  label: 'Espectador',
  icon: '👀',
  steps: [
    {
      label: 'Ao vivo',
      title: 'Acompanhamento e placar ao vivo',
      description: 'Acompanhe o placar das partidas em tempo real direto no seu celular ou computador.',
      highlights: [
        'Jogos em andamento aparecem em destaque no painel',
        'O placar atualiza sozinho a cada ponto marcado',
        'Peça o link da partida ao treinador ou organizador',
      ],
    },
    {
      label: 'Timeline',
      title: 'Como funciona o placar ponto a ponto',
      description: 'Cada ponto marcado atualiza o game, o set e o resumo da partida automaticamente.',
      highlights: [
        'O placar segue as regras do jogo escolhido',
        'Você pode consultar a ordem dos pontos na linha do tempo',
        'Os gráficos completos ficam liberados quando o jogo acaba',
      ],
    },
    {
      label: 'Anotar',
      title: 'Iniciar sua primeira anotação avulsa',
      description: 'Se quiser, você também pode clicar em Nova Partida e anotar um jogo por conta própria.',
      highlights: [
        'Clique em Nova Partida na tela inicial para começar',
        'Não é necessário estar ligado a um clube para anotar',
        'Suas partidas ficam salvas no histórico da sua conta',
      ],
    },
  ],
};
