import type { PlanDefinition } from '@/types/billing';

export const GUARDIAN_BILLING_PLANS: PlanDefinition[] = [
  {
    id: 'RESPONSAVEL_PRO',
    name: 'Responsável Pro',
    target: 'RESPONSAVEL',
    monthlyPrice: 19.99,
    yearlyPrice: 199.99,
    quotaAthletes: 0,
    quotaCoaches: 0,
    quotaMatches: null,
    tooltip: 'O responsável cria e anota partidas ilimitadas para acompanhar a evolução dos filhos.',
    features: [
      { title: 'Criação e anotação ilimitada pelo responsável', included: true },
      { title: 'Supervisão ECA e acompanhamento ao vivo', included: true },
      { title: 'Histórico completo e relatórios', included: true },
    ],
  },
  {
    id: 'FAMILY',
    name: 'Família',
    target: 'RESPONSAVEL',
    monthlyPrice: 29.99,
    yearlyPrice: 299.99,
    quotaAthletes: 3,
    quotaCoaches: 0,
    quotaMatches: null,
    tooltip: 'Titular e até 3 dependentes criando, anotando e acompanhando partidas (Atleta Pro incluído para os dependentes).',
    features: [
      { title: 'Titular e até 3 dependentes criando e anotando partidas', included: true },
      { title: 'Atleta Pro incluído para até 3 dependentes', included: true },
      { title: 'Supervisão ECA e acompanhamento ao vivo', included: true },
    ],
  },
];
