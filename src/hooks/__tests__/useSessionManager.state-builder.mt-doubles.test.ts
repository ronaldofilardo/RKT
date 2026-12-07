/** @jest-environment jsdom */
import { buildNewScoringState } from '../useSessionManager.state-builder';
import { buildNextEmptySet } from '../useSessionManager.state-builder.sets';
import { applyMatchTiebreak } from '@/core/scoring/match-tiebreak-apply.logic';
import { courtSide } from '@/core/scoring/doubles-members';
import { getServingMemberId } from '@/core/scoring/doubles-serving';
import { deriveMatchCompletedSets } from '@/core/scoring/completed-sets.logic';

const doublesConfig = {
  members: { player1: ['p1a', 'p1b'] as [string, string], player2: ['p2a', 'p2b'] as [string, string] },
  initial: { serveOrder: { player1: ['p1a', 'p1b'] as [string, string], player2: ['p2a', 'p2b'] as [string, string] }, receiveDeuce: { player1: 'p1a', player2: 'p2a' } },
};

describe('Fatia 2 — Editar Placar, applyMatchTiebreak e Duplas em MT', () => {
  it('buildNextEmptySet cria set de MT com isTiebreak=true para BO3_MATCH_TB, BO3_NO_AD e BO5_MATCH_TB', () => {
    expect(buildNextEmptySet('BEST_OF_3_MATCH_TB', { player1: 1, player2: 1 }, 2)).toMatchObject({ isTiebreak: true, tiebreakScore: { player1: 0, player2: 0 } });
    expect(buildNextEmptySet('BEST_OF_3_NO_AD', { player1: 1, player2: 1 }, 2)).toMatchObject({ isTiebreak: true, tiebreakScore: { player1: 0, player2: 0 } });
    expect(buildNextEmptySet('BEST_OF_5_MATCH_TB', { player1: 2, player2: 2 }, 4)).toMatchObject({ isTiebreak: true, tiebreakScore: { player1: 0, player2: 0 } });
  });

  it('applyMatchTiebreak força isTiebreak=true e mantém courtSide e rodízio 1-2-2-2 em duplas', () => {
    const state = buildNewScoringState({
      setResults: [{ p1Games: 6, p2Games: 4, isPartial: false }, { p1Games: 4, p2Games: 6, isPartial: false }],
      server: 'player1',
      format: 'BEST_OF_3_MATCH_TB',
      doubles: { serveOrder: doublesConfig.initial.serveOrder, serveIndex: { player1: 0, player2: 0 }, receiveDeuce: doublesConfig.initial.receiveDeuce },
    });

    const after1 = applyMatchTiebreak('player1', state);
    expect(after1.sets[2].isTiebreak).toBe(true);
    expect(courtSide(after1)).toBe('ad');
    expect(getServingMemberId(after1, doublesConfig)).toBe('p2a');

    const after2 = applyMatchTiebreak('player2', after1);
    expect(courtSide(after2)).toBe('deuce');
    expect(getServingMemberId(after2, doublesConfig)).toBe('p2a');
  });

  it('buildNewScoringState grava 7-6 com isTiebreak=false sem perder tiebreakScore e grava MT finalizado como 1-0', () => {
    const state = buildNewScoringState({
      setResults: [
        { p1Games: 7, p2Games: 6, isPartial: false, tiebreakScore: { player1: 7, player2: 4 } },
        { p1Games: 4, p2Games: 6, isPartial: false },
        { p1Games: 0, p2Games: 0, isPartial: false, tiebreakScore: { player1: 10, player2: 7 } },
      ],
      server: 'player1',
      format: 'BEST_OF_3_MATCH_TB',
    });

    expect(state.sets[0].isTiebreak).toBe(false);
    expect(deriveMatchCompletedSets(state, 'BEST_OF_3_MATCH_TB').setsData[0].tiebreakScore).toEqual({ player1: 7, player2: 4 });
    expect(state.sets[2]).toMatchObject({ player1: 1, player2: 0, isTiebreak: true, tiebreakScore: { player1: 10, player2: 7 } });
  });
});
