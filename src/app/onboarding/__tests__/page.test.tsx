/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import OnboardingPage from '../page';
import { clearAuthMeCache } from '@/lib/auth-me-client';
import { areaTourDismissedKey, areaTourSessionKey } from '@/lib/onboarding-tour-flags';

const mockReplace = jest.fn();
const mockPush = jest.fn();
const mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => mockSearchParams,
}));

function mockMe(data: Record<string, unknown>) {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => ({
      user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: null },
      activeArea: 'ATLETA',
      availableAreas: [],
      ...data,
    }),
  });
}

function advanceTimes(times: number) {
  Array.from({ length: times }).forEach(() => {
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
  });
}

describe('OnboardingPage', () => {
  beforeEach(() => {
    clearAuthMeCache();
    window.localStorage.clear();
    window.sessionStorage.clear();
    global.fetch = jest.fn() as jest.Mock;
    mockReplace.mockClear();
    mockSearchParams.delete('next');
    mockSearchParams.delete('perfil');
    mockSearchParams.delete('replay');
    mockSearchParams.delete('mode');
  });

  it('concluir sem marcar checkbox pula só na sessão atual', async () => {
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: '2026-12-07T10:00:00Z' } });
    render(<OnboardingPage />);

    expect(await screen.findByText('Início e menu')).toBeInTheDocument();
    advanceTimes(5);
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(window.sessionStorage.getItem(areaTourSessionKey('u-1', 'ATLETA'))).toBe('1');
    expect(window.localStorage.getItem(areaTourDismissedKey('u-1', 'ATLETA'))).toBeNull();
  });

  it('concluir marcando checkbox desativa o tour apenas para aquela área', async () => {
    mockMe({});
    render(<OnboardingPage />);

    await screen.findByText('Início e menu');
    fireEvent.click(screen.getByRole('checkbox', { name: /Não mostrar esta introdução novamente/i }));
    advanceTimes(5);
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(window.localStorage.getItem(areaTourDismissedKey('u-1', 'ATLETA'))).toBe('1');
    expect(window.localStorage.getItem(areaTourDismissedKey('u-1', 'GESTOR'))).toBeNull();
  });

  it('permite rever o tour com replay=1 mesmo após marcar não mostrar', async () => {
    window.localStorage.setItem(areaTourDismissedKey('u-1', 'ATLETA'), '1');
    mockSearchParams.set('replay', '1');
    mockMe({});
    render(<OnboardingPage />);

    expect(await screen.findByText('Início e menu')).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('exibe 6 passos do responsável com ECA e autorizações', async () => {
    mockMe({ activeArea: 'RESPONSAVEL', user: { id: 'u-2', role: 'RESPONSAVEL', name: 'Pai', onboardedAt: null } });
    render(<OnboardingPage />);

    expect(await screen.findByText('Seu papel: supervisão pelo ECA')).toBeInTheDocument();
    advanceTimes(5);
    expect(screen.getByText('Modo Básico, Responsável Pro e Família')).toBeInTheDocument();
  });
});
