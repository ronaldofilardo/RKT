/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import SuportePageContent from '../suporte-page-content';
import type { SuporteData, TrainingCenter, UserItem, MembershipItem, ExternosData } from '../types';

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

const externos: ExternosData = {
  athletes: [
    {
      id: 'e1', name: 'Juca Externo', club: 'TCC', city: 'São Paulo', state: 'SP',
      gender: 'MALE', age: 17, rankings: null, createdAt: '2026-01-01T00:00:00.000Z',
      createdByName: 'Ronaldo', createdByEmail: null,
    },
  ],
  clubs: [{ club: 'TCC', city: 'São Paulo', state: 'SP', status: null, inSystem: false }],
  totalAthletes: 1,
  totalClubs: 1,
};

const data: SuporteData = {
  clubs: [makeCt('ct-s', 'Clube Suspenso', 'SUSPENDED'), makeCt('ct-a', 'Clube Ativo', 'ACTIVE')],
  users: [
    makeUser('u1', { name: 'Gestor Uno' }),
    makeUser('u2', { name: 'Ana Avulsa' }),
    makeUser('u3', { name: 'Bruno Avulso' }),
    // Conta de atleta sem clube: entra em "Atletas Avulsos", nunca em espectadores.
    makeUser('u4', { name: 'Caio Atleta', hasPlayer: true, hasPlayerCt: false }),
  ],
  memberships: [
    { id: 'm1', userId: 'u1', kind: 'GESTOR', ctId: 'ct-a', status: 'ACTIVE', createdAt: '2026-01-01' } as MembershipItem,
  ],
  externos,
  passwordResets: [
    {
      id: 'pr-1',
      userId: 'u2',
      contactHint: '41992415220',
      requestedAt: '2026-12-06T15:00:00.000Z',
      user: { id: 'u2', name: 'Ana Avulsa', email: 'u2@x.com', role: 'ANNOTATOR' },
    },
  ],
};

function renderPage(overrides: Record<string, unknown> = {}) {
  return render(
    <ToastProvider>
      <SuportePageContent data={data} loading={false} error={null} setError={jest.fn()} onRetry={jest.fn()} {...overrides} />
    </ToastProvider>
  );
}

afterEach(() => {
  window.history.replaceState({}, '', '/suporte');
});

describe('SuportePageContent (página do Painel do Suporte)', () => {
  it('renderiza o chrome com o título "Painel do Suporte"', async () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Painel do Suporte' })).toBeInTheDocument();
    await waitFor(() => expect(mockChrome).toHaveBeenCalledWith(expect.objectContaining({ title: 'Painel do Suporte' })));
  });

  it('exibe os cards de estatísticas com as contagens corretas', () => {
    renderPage();
    const cardValue = (label: string) => {
      const card = screen.getByText(label, { selector: 'p' }).closest('div')!;
      return within(card).getByText(/^\d+$/);
    };
    expect(cardValue('Total de Academias')).toHaveTextContent('2');
    expect(cardValue('Total de Gestores')).toHaveTextContent('1');
    expect(cardValue('Contas Independentes')).toHaveTextContent('3');
    expect(cardValue('Atletas Avulsos (Sem Conta)')).toHaveTextContent('1');
  });

  it('abre por padrão a aba Academias', () => {
    renderPage();
    expect(screen.getByText('Gestão de Academias')).toBeInTheDocument();
    expect(screen.queryByText('Gestão de Gestores')).not.toBeInTheDocument();
  });

  it('troca para a aba Gestores ao clicar', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Gestores' }));
    expect(screen.getByText('Gestão de Gestores')).toBeInTheDocument();
    expect(screen.queryByText('Gestão de Academias')).not.toBeInTheDocument();
  });

  it('separa Atletas Independentes (com conta) de Atletas Avulsos (sem conta)', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Independentes & Avulsos' }));

    expect(screen.getByText('Atletas Independentes')).toBeInTheDocument();
    expect(screen.getByText('Atletas Avulsos')).toBeInTheDocument();
    expect(screen.getByText('Treinadores Particulares')).toBeInTheDocument();
    expect(screen.getByText('Anotadores Independentes')).toBeInTheDocument();

    expect(screen.getByText('Atletas Independentes (com conta, sem clube) (1)')).toBeInTheDocument();
    expect(screen.getByText('Caio Atleta')).toBeInTheDocument();
    expect(screen.queryByText('Juca Externo')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Atletas Avulsos/ }));
    expect(screen.getByText('Atletas Sem Conta (1)')).toBeInTheDocument();
    expect(screen.getByText('Juca Externo')).toBeInTheDocument();
    expect(screen.getByText('Clubes Mencionados (1)')).toBeInTheDocument();
  });

  it('filtra a lista ao clicar no card Treinadores Particulares', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Independentes & Avulsos' }));
    fireEvent.click(screen.getByRole('button', { name: /Treinadores Particulares/ }));

    expect(screen.getByText('Nenhum treinador particular encontrado.')).toBeInTheDocument();
    expect(screen.queryByText('Atletas Sem Conta (1)')).not.toBeInTheDocument();
    expect(screen.queryByText('Juca Externo')).not.toBeInTheDocument();
  });

  it('filtra a lista ao clicar no card Anotadores Independentes', () => {
    renderPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Independentes & Avulsos' }));
    fireEvent.click(screen.getByRole('button', { name: /Anotadores Independentes/ }));

    expect(screen.getByText('Ana Avulsa')).toBeInTheDocument();
    expect(screen.getByText('Bruno Avulso')).toBeInTheDocument();
    expect(screen.queryByText('Gestor Uno')).not.toBeInTheDocument();
    expect(screen.queryByText('Caio Atleta')).not.toBeInTheDocument();
    expect(screen.queryByText('Juca Externo')).not.toBeInTheDocument();
  });

  it('a antiga ?module=externos abre diretamente o filtro Atletas Avulsos (Sem Conta)', async () => {
    window.history.replaceState({}, '', '/suporte?module=externos');
    renderPage();
    await waitFor(() => expect(screen.getByText('Atletas Sem Conta (1)')).toBeInTheDocument());
    expect(screen.queryByText('Gestão de Academias')).not.toBeInTheDocument();
  });

  it('abre o módulo indicado no parâmetro ?module= da URL', async () => {
    window.history.replaceState({}, '', '/suporte?module=gestores');
    renderPage();
    await waitFor(() => expect(screen.getByText('Gestão de Gestores')).toBeInTheDocument());
    expect(screen.queryByText('Gestão de Academias')).not.toBeInTheDocument();
  });

  it('mostra o estado de carregamento', () => {
    const { container } = renderPage({ loading: true, data: null });
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('mostra o estado de erro com mensagem', () => {
    renderPage({ error: 'Falha ao carregar', data: null });
    expect(screen.getByText('Erro')).toBeInTheDocument();
    expect(screen.getByText('Falha ao carregar')).toBeInTheDocument();
  });

  it('exibe badge e aba Pedidos de Senha com solicitações pendentes', () => {
    renderPage();
    const tabBtn = screen.getByRole('tab', { name: /Pedidos de Senha/ });
    expect(within(tabBtn).getByText('1')).toBeInTheDocument();

    fireEvent.click(tabBtn);
    expect(screen.getByText('Pedidos de Redefinição de Senha')).toBeInTheDocument();
    expect(screen.getByText('41992415220')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Emitir link (30 min)' })).toBeInTheDocument();
  });
});
