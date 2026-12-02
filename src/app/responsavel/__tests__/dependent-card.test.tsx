/** @jest-environment jsdom */
import { render, screen, fireEvent } from '@testing-library/react';
import { DependentCard } from '../dependent-card';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

const DEPENDENT: DependentSummary = {
  playerId: 'p-1',
  name: 'Lucas Silva',
  nickname: null,
  relation: 'Pai',
  birthDate: '2008-12-20T00:00:00.000Z',
  daysUntilMajority: 18,
  trainingCenterName: 'CT Central',
  trainingCenterId: 'ct-1',
  consents: { DATA: true, BROADCAST: true, STATS: false },
};

describe('DependentCard (B.3 cl. 5.3 e cl. 7.2)', () => {
  it('exibe aviso de maioridade e modal de não-retroatividade antes de revogar BROADCAST', () => {
    const onToggle = jest.fn();
    render(<DependentCard dependent={DEPENDENT} mutatingId={null} onToggle={onToggle} canOperate />);

    expect(screen.getByText(/completará 18 anos em 18 dia\(s\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Autorizado/i }));
    expect(onToggle).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText(/não retroage a registros/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar revogação' }));
    expect(onToggle).toHaveBeenCalledWith('p-1', 'BROADCAST', true);
  });

  it('exibe solicitações de vínculo aceitas junto às Autorizações de Uso', () => {
    const withLink: DependentSummary = {
      ...DEPENDENT,
      acceptedLinks: [{ id: 'l-1', kind: 'CT', name: 'CT Central', since: '2026-12-01T10:00:00Z' }],
    };
    render(<DependentCard dependent={withLink} mutatingId={null} onToggle={jest.fn()} canOperate />);
    expect(screen.getByText('Solicitações de Vínculo Aceitas')).toBeInTheDocument();
    expect(screen.getByText('1 ativo(s)')).toBeInTheDocument();
  });
});
