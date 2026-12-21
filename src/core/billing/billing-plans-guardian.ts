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
    tooltip: 'Responsável + até 3 dependentes independentes com acesso completo (Atleta Pro).',
    features: [
      { title: 'Criação e anotação ilimitada pelo responsável', included: true },
      { title: 'Até 3 dependentes independentes com Atleta Pro', included: true },
      { title: 'Supervisão ECA e acompanhamento ao vivo', included: true },
    ],
  },
];
