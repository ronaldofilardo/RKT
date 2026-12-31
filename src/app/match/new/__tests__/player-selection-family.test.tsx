/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { PlayerSelection } from '../components/PlayerSelection';
import type { Athlete } from '../types';

const FAMILY_MINOR: Athlete = { id: 'p-minor', name: 'Junior Familia', createdAt: '' };
const FAMILY_ADULT: Athlete = { id: 'p-spouse', name: 'Maria Familia', createdAt: '' };
const OTHER_CLUB: Athlete = { id: 'p-other', name: 'Carlos Clube', createdAt: '' };

const BASE_PROPS = {
  matchType: 'SINGLES' as const,
  onMatchTypeChange: jest.fn(),
  athletes: [FAMILY_MINOR, FAMILY_ADULT],
  poolAthletes: [FAMILY_MINOR, FAMILY_ADULT, OTHER_CLUB],
  selectedP1: null,
  selectedP2: null,
  player1DropdownOpen: true,
  player2DropdownOpen: false,
  onToggleP1: jest.fn(),
  onToggleP2: jest.fn(),
  onSelectP1: jest.fn(),
  onSelectP2: jest.fn(),
  onCreateNewP1: jest.fn(),
  onCreateNewP2: jest.fn(),
  isParticular: true,
  followedPlayerIds: ['p-minor', 'p-spouse'],
  setSlotAffiliation: jest.fn(),
};

describe('PlayerSelection — Grupo familiar em Meu atleta vs Outros', () => {
  it('em OWN (Meu atleta) exibe todos os membros da família', () => {
    render(
      <PlayerSelection
        {...BASE_PROPS}
        slotAffiliation={{ p1: 'OWN', p2: 'NOT_OWN', p1Partner: 'OWN', p2Partner: 'NOT_OWN' }}
      />,
    );
    expect(screen.getByText('Junior Familia')).toBeInTheDocument();
    expect(screen.getByText('Maria Familia')).toBeInTheDocument();
    expect(screen.queryByText('Carlos Clube')).toBeNull();
  });

  it('em NOT_OWN (Outros) exclui membros da família do pool/avulsos evitando duplicação', () => {
    render(
      <PlayerSelection
        {...BASE_PROPS}
        slotAffiliation={{ p1: 'NOT_OWN', p2: 'NOT_OWN', p1Partner: 'OWN', p2Partner: 'NOT_OWN' }}
      />,
    );
    expect(screen.getByText('Carlos Clube')).toBeInTheDocument();
    expect(screen.queryByText('Junior Familia')).toBeNull();
    expect(screen.queryByText('Maria Familia')).toBeNull();
  });
});
