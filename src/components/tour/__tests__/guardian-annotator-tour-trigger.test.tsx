/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { GuardianAnnotatorTourTrigger } from '../guardian-annotator-tour-trigger';
import { clearAuthMeCache } from '@/lib/auth-me-client';
import { isGuardianAnnotatorTourDone, markGuardianAnnotatorTourDone } from '@/lib/onboarding-tour-flags';

function mockAuthUser(id: string) {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => ({ user: { id, role: 'RESPONSAVEL', name: 'Resp', mustChangePassword: false } }),
  });
}

describe('GuardianAnnotatorTourTrigger', () => {
  beforeEach(() => {
    clearAuthMeCache();
    window.localStorage.clear();
    global.fetch = jest.fn() as jest.Mock;
  });

  it('não exibe o convite quando canOperate é false', () => {
    render(<GuardianAnnotatorTourTrigger canOperate={false} />);
    expect(screen.queryByRole('complementary', { name: /Mini tour/i })).not.toBeInTheDocument();
  });

  it('exibe link para o mini tour quando canOperate é true e flag não está marcada', async () => {
    mockAuthUser('g-1');
    render(<GuardianAnnotatorTourTrigger canOperate />);

    const link = await screen.findByRole('link', { name: 'Ver mini tour' });
    expect(link).toHaveAttribute('href', '/onboarding?mode=guardian-annotator&next=/responsavel');
  });

  it('oculta e persiste flag local ao clicar em Agora não', async () => {
    mockAuthUser('g-2');
    render(<GuardianAnnotatorTourTrigger canOperate />);

    fireEvent.click(await screen.findByRole('button', { name: 'Agora não' }));
    await waitFor(() => expect(screen.queryByRole('complementary', { name: /Mini tour/i })).not.toBeInTheDocument());
    expect(isGuardianAnnotatorTourDone('g-2')).toBe(true);
  });

  it('não exibe quando a flag local já está marcada', async () => {
    markGuardianAnnotatorTourDone('g-3');
    mockAuthUser('g-3');
    render(<GuardianAnnotatorTourTrigger canOperate />);

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(screen.queryByRole('complementary', { name: /Mini tour/i })).not.toBeInTheDocument();
  });
});
