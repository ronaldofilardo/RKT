/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { FinanceiroUserRow } from '../financeiro-user-row';
import type { FinancialUserItem } from '../financeiro-types';

const baseUser: FinancialUserItem = {
  id: 'u1',
  subscriptionId: 'sub1',
  name: 'Roberto Silva',
  email: 'roberto@tenis.com',
  cpf: '123.456.789-00',
  role: 'TREINADOR',
  createdAt: '2026-01-01T00:00:00.000Z',
  clubName: 'CT Morumbi',
  status: 'ACTIVE',
  planTier: 'COACH_START',
  planName: 'Coach Start',
  cycle: 'MONTHLY',
  billingType: 'PIX',
  monthlyFee: 49.99,
  dueDate: '2026-12-15T00:00:00.000Z',
  nextAdjustmentAt: null,
  daysUntilAdjustment: null,
  adjustmentUrgency: 'NONE',
  reajusteNotifiedAt: null,
  matchesUsed: 5,
  matchesLimit: null,
  daysRemaining: null,
  canCreateMatch: true,
  message: 'Plano ativo.',
};

function renderRow(user: FinancialUserItem) {
  return render(
    <table>
      <tbody>
        <FinanceiroUserRow user={user} />
      </tbody>
    </table>,
  );
}

describe('FinanceiroUserRow', () => {
  it('renderiza dados cadastrais e badges do usuário ativo', () => {
    renderRow(baseUser);
    expect(screen.getByText('Roberto Silva')).toBeInTheDocument();
    expect(screen.getByText('CT Morumbi')).toBeInTheDocument();
    expect(screen.getByText('ATIVO')).toBeInTheDocument();
    expect(screen.getByText('Coach Start')).toBeInTheDocument();
    expect(screen.getByText('R$ 49,99/mês')).toBeInTheDocument();
  });

  it('renderiza conta isenta sem exibir Gratuito', () => {
    renderRow({
      ...baseUser,
      id: 'u2',
      subscriptionId: null,
      status: 'EXEMPT',
      planTier: null,
      planName: 'Isento (Clube)',
      cycle: null,
      billingType: null,
      monthlyFee: 0,
      dueDate: null,
    });
    expect(screen.getByText('ISENTO')).toBeInTheDocument();
    expect(screen.getByText('Isento')).toBeInTheDocument();
    expect(screen.queryByText('Gratuito')).not.toBeInTheDocument();
  });

  it('renderiza conta encerrada com Acesso encerrado e sem Gratuito', () => {
    renderRow({
      ...baseUser,
      id: 'u3',
      subscriptionId: null,
      status: 'CLOSED',
      planTier: null,
      planName: 'Conta Encerrada',
      cycle: null,
      billingType: null,
      monthlyFee: 0,
      dueDate: null,
      canCreateMatch: false,
    });
    expect(screen.getByText('ENCERRADA')).toBeInTheDocument();
    expect(screen.getByText('Acesso encerrado')).toBeInTheDocument();
    expect(screen.queryByText('Gratuito')).not.toBeInTheDocument();
  });

  it('renderiza membro vinculado ao clube como Via clube', () => {
    renderRow({
      ...baseUser,
      id: 'u4',
      subscriptionId: null,
      planTier: null,
      planName: 'Via clube',
      cycle: null,
      billingType: null,
      monthlyFee: 0,
      dueDate: null,
    });
    expect(screen.getAllByText('Via clube')).toHaveLength(2);
    expect(screen.queryByText('Gratuito')).not.toBeInTheDocument();
  });

  it('renderiza múltiplos chips de perfil e usa fallback role quando profiles ausente', () => {
    renderRow({
      ...baseUser,
      id: 'u5',
      profiles: ['Gestor', 'Treinador (Clube e Particular)'],
    });
    expect(screen.getByText('Gestor')).toBeInTheDocument();
    expect(screen.getByText('Treinador (Clube e Particular)')).toBeInTheDocument();
    expect(screen.queryByText('TREINADOR')).not.toBeInTheDocument();
  });
});
