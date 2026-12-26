import type { OnboardingProfileContent } from './onboarding-content.types';
import { GUARDIAN_BILLING_PLANS } from '@/core/billing/billing-plans-guardian';

const formatPrice = (price: number) => `R$ ${price.toFixed(2).replace('.', ',')}/mês`;
const proPlan = GUARDIAN_BILLING_PLANS[0];
const familyPlan = GUARDIAN_BILLING_PLANS[1];

export const RESPONSAVEL_CONTENT: OnboardingProfileContent = {
  label: 'Responsável Legal',
  icon: '🛡️',
  steps: [
    {
      label: 'Seu papel',
      title: 'Seu papel: supervisão pelo ECA',
      description: 'Controle operacional e privacidade do menor sob ECA Digital (Lei 15.211/2025) e LGPD (Art. 14).',
      highlights: [
        'Supervisão ECA, autorizações e histórico gratuitos para todos os dependentes',
        'Monotutela operacional (não afasta o poder familiar civil); disputas têm protocolo cautelar em até 5 dias úteis',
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
        'Aviso automático nos 30 dias antes dos 18 anos (emancipação imediata e guarda probatória por 5 anos)',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Dados',
      title: 'Autorização de dados no clube',
      description: 'Base obrigatória para o registro de partidas pelo gestor e treinador anotador.',
      highlights: [
        'Habilita o registro esportivo e o histórico técnico do dependente',
        'Auditoria nominal completa disponível na aba Acessos',
        'Permanece ativa enquanto durar o vínculo com a academia',
      ],
      targetSelector: '[data-tour="guardian-tab-autorizacoes"]',
      route: '/responsavel',
    },
    {
      label: 'Autorizações',
      title: 'Transmissão, estatísticas e visibilidade',
      description: 'Além dos dados no clube, você controla 3 autorizações opcionais e independentes.',
      highlights: [
        'Transmissão de jogos: revogável (efeito imediato em jogos futuros; em andamento corta ao término). Em partidas abertas, o menor aparece como Atleta #8F2A7B, nunca por iniciais',
        'Estatísticas coletivas: apenas médias agregadas e anônimas (mínimo de 10 jogos/atletas)',
        'Pool público: opcional e oculto por padrão (sem CPF ou contatos)',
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
        'Aba Avisos reúne notificações operacionais e solicitações da academia',
        'Aba Acessos registra quem visualizou os dados para auditoria',
      ],
      targetSelector: '[data-tour="guardian-tab-partidas"]',
      route: '/responsavel',
    },
    {
      label: 'Planos',
      title: 'Modo Básico, Responsável Pro e Família',
      description: 'Supervisão ECA, autorizações e histórico são gratuitos. Criar, anotar e acompanhar ao vivo incluem 3 partidas de degustação.',
      highlights: [
        'Modo Básico: gerencia autorizações, consulta o histórico e conta com 3 partidas de degustação',
        `${proPlan.name} (${formatPrice(proPlan.monthlyPrice)}): 3 partidas grátis; depois você cria, anota e acompanha ao vivo partidas ilimitadas`,
        `${familyPlan.name} (${formatPrice(familyPlan.monthlyPrice)}): titular e até ${familyPlan.quotaAthletes ?? 3} dependentes criando, anotando e acompanhando partidas (Atleta Pro incluído para os dependentes)`,
      ],
      targetSelector: '[data-tour="guardian-upgrade-banner"]',
      route: '/responsavel',
    },
  ],
};
