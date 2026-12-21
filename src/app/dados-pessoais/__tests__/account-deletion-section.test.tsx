/** @jest-environment jsdom */
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AccountDeletionSection } from '../account-deletion-section';

describe('AccountDeletionSection (B.2 cl. 7.3)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('não renderiza para atleta menor de idade', () => {
    const { container } = render(<AccountDeletionSection userId="u-1" minor />);
    expect(container.firstChild).toBeNull();
  });

  it('abre diálogo de confirmação e chama POST /api/users/[id]/anonymize', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'u-1' }) }) as unknown as typeof fetch;

    render(<AccountDeletionSection userId="u-1" minor={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Encerrar minha conta' }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText(/Atleta Anonimizado/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar encerramento' }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/users/u-1/anonymize', { method: 'POST' });
      expect(mockPush).toHaveBeenCalledWith('/login?exit=1');
    });
  });
});
