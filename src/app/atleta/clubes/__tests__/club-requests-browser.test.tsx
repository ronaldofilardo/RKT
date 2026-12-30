/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { ClubRequestsBrowser } from '../club-requests-browser';
import type { ClubOption } from '../club-request-item';

const ITEMS: ClubOption[] = [
  { id: 'ct-1', kind: 'CT', name: 'Clube Alpha', city: 'Campinas', state: 'SP', linkStatus: 'PENDING' },
  { id: 'ct-2', kind: 'CT', name: 'Clube Beta', city: 'São Paulo', state: 'SP', linkStatus: null },
];

describe('ClubRequestsBrowser', () => {
  it('exibe aviso e desabilita Solicitar vínculo nos demais itens quando há solicitação pendente', () => {
    render(
      <ClubRequestsBrowser
        items={ITEMS}
        filter="ALL"
        query=""
        hasPending={true}
        loading={false}
        submittingId={null}
        feedback={null}
        onFilterChange={jest.fn()}
        onQueryChange={jest.fn()}
        onSearch={jest.fn()}
        onRequest={jest.fn()}
      />,
    );
    expect(screen.getByText(/já possui uma solicitação pendente/i)).toBeInTheDocument();
    expect(screen.getByText('Solicitação pendente')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Solicitar vínculo' })).toBeDisabled();
  });

  it('mantém Solicitar vínculo habilitado quando não há solicitação pendente', () => {
    render(
      <ClubRequestsBrowser
        items={[ITEMS[1]]}
        filter="ALL"
        query=""
        hasPending={false}
        loading={false}
        submittingId={null}
        feedback={null}
        onFilterChange={jest.fn()}
        onQueryChange={jest.fn()}
        onSearch={jest.fn()}
        onRequest={jest.fn()}
      />,
    );
    expect(screen.queryByText(/já possui uma solicitação pendente/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Solicitar vínculo' })).toBeEnabled();
  });
});
