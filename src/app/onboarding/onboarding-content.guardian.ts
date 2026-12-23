import type { OnboardingProfileContent } from './onboarding-content.types';

export const RESPONSAVEL_CONTENT: OnboardingProfileContent = {
  label: 'Responsável Legal',
  icon: '🛡️',
  steps: [
    {
      label: 'Seu papel',
      title: 'Seu papel: supervisão pelo ECA',
      description: 'Você acompanha e protege os dados do menor conforme o ECA Digital (Lei 15.211/2025) e a LGPD (Art. 14).',
      highlights: [
        'Acompanhamento ao vivo gratuito para todos os dependentes',
        'Apenas um responsável legal ativo por vez (monotutela)',
        'Sem exposição de CPF, e-mail ou data de nascimento em links públicos',
      ],
      route: '/responsavel',
    },
    {
      label: 'Dependentes',
      title: 'Meus Dependentes: vínculos e pedidos',
      description: 'Gerencie os dependentes vinculados à sua conta e aprove novos pedidos de clube.',
      highlights: [
        'Veja qual academia está vinculada ao dependente',
        'Acompanhe solicitações pendentes diretamente na aba Autorizações',
        'Aviso automático antes de o menor completar 18 anos',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Dados (DATA)',
      title: 'Autorização de dados e equipe da academia',
      description: 'A autorização de Dados Esportivos (DATA) é obrigatória para o registro de partidas.',
      highlights: [
        'Permite que o gestor e o treinador anotador registrem os jogos',
        'Fica ativa enquanto houver vínculo com a academia',
        'Você pode auditar acessos na aba Acessos',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Transmissão',
      title: 'Transmissão (BROADCAST) e estatísticas agregadas (STATS)',
      description: 'Você decide de forma independente se autoriza transmissão e estatísticas coletivas.',
      highlights: [
        'BROADCAST pode ser revogada a qualquer momento',
        'Na transmissão, o nome do menor é sempre anonimizado (ex.: Atleta #8F2A7B), nunca iniciais',
        'STATS usa apenas médias agregadas anônimas (mínimo de 10 jogos/atletas)',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Partidas',
      title: 'Partidas e Avisos',
      description: 'Consulte o histórico de jogos e notificações do clube.',
      highlights: [
        'Aba Partidas exibe os jogos do dependente',
        'Aba Avisos reúne notificações e pedidos do CT',
        'Aba Acessos mostra quem visualizou os dados',
      ],
      targetSelector: '[data-tour="guardian-tab-partidas"]',
      route: '/responsavel',
    },
    {
      label: 'Básico × Anotador',
      title: 'Modo Básico × Anotador',
      description: 'No Modo Básico você faz supervisão e acompanha ao vivo de graça.',
      highlights: [
        'Para criar e anotar partidas, ative o modo Anotador',
        'São 3 partidas grátis, depois planos Responsável Pro ou Família',
        'Ao virar Anotador, um mini tour de /scoring é exibido uma vez',
      ],
      targetSelector: '[data-tour="guardian-upgrade-banner"]',
      route: '/responsavel',
    },
  ],
};
