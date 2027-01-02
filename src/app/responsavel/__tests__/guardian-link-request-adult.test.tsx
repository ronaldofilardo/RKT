/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { DependentLinkRequestInline } from '../dependent-link-request-inline';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

jest.mock('../guardian-entity-combobox', () => ({
  GuardianEntityCombobox: () => <div data-testid="entity-combobox" />,
}));

const makeDep = (overrides: Partial<DependentSummary> = {}): DependentSummary => ({
  playerId: 'p1', name: 'Dependente', nickname: null, relation: 'PAI',
  birthDate: null, daysUntilMajority: null, trainingCenterName: 'Sem Academia vinculada',
  trainingCenterId: null, consents: { DATA: true, BROADCAST: false, STATS: false },
  acceptedLinks: [], isAdultBeneficiary: false, ...overrides,
});

describe('DependentLinkRequestInline', () => {
  it('não renderiza solicitação de vínculo para beneficiário 18+ (FAMILY_ADULT)', () => {
    render(<DependentLinkRequestInline dependent={makeDep({ isAdultBeneficiary: true })} />);
    expect(screen.queryByRole('button', { name: /Vincular a clube ou treinador/i })).toBeNull();
  });

  it('renderiza botão para menor sem vínculo ativo', () => {
    render(<DependentLinkRequestInline dependent={makeDep({ isAdultBeneficiary: false })} />);
    expect(screen.getByRole('button', { name: /Vincular a clube ou treinador/i })).toBeInTheDocument();
  });
});
