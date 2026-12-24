/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import type { PlanDefinition } from '@/types/billing';
import { PlansDirectory } from '../plans-directory';

const SAMPLE_PLANS: PlanDefinition[] = [
  {
    id: 'ATLETA_PRO',
    name: 'Atleta Pro',
    target: 'ATLETA_INDEPENDENTE',
    monthlyPrice: 29.9,
    yearlyPrice: 299,
    quotaAthletes: 1,
    quotaCoaches: null,
    quotaMatches: null,
    tooltip: 'Plano individual completo',
    features: [{ title: 'Relatórios avançados', included: true }],
    poolMinGames: 12,
    poolMinAthletes: 15,
  },
  {
    id: 'CT_PERFORMANCE',
    name: 'Academia Performance',
    target: 'GESTOR_CT',
    monthlyPrice: 399,
    yearlyPrice: 3990,
    quotaAthletes: 25,
    quotaCoaches: 5,
    quotaMatches: null,
    extraAthletePrice: 12,
    extraCoachPrice: 40,
    tooltip: 'Para academias em crescimento',
    features: [{ title: 'Painel do Gestor', included: true }],
  },
];

describe('PlansDirectory', () => {
  it('renderiza planos gratuitos, agrupamento por perfil, franquias, extras e pool', () => {
    render(<PlansDirectory plans={SAMPLE_PLANS} />);

    expect(screen.getByText('Planos gratuitos')).toBeInTheDocument();
    expect(screen.getByText('Atleta Pro')).toBeInTheDocument();
    expect(screen.getByText('Academia Performance')).toBeInTheDocument();
    expect(screen.getByText(/Atletas: 25/)).toBeInTheDocument();
    expect(screen.getByText(/Treinadores: 5/)).toBeInTheDocument();
    expect(screen.getByText(/Atleta extra:/)).toBeInTheDocument();
    expect(screen.getByText(/Treinador extra:/)).toBeInTheDocument();
    expect(screen.getByText(/mín\. 12 jogos \/ 15 atletas/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FAQ de Conta, planos e SLA' })).toHaveAttribute('href', '/help/faq');
  });

  it('omite grupos sem planos ativos e mantém seção de gratuitos', () => {
    render(<PlansDirectory plans={[]} />);
    expect(screen.getByText('Planos gratuitos')).toBeInTheDocument();
    expect(screen.queryByText('Atleta Pro')).not.toBeInTheDocument();
  });
});
