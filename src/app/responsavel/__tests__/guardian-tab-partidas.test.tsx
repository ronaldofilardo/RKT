/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GuardianTabPartidas } from '../guardian-tab-partidas';

const mockFetchAuthMe = jest.fn().mockResolvedValue({ user: { id: 'u1' } });

jest.mock('@/lib/auth-me-client', () => ({
  fetchAuthMe: () => mockFetchAuthMe(),
}));

describe('GuardianTabPartidas', () => {
  it('exibe link Nova partida sem usar o rótulo Anotar partida', async () => {
    render(<GuardianTabPartidas matches={[]} loading={false} canCreateMatch />);

    await waitFor(() => expect(mockFetchAuthMe).toHaveBeenCalled());
    const link = screen.getByRole('link', { name: /Nova partida/i });
    expect(link).toHaveAttribute('href', '/responsavel/match/new');
    expect(screen.queryByRole('link', { name: /Anotar partida/i })).toBeNull();
  });
});
