import type { OnboardingProfileContent } from './onboarding-content.types';

export const RESPONSAVEL_CONTENT: OnboardingProfileContent = {
  label: 'Responsável Legal',
  icon: '🛡️',
  steps: [
    {
      label: 'Seu papel',
      title: 'Seu papel: supervisão pelo ECA',
      description: 'Controle operacional e privacidade do menor sob ECA Digital (Lei 15.211/2025) e LGPD (Art. 14).',
      highlights: [
        'Acompanhamento ao vivo gratuito para todos os dependentes',
        'Monotutela estrita: um responsável legal ativo por vez na plataforma',
        'Dados cadastrais (CPF, e-mail, nascimento) nunca vazam em links públicos',
      ],
      route: '/responsavel',
    },
    {
      label: 'Dependentes',
      title: 'Vínculos, pedidos e maioridade',
      description: 'Gerencie os dependentes e aprove ou recuse vínculos solicitados por clubes.',
      highlights: [
        'Acompanhe a academia vinculada e o grau de responsabilidade',
        'Aprove novos pedidos diretamente pelo fluxo de autorizações',
        'Alerta automático antes dos 18 anos para transição de titularidade',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Dados (DATA)',
      title: 'Autorização DATA (operação no CT)',
      description: 'Base obrigatória para registro de partidas pelo gestor e treinador anotador.',
      highlights: [
        'Habilita o registro esportivo e o histórico técnico do dependente',
        'Auditoria nominal completa disponível na aba Acessos',
        'Permanece ativa enquanto durar o vínculo com a academia',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Transmissão',
      title: 'BROADCAST e STATS independentes',
      description: 'Você liga ou revoga cada autorização sem travar o registro interno.',
      highlights: [
        'BROADCAST pode ser revogada a qualquer momento com efeito imediato para jogos futuros',
        'Na transmissão, o menor é sempre exibido por código (ex.: Atleta #8F2A7B), nunca iniciais',
        'STATS usa apenas médias agregadas anônimas (amostra mínima de 10)',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Partidas',
      title: 'Partidas, Avisos e Acessos',
      description: 'Rastreabilidade completa do que acontece com os dados do dependente.',
      highlights: [
        'Aba Partidas centraliza o histórico e acesso aos relatórios do menor',
        'Aba Avisos reúne notificações operacionais e solicitações do CT',
        'Aba Acessos registra quem visualizou os dados para auditoria',
      ],
      targetSelector: '[data-tour="guardian-tab-partidas"]',
      route: '/responsavel',
    },
    {
      label: 'Básico × Anotador',
      title: 'Modo Básico × Anotador',
      description: 'Supervisão e acompanhamento ao vivo são gratuitos no Modo Básico.',
      highlights: [
        'Ative o modo Anotador quando quiser criar e anotar suas próprias partidas',
        'Inclui 3 partidas grátis; depois planos Responsável Pro ou Família',
        'Ao ativar, um mini tour prático da tela /scoring e do footer é exibido uma vez',
      ],
      targetSelector: '[data-tour="guardian-upgrade-banner"]',
      route: '/responsavel',
    },
  ],
};
