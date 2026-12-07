import type { OnboardingProfileContent } from './onboarding-content.types';

export const GESTOR_CONTENT: OnboardingProfileContent = {
  label: 'Gestor',
  icon: '🏛️',
  steps: [
    {
      title: 'Visão do painel executivo da sua Academia',
      description: 'Aqui você cuida da equipe do seu clube: treinadores, atletas e partidas em abas separadas.',
      highlights: [
        'Use as abas no topo para trocar entre Treinadores, Atletas e Partidas',
        'Veja quem já está ativo e quem ainda precisa criar a senha',
        'Todas as partidas do clube ficam salvas no histórico',
      ],
    },
    {
      title: 'Gestão de licenças, treinadores e atletas',
      description: 'Adicione, edite ou inative treinadores e atletas sem perder nenhuma partida anotada.',
      highlights: [
        'Clique em Link para gerar um acesso rápido para o membro criar a senha',
        'Use Inativar para pausar o acesso sem apagar o histórico do clube',
        'Clique no nome do atleta para ver ou editar a ficha completa',
      ],
    },
    {
      title: 'Enviar os primeiros convites para sua equipe',
      description: 'Comece cadastrando seus treinadores e atletas e envie o link de acesso para cada um.',
      highlights: [
        'Cada link funciona uma vez e é seguro para o primeiro acesso',
        'O próprio treinador ou atleta cria a senha ao abrir o link',
        'Em caso de dúvida, acesse a aba Ajuda no painel',
      ],
    },
  ],
};

export const ESPECTADOR_CONTENT: OnboardingProfileContent = {
  label: 'Espectador',
  icon: '👀',
  steps: [
    {
      title: 'Acompanhamento e placar ao vivo',
      description: 'Acompanhe o placar das partidas em tempo real direto no seu celular ou computador.',
      highlights: [
        'Jogos em andamento aparecem em destaque no painel',
        'O placar atualiza sozinho a cada ponto marcado',
        'Peça o link da partida ao treinador ou organizador',
      ],
    },
    {
      title: 'Como funciona o placar ponto a ponto',
      description: 'Cada ponto marcado atualiza o game, o set e o resumo da partida automaticamente.',
      highlights: [
        'O placar segue as regras do jogo escolhido',
        'Você pode consultar a ordem dos pontos na linha do tempo',
        'Os gráficos completos ficam liberados quando o jogo acaba',
      ],
    },
    {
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
