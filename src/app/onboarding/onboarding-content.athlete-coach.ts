import type { OnboardingProfileContent } from './onboarding-content.types';

export const ATLETA_CONTENT: OnboardingProfileContent = {
  label: 'Atleta',
  icon: '🎾',
  steps: [
    {
      title: 'O que é o RKT e a telemetria de tênis',
      description: 'Aqui você acompanha cada partida de forma simples, sem precisar usar planilhas.',
      highlights: [
        'Basta marcar quem ganhou cada ponto durante o jogo',
        'Suas partidas ficam salvas para consultar em qualquer celular ou computador',
        'Você pode jogar partidas suas ou vinculadas ao seu clube',
      ],
    },
    {
      title: 'Como ler seus gráficos de momentum e saque',
      description: 'Os gráficos mostram de forma visual em quais momentos você jogou melhor.',
      highlights: [
        'Veja quem dominou cada parte da partida',
        'Confira quantos pontos você ganhou no saque',
        'Compare seus jogos anteriores para notar sua evolução',
      ],
    },
    {
      title: 'Crie ou busque sua primeira partida',
      description: 'Comece clicando no botão Nova Partida na tela inicial ou abra uma partida salva.',
      highlights: [
        'Clique em Nova Partida para escolher os jogadores e começar',
        'Se o seu treinador criou a partida, ela aparece pronta para você',
        'Ao terminar, o resumo completo já fica disponível na hora',
      ],
    },
  ],
};

export const TREINADOR_CONTENT: OnboardingProfileContent = {
  label: 'Treinador',
  icon: '📋',
  steps: [
    {
      title: 'Visão geral da gestão da sua equipe',
      description: 'Reúna seus atletas, partidas e anotações em um só lugar, fácil de encontrar.',
      highlights: [
        'Veja logo na entrada as partidas marcadas para você anotar',
        'Separe seus atletas do clube e seus atletas particulares',
        'Consulte jogos antigos antes do próximo treino',
      ],
    },
    {
      title: 'Como cadastrar atletas e organizar categorias',
      description: 'Cadastre seus atletas uma única vez para usá-los em qualquer nova partida.',
      highlights: [
        'Abra a aba Atletas e clique em Cadastrar Atleta',
        'Informe nome e data de nascimento para organizar a categoria',
        'Atletas menores de 18 anos precisam de autorização do responsável',
      ],
    },
    {
      title: 'Iniciar uma anotação de treino ou torneio',
      description: 'Marque o jogo ponto a ponto na tela de placar, mesmo se a internet falhar.',
      highlights: [
        'Clique em Nova Partida e escolha quantos sets serão jogados',
        'Se a internet cair durante o jogo, os pontos ficam guardados no aparelho',
        'Ao finalizar, envie o resumo direto para o atleta',
      ],
    },
  ],
};
