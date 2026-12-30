/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GuardianAccountStatusCard } from '../guardian-account-status-card';

const mockIssueLink = jest.fn();
const mockProvision = jest.fn();

jest.mock('../guardian-actions.api', () => ({
  issueDependentFirstAccessLinkApi: (...a: unknown[]) => mockIssueLink(...a),
  provisionDependentAccount: (...a: unknown[]) => mockProvision(...a),
}));

describe('GuardianAccountStatusCard', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('mantém o modal aberto após gerar link para o tutor copiar (regressão do bug de fechamento imediato)', async () => {
    mockIssueLink.mockResolvedValue({
      token: 'tok-abc', expiresAt: '2027-01-06T00:00:00.000Z', identifier: 'jr@rkt.local', playerName: 'Junior',
    });
    const onReload = jest.fn();
    render(<GuardianAccountStatusCard playerId="p-1" account={{ hasAccount: false }} onReload={onReload} />);

    fireEvent.click(screen.getByRole('button', { name: /Habilitar Login no Aplicativo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Gerar Link de Acesso/i }));

    await waitFor(() => expect(screen.getByText(/Copiar Link e Login/i)).toBeInTheDocument());
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(screen.getByText('jr@rkt.local')).toBeInTheDocument();
  });

  it('exibe botão Reemitir Link de Primeiro Acesso quando primeiro acesso está pendente', async () => {
    mockIssueLink.mockResolvedValue({
      token: 'tok-reissue', expiresAt: '2027-01-06T00:00:00.000Z', identifier: 'jr@test.com', playerName: 'Junior',
    });
    render(
      <GuardianAccountStatusCard
        playerId="p-1"
        account={{ hasAccount: true, email: 'jr@test.com', mustChangePassword: true }}
        onReload={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Reemitir Link de Primeiro Acesso/i }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Link de Primeiro Acesso' })).toBeInTheDocument());
    expect(mockIssueLink).toHaveBeenCalledWith('p-1');
  });
});
