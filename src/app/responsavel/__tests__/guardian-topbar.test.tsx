/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GuardianTopBar } from '../guardian-topbar';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock('@/lib/auth-client', () => ({
  performLogout: jest.fn(),
}));

jest.mock('@/lib/auth-me-client', () => ({
  fetchAuthMe: jest.fn().mockResolvedValue({
    user: { name: 'Maria Silva' },
    activeContextId: null,
    availableContexts: [],
  }),
}));

describe('GuardianTopBar', () => {
  it('exibe título, nome do usuário e botão único de tema sem badge ou link Minhas Partidas', async () => {
    render(<GuardianTopBar />);

    expect(screen.getByText('Painel do Responsável')).toBeInTheDocument();
    const userNameEl = await screen.findByText('Maria');
    expect(userNameEl).toBeInTheDocument();
    expect(userNameEl).not.toHaveClass('hidden');
    expect(screen.getByTestId('theme-toggle-button')).toBeInTheDocument();
    expect(screen.queryByText(/Responsável Anotador/i)).toBeNull();
    expect(screen.queryByText(/Acompanhante/i)).toBeNull();
    expect(screen.queryByText(/Minhas Partidas/i)).toBeNull();
  });
});
