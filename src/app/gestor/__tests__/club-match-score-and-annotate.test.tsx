/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { formatClubMatchScore } from '../club-matches.logic';
import { ClubMatchesTable } from '../club-matches-table';
import { resolveRowAnnotateAction } from '../club-match-formatters';
import type { ClubMatchItem } from '../types';

jest.mock('@/contexts/FloatingSpectatorContext', () => ({ useFloatingSpectatorOptional: () => null }));

const makeMatch = (id: string, state: string, createdByUserId: string, extras: Partial<ClubMatchItem> = {}): ClubMatchItem => ({
  id, state, format: 'BEST_OF_5', createdAt: '2026-12-01T10:00:00Z', startedAt: null, finishedAt: null,
  createdByUserId, player1: { id: 'p1', name: 'Ana' }, player2: { id: 'p2', name: 'Bia' },
  createdByUser: { id: createdByUserId, name: `User ${createdByUserId}`, email: 'u@x.com' }, ...extras,
});

describe('formatClubMatchScore — parciais sem sets 0/0', () => {
  it('remove sets 0/0 não jogados em partida de 5 sets em andamento', () => {
    const score = { sets: [{ player1: 6, player2: 4 }, { player1: 1, player2: 2 }, { player1: 0, player2: 0 }, { player1: 0, player2: 0 }, { player1: 0, player2: 0 }] };
    expect(formatClubMatchScore(score, 'BEST_OF_5', 'IN_PROGRESS')).toBe('6/4 1/2');
  });

  it('retorna traço quando IN_PROGRESS tem apenas sets 0/0', () => {
    expect(formatClubMatchScore({ sets: [{ player1: 0, player2: 0 }] }, 'BEST_OF_5', 'IN_PROGRESS')).toBe('—');
  });

  it('preserva set curto 2/2 e Match Tiebreak com pontos em andamento', () => {
    expect(formatClubMatchScore({ sets: [{ player1: 2, player2: 2 }] }, 'SHORT_SET_2V2_NO_AD', 'IN_PROGRESS')).toBe('2/2');
    const mt = { sets: [{ player1: 6, player2: 4 }, { player1: 4, player2: 6 }, { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 4, player2: 2 } }] };
    expect(formatClubMatchScore(mt, 'BEST_OF_3_MATCH_TB', 'IN_PROGRESS')).toBe('6/4 4/6 4/2');
  });
});

describe('ClubMatchAnnotatorsCell & botão Continuar do Gestor', () => {
  it('exibe apenas parciais na coluna Anotadores/Status sem setsWon nem pontos do game', () => {
    const score = { sets: [{ player1: 6, player2: 4 }, { player1: 1, player2: 2 }, { player1: 0, player2: 0 }], setsWon: { player1: 1, player2: 0 }, currentGame: { player1: 1, player2: 2 } };
    render(<ClubMatchesTable matches={[makeMatch('m1', 'IN_PROGRESS', 'c1', { scoreState: score })]} />);
    expect(screen.getByText('[6/4 1/2]')).toBeInTheDocument();
    expect(screen.queryByText(/1x0/)).toBeNull();
    expect(screen.queryByText(/15x30/)).toBeNull();
  });

  it('oculta Continuar/Anotar quando o gestor já encerrou sua anotação mesmo com outro treinador em andamento', () => {
    const coachInProgress = makeMatch('m-coach', 'IN_PROGRESS', 'coach-1', { sourceMatchId: 'tpl-1' });
    const gestorFinished = makeMatch('m-gestor', 'FINISHED', 'gestor-1', { sourceMatchId: 'tpl-1' });
    render(<ClubMatchesTable matches={[coachInProgress, gestorFinished]} currentUserId="gestor-1" currentUserRole="GESTOR" onAnnotateMatch={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Continuar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Anotar' })).toBeNull();
  });

  it('resolveRowAnnotateAction usa Continuar para anotação IN_PROGRESS do gestor e Anotar quando não iniciou', () => {
    const coachInProgress = makeMatch('m-coach', 'IN_PROGRESS', 'coach-1', { sourceMatchId: 'tpl-1' });
    const gestorInProgress = makeMatch('m-gestor', 'IN_PROGRESS', 'gestor-1', { sourceMatchId: 'tpl-1' });
    const tpl = makeMatch('tpl-1', 'SCHEDULED', 'gestor-1', { isTemplate: true });
    const onAnnotate = jest.fn();

    expect(resolveRowAnnotateAction({ key: 'tpl-1', source: null, template: tpl, matches: [coachInProgress, gestorInProgress] }, coachInProgress, 'gestor-1'))
      .toEqual({ canAnnotate: true, target: gestorInProgress, isInProgress: true });
    expect(resolveRowAnnotateAction({ key: 'tpl-1', source: null, template: tpl, matches: [coachInProgress] }, coachInProgress, 'gestor-1'))
      .toEqual({ canAnnotate: true, target: tpl, isInProgress: false });

    render(<ClubMatchesTable matches={[tpl, coachInProgress, gestorInProgress]} currentUserId="gestor-1" currentUserRole="GESTOR" onAnnotateMatch={onAnnotate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onAnnotate).toHaveBeenCalledWith(gestorInProgress);
  });
});
