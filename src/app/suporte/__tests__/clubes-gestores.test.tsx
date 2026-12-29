/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { ClubesSection } from '../clubes-section';
import type { MembershipItem, UserItem, TrainingCenter } from '../types';

function makeUser(overrides: Partial<UserItem> = {}): UserItem {
  return {
    id: 'u1', name: 'Eduardo Gestor', email: 'eduardo@x.com', cpf: '12345678901',
    role: 'ANNOTATOR', canOperate: true, isActive: true, createdAt: '2026-01-01',
    ...overrides,
  };
}

function makeMembership(overrides: Partial<MembershipItem> = {}): MembershipItem {
  return {
    id: 'm1', userId: 'u1', kind: 'GESTOR', ctId: 'ct1', status: 'ACTIVE', createdAt: '2026-01-01',
    ...overrides,
  };
}

const club: TrainingCenter = {
  id: 'ct1', name: 'CT Teste', slug: 'ct-teste', status: 'ACTIVE', cnpj: '11122233000191',
  legalName: 'CT Teste LTDA', phone: null, email: null, address: null,
  legalRepName: null, legalRepCpf: null, legalRepEmail: null, legalRepPhone: null,
};

function renderWithGestores(memberships: MembershipItem[], users: UserItem[], clubs: TrainingCenter[] = [club]) {
  return render(
    <ToastProvider>
      <ClubesSection
        clubs={clubs} memberships={memberships} users={users} filter="ALL"
        onFilterChange={jest.fn()} onSuspend={jest.fn()} onReactivate={jest.fn()}
        onEditClub={jest.fn()} onConfirmClosure={jest.fn()} onRejectClosure={jest.fn()}
        onEditUser={jest.fn()} onRefresh={jest.fn()}
      />
    </ToastProvider>,
  );
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      items: [
        { playerId: 'p1', status: 'ACTIVE', player: { name: 'Lucas Atleta' } },
        { playerId: 'p2', status: 'ACTIVE', player: { name: 'Mariana Tênis' } },
        { playerId: 'p3', status: 'ENDED', player: { name: 'Ex Atleta' } },
      ],
    }),
  }) as unknown as typeof fetch;
});

describe('ClubesSection — Drawer da Academia (Gestor + Atletas somente nomes)', () => {
  it('abre o drawer ao clicar no card da academia listando gestor com dados e atletas ativos somente pelos nomes', async () => {
    renderWithGestores(
      [makeMembership(), makeMembership({ id: 'm2', userId: 'u2', kind: 'TREINADOR' })],
      [makeUser(), makeUser({ id: 'u2', name: 'Treinador Não Gestor' })],
    );

    fireEvent.click(screen.getByRole('button', { name: 'Abrir detalhes de CT Teste' }));

    expect(screen.getByRole('dialog', { name: 'Detalhes de CT Teste' })).toBeInTheDocument();
    expect(screen.getByText('Eduardo Gestor')).toBeInTheDocument();
    expect(screen.getByText('123.456.789-01')).toBeInTheDocument();
    expect(screen.getByText('eduardo@x.com')).toBeInTheDocument();
    expect(screen.queryByText('Treinador Não Gestor')).not.toBeInTheDocument();

    expect(await screen.findByText('Lucas Atleta')).toBeInTheDocument();
    expect(screen.getByText('Mariana Tênis')).toBeInTheDocument();
    expect(screen.queryByText('Ex Atleta')).not.toBeInTheDocument();
  });

  it('exibe seção auxiliar para gestores sem academia vinculada', () => {
    renderWithGestores([makeMembership({ ctId: null, status: 'SUSPENDED' })], [makeUser()]);

    expect(screen.getByText('Gestores sem academia vinculada (1)')).toBeInTheDocument();
    expect(screen.getByText('Suspenso')).toBeInTheDocument();
  });

  it('gera link de senha e revoga sessões a partir do drawer', async () => {
    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url === '/api/support/password-resets') {
        return Promise.resolve({ ok: true, json: async () => ({ token: 'tok123', expiresAt: '2026-11-01T00:00:00Z' }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({ items: [] }) });
    });
    renderWithGestores([makeMembership()], [makeUser()]);

    fireEvent.click(screen.getByRole('button', { name: 'Abrir detalhes de CT Teste' }));
    fireEvent.click(screen.getByRole('button', { name: 'Link Senha' }));
    expect(await screen.findByText('Link de Redefinição de Senha')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Encerrar Sessões' }));
    expect(await screen.findByText('Deseja derrubar todas as sessões ativas de Eduardo Gestor?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Revogar sessões' }));
    expect(await screen.findByText(/foram revogadas com sucesso/)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith('/api/users/u1/revoke-sessions', { method: 'POST' });
  });

  it('exibe Encerrado e desabilita ações de gestor no drawer de clube encerrado', async () => {
    const closedClub: TrainingCenter = { ...club, id: 'ct-closed', name: 'CT Encerrado', status: 'SUSPENDED', closureStatus: 'APPROVED' };
    renderWithGestores([makeMembership({ ctId: 'ct-closed', status: 'ENDED' })], [makeUser({ isActive: false })], [closedClub]);

    fireEvent.click(screen.getByRole('button', { name: 'Abrir detalhes de CT Encerrado' }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    expect(screen.getByText('Encerrado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Link Senha' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Encerrar Sessões' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Editar Gestor' })).toBeDisabled();
  });
});
