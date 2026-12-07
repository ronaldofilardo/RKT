import type { ScoringEngineConfig, ScoringState, TimelinePoint } from '@/core/scoring/types';
import { computeSetBreakdown } from '../set-breakdown-stats';
import { computeCompletedGames } from '../serve-return-completed-games';
import { computePressureStats } from '../pressure-break-stats.logic';
import { buildReportSummary } from '@/app/api/matches/[id]/report/report-summary.logic';
import { buildPointDetails } from '@/core/scoring/engine-point-details';
import { describeScoreSnapshotForDisplay } from '@/app/api/matches/[id]/report/route.logic';

function mockPoint(overrides: Partial<TimelinePoint>): TimelinePoint {
  return {
    pointNumber: 1,
    winner: 'PLAYER_1',
    type: 'WINNER',
    server: 'player1',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 2,
    rallyDetails: null,
    pointDetails: {} as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

describe('Onda 3 - Report, breakdown, timeline e pointDetails', () => {
  test('SHORT_SET_2V2_NO_AD soma games iniciais (2-2) no breakdown e no summary', () => {
    const points: TimelinePoint[] = [
      mockPoint({ pointNumber: 1, gameScore: { player1: 40, player2: 0 }, gamesScore: { player1: 0, player2: 0 }, isGameBall: true }),
      mockPoint({ pointNumber: 2, winner: 'PLAYER_2', server: 'player2', gameScore: { player1: 0, player2: 40 }, gamesScore: { player1: 1, player2: 0 }, isGameBall: true }),
    ];
    const breakdown = computeSetBreakdown(points, 'SHORT_SET_2V2_NO_AD');
    const summary = buildReportSummary(points, 'SHORT_SET_2V2_NO_AD');

    expect(breakdown[0].p1Games).toBe(3);
    expect(breakdown[0].p2Games).toBe(3);
    expect(summary.sets[0]).toEqual({ player1: 3, player2: 3, isTiebreak: false });
  });

  test('computeCompletedGames não encerra game artificialmente em segmentBreak', () => {
    const points: TimelinePoint[] = [
      mockPoint({ pointNumber: 1, gameScore: { player1: 15, player2: 0 } }),
      mockPoint({ pointNumber: 2, segmentBreak: true, gameScore: { player1: 40, player2: 0 }, isGameBall: true }),
    ];
    const games = computeCompletedGames(points);
    expect(games).toHaveLength(1);
    expect(games[0].startIdx).toBe(1);
  });

  test('tiebreaksPlayed exclui Match Tiebreak de BEST_OF_3_MATCH_TB', () => {
    const points: TimelinePoint[] = [
      mockPoint({ setNumber: 3, isTiebreak: true, winner: 'PLAYER_1' }),
      mockPoint({ pointNumber: 2, setNumber: 3, isTiebreak: true, winner: 'PLAYER_2' }),
    ];
    const pressure = computePressureStats(points, 1, 'BEST_OF_3_MATCH_TB');
    expect(pressure.tiebreaksPlayed).toBe(0);
    expect(pressure.tiebreaksWon).toBe(0);
  });

  test('buildPointDetails não atribui hitterId ao vencedor em pontos de erro', () => {
    const config: ScoringEngineConfig = { format: 'BEST_OF_3', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' };
    const state: ScoringState = {
      sets: [{ player1: 0, player2: 0, isTiebreak: false, tiebreakScore: null }],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
      setsWon: { player1: 0, player2: 0 },
      server: 'player1',
      isFinished: false,
    };
    const details = buildPointDetails({ winnerId: 'p1', type: 'UNFORCED_ERROR' }, state, config, false, 'player1');
    expect(details.hitterId).toBeUndefined();
  });

  test('describeScoreSnapshotForDisplay exibe placar de tiebreak quando set atual está em tiebreak', () => {
    const label = describeScoreSnapshotForDisplay({
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 4 } }],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
    });
    expect(label).toBe('Set 1 · Game 6x6 · 5x4');
  });
});
