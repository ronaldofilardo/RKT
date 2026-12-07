/**
 * @jest-environment jsdom
 *
 * Regressão do padrão visual do /suporte: as seções devem seguir o mesmo
 * padrão do /gestor (card de tabela, bordas translúcidas e badges com
 * modificadores de cor "/20"). Utilitários globais de opacidade (opacity-10/20/30)
 * são proibidos: eles desfam texto e linhas inteiros (bug de baixo contraste).
 */
import React from 'react';
import { render } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { ClubesSection } from '../clubes-section';
import { GestoresSection } from '../gestores-section';
import { AvulsosSection } from '../avulsos-section';
import { PasswordResetsSection } from '../password-resets-section';
import type { TrainingCenter, MembershipItem, UserItem } from '../types';

function makeCt(id: string, name: string, status: string): TrainingCenter {
  return {
    id, name, slug: id, status, cnpj: '11122233000191', legalName: 'Razão LTDA', phone: null,
    email: null, address: null, legalRepName: null, legalRepCpf: null, legalRepEmail: null,
    legalRepPhone: null,
  };
}

function classNamesOf(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('*')).map((el) => el.getAttribute('class') ?? '');
}

function expectNoGlobalOpacity(container: HTMLElement) {
  const offending = classNamesOf(container).filter((c) => /\bopacity-\d+\b/.test(c));
  expect(offending).toEqual([]);
}

function expectStandardTableCard(container: HTMLElement) {
  const table = container.querySelector('table');
  expect(table).toBeInTheDocument();
  const card = container.querySelector('.bg-telemetry-card');
  expect(card).toBeInTheDocument();
  expect(card!.contains(table!)).toBe(true);
  expect(card!.className).toContain('rounded-xl');
  expect(card!.className).toContain('border-telemetry-border/20');
}

describe('Padrão visual do /suporte (regressão do bug de baixo contraste)', () => {
  it('ClubesSection: sem opacidade global, com card padrão, badges "/20" e hover do /gestor', () => {
    const { container } = render(
      <ClubesSection
        clubs={[
          makeCt('ct-a', 'Clube Ativo', 'ACTIVE'),
          makeCt('ct-s', 'Clube Suspenso', 'SUSPENDED'),
        ]}
        filter="ALL" onFilterChange={jest.fn()} onApprove={jest.fn()} onSuspend={jest.fn()}
        onReactivate={jest.fn()} onEditClub={jest.fn()}
      />
    );

    expectNoGlobalOpacity(container);
    expectStandardTableCard(container);

    const classes = classNamesOf(container);
    expect(classes.some((c) => c.includes('hover:bg-telemetry-elevated/30'))).toBe(true);
    expect(classes.some((c) => c.includes('bg-telemetry-volt/20') && c.includes('text-telemetry-volt'))).toBe(true);
    expect(classes.some((c) => c.includes('bg-telemetry-error/20') && c.includes('text-telemetry-error'))).toBe(true);
    expect(classes.some((c) => c.includes('p-0 sm:p-6 space-y-6'))).toBe(true);
  });

  it('GestoresSection: sem opacidade global e com card padrão', () => {
    const membership: MembershipItem = { id: 'm1', userId: 'u1', kind: 'GESTOR', ctId: 'ct1', status: 'ACTIVE', createdAt: '2026-01-01' };
    const user: UserItem = { id: 'u1', name: 'Eduardo', email: 'e@x.com', cpf: '1', role: 'GESTOR', canOperate: true, isActive: true, createdAt: '2026-01-01' };

    const { container } = render(
      <ToastProvider>
        <GestoresSection memberships={[membership]} users={[user]} clubs={[makeCt('ct1', 'CT Teste', 'ACTIVE')]} onEdit={jest.fn()} onRefresh={jest.fn()} />
      </ToastProvider>
    );

    expectNoGlobalOpacity(container);
    expectStandardTableCard(container);
  });

  it('AvulsosSection: cards no padrão do /gestor (rounded-xl + shadow + borda translúcida)', () => {
    const { container } = render(
      <AvulsosSection
        athletes={[]}
        clubs={[]}
        totalAthletes={0}
        totalClubs={0}
        users={[]}
        memberships={[]}
      />,
    );

    expectNoGlobalOpacity(container);
    // Escopar ao grupo de filtros: a tabela listada abaixo também usa o card padrão.
    const group = container.querySelector('[role="group"]')!;
    const cards = group.querySelectorAll('button');
    expect(cards).toHaveLength(3);
    cards.forEach((card) => {
      expect(card.className).toContain('rounded-xl');
      expect(card.className).toContain('shadow');
      expect(card.className).toContain('bg-telemetry-card');
      // Ativo usa borda azul; os inativos mantêm a borda translúcida do /gestor.
      expect(card.className).toMatch(/border-telemetry-blue|border-telemetry-border\/20/);
    });
  });

  it('PasswordResetsSection: sem opacidade global e com card padrão', () => {
    const { container } = render(
      <ToastProvider>
        <PasswordResetsSection
          items={[{
            id: 'pr-1',
            userId: 'u1',
            contactHint: '41992415220',
            requestedAt: '2026-12-06T12:00:00.000Z',
            user: { id: 'u1', name: 'Ronaldo', email: 'ronaldo@rkt.com', role: 'COACH' },
          }]}
          onRefresh={jest.fn()}
        />
      </ToastProvider>,
    );

    expectNoGlobalOpacity(container);
    expectStandardTableCard(container);
    const classes = classNamesOf(container);
    expect(classes.some((c) => c.includes('bg-telemetry-blue/20') && c.includes('text-telemetry-blue'))).toBe(true);
  });
});
