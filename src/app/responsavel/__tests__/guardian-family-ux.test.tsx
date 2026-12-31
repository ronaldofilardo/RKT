/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GuardianTabAcessos } from '../guardian-tab-acessos';
import { GuardianTabAvisos } from '../guardian-tab-avisos';
import { DependentMatchesList } from '../dependent-matches-list';

jest.mock('../use-guardian-access-logs', () => ({
  useGuardianAccessLogs: jest.fn(() => ({
    data: {
      account: { hasAccount: true, email: 'adulto@test.com', mustChangePassword: true, createdAt: '2026-12-30T00:00:00Z' },
      logs: [],
      adultPrivacyRestricted: true,
    },
    loading: false,
    refetch: jest.fn(),
  })),
}));

jest.mock('../use-guardian-indications', () => ({
  useGuardianIndications: jest.fn(() => ({ data: null, loading: false, refetch: jest.fn() })),
}));

import { useGuardianIndications } from '../use-guardian-indications';

const mockUseIndications = useGuardianIndications as jest.MockedFunction<typeof useGuardianIndications>;

describe('Painel do Responsável: UX e privacidade de beneficiários 18+', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('oculta Log de Acessos Recentes para beneficiário 18+ e mantém Status da Conta', () => {
    render(<GuardianTabAcessos playerId="p-adult" isAdultBeneficiary />);

    expect(screen.getByText('Status da Conta de Acesso')).toBeInTheDocument();
    expect(screen.getByText(/Histórico de logins e logouts é exclusivo para menores sob tutela ECA/i)).toBeInTheDocument();
    expect(screen.queryByText(/Log de Acessos Recentes/i)).toBeNull();
  });

  it('exibe nota de gestão direta em Avisos para beneficiário 18+ sem consultar /indications', () => {
    render(<GuardianTabAvisos playerId="p-adult" isAdultBeneficiary />);

    expect(mockUseIndications).toHaveBeenCalledWith(undefined);
    expect(screen.getByText('Gestão direta pelo beneficiário (18+)')).toBeInTheDocument();
  });

  it('renderiza empty state unificado em DependentMatchesList sem mencionar apenas menor', () => {
    render(<DependentMatchesList matches={[]} loading={false} />);

    expect(screen.getByText(/Nenhuma partida registrada para os dependentes ou beneficiários/i)).toBeInTheDocument();
    expect(screen.queryByText(/Partidas do Menor/i)).toBeNull();
  });
});
