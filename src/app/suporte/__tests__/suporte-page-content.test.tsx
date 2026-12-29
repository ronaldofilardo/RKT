/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import SuportePageContent from '../suporte-page-content';
import type { SuporteData, TrainingCenter, UserItem, MembershipItem } from '../types';

const mockChrome = jest.fn();
jest.mock('@/app/dashboard/components/DashboardChrome', () => ({
  DashboardChrome: (props: Record<string, unknown>) => { mockChrome(props); return <header data-testid="chrome" />; },
}));

function makeCt(id: string, name: string, status: string): TrainingCenter {
  return {
    id, name, slug: id, status, cnpj: null, legalName: null, phone: null, email: null,
    address: null, legalRepName: null, legalRepCpf: null, legalRepEmail: null, legalRepPhone: null,
  };
}

function makeUser(id: string, extra: Partial<UserItem> = {}): UserItem {
  return {
    id, name: `${id} Pessoa`, email: `${id}@x.com`, cpf: '1', role: 'ANNOTATOR',
    canOperate: false, isActive: true, createdAt: '2026-01-01', ...extra,
  };
}

const data: SuporteData = {
  clubs: [makeCt('ct-s', 'Clube Suspenso', 'SUSPENDED'), makeCt('ct-a', 'Clube Ativo', 'ACTIVE')],
  users: [
    makeUser('u1', { name: 'Gestor Uno' }),
    makeUser('u2', { name: 'Dona Maria Resp', hasGuardianLink: true }),
    makeUser('u3', { name: 'Coach Particular' }),
    makeUser('u4', { name: 'Caio Atleta', hasPlayer: true, hasPlayerCt: false }),
    makeUser('u5', { name: 'Atleta de Clube', hasPlayer: true, hasPlayerCt: true }),
  ],
  memberships: [
    { id: 'm1', userId: 'u1', kind: 'GESTOR', ctId: 'ct-a', status: 'ACTIVE', createdAt: '2026-01-01' } as MembershipItem,
    { id: 'm2', userId: 'u3', kind: 'TREINADOR', ctId: null, status: 'ACTIVE', createdAt: '2026-01-01' } as MembershipItem,
  ],
  externos: null,
  passwordResets: [
    {
      id: 'pr-1', userId: 'u2', contactHint: '41992415220', requestedAt: '2026-12-06T15:00:00.000Z',
      user: { id: 'u2', name: 'Dona Maria Resp', email: 'u2@x.com', role: 'ANNOTATOR' },
    },
  ],
};

function renderPage(overrides: Record<string, unknown> = {}) {
  return render(
    <ToastProvider>
      <SuportePageContent data={data} loading={false} error={null} setError={jest.fn()} onRetry={jest.fn()} {...overrides} />
    </ToastProvider>,
  );
}

afterEach(() => {
  window.history.replaceState({}, '', '/suporte');
});

describe('SuportePageContent (Painel do Suporte)', () => {
  it('renderiza o chrome e os 3 cards de estatísticas sem contar atleta de clube em Contas PF', async () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Painel do Suporte' })).toBeInTheDocument();
    await waitFor(() => expect(mockChrome).toHaveBeenCalledWith(expect.objectContaining({ title: 'Painel do Suporte' })));

    const cardValue = (label: string) => {
      const card = screen.getByText(label, { selector: 'p' }).closest('div')!;
      return within(card).getByText(/^\d+$/);
    };
    expect(cardValue('Total de Academias')).toHaveTextContent('2');
    expect(cardValue('Total de Gestores')).toHaveTextContent('1');
    expect(cardValue('Contas PF')).toHaveTextContent('3');
  });

  it('exibe academias em cards clicáveis, abre drawer com gestor e não possui aba Gestores separada', () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ items: [] }) }) as unknown as typeof fetch;
    renderPage();
    expect(screen.getByText('Gestão de Academias')).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Gestores' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Abrir detalhes de Clube Ativo' }));
    expect(screen.getByText('Gestor Uno')).toBeInTheDocument();
  });

  it('aba Contas PF lista Atletas Independentes, Responsáveis e Treinadores Particulares sem atletas de clube', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Contas PF' }));

    expect(screen.getByText('Caio Atleta')).toBeInTheDocument();
    expect(screen.queryByText('Atleta de Clube')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Responsáveis/ }));
    expect(screen.getByText('Dona Maria Resp')).toBeInTheDocument();
    expect(screen.queryByText('Caio Atleta')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Treinadores Particulares/ }));
    expect(screen.getByText('Coach Particular')).toBeInTheDocument();
  });

  it('redireciona ?module=gestores para Academias e ?module=contas-pf para Contas PF', async () => {
    window.history.replaceState({}, '', '/suporte?module=gestores');
    const first = renderPage();
    await waitFor(() => expect(screen.getByText('Gestão de Academias')).toBeInTheDocument());
    first.unmount();

    window.history.replaceState({}, '', '/suporte?module=contas-pf');
    renderPage();
    await waitFor(() => expect(screen.getByText('Caio Atleta')).toBeInTheDocument());
  });

  it('exibe badge e aba Pedidos de Senha com solicitações pendentes', () => {
    renderPage();
    const tabBtn = screen.getByRole('tab', { name: /Pedidos de Senha/ });
    expect(within(tabBtn).getByText('1')).toBeInTheDocument();
    fireEvent.click(tabBtn);
    expect(screen.getByText('Pedidos de Redefinição de Senha')).toBeInTheDocument();
  });
});
