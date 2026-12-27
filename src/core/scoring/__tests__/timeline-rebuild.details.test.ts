import {
  rebuildTimelineFromPointLogs,
  type PointLogRow,
} from '@/core/scoring/timeline-rebuild';
import type { TimelinePoint } from '@/core/scoring/types';
import {
  initialServerId,
  makeHistoryTimeline,
  makePointLog,
  player1Id,
  player2Id,
} from './timelineRebuildTestKit';

describe('rebuildTimelineFromPointLogs — detalhes, scoreEdits e fallbacks', () => {
  it('reconhece firstFaultDetail das annotations do PointLog', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(
        1,
        player2Id,
        'DOUBLE_FAULT',
        { situacao: 'saque', golpe: 'saque', tipo: 'dupla_falta', vencedor: 'devolvedor', previewBalls: 1 },
        false,
        { firstFaultDetail: { errorType: 'net', serveEffect: 'flat', direction: 'centro' } },
      ),
    ];
    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId);
    expect(result[0].firstFault).toEqual({ errorType: 'net', serveEffect: 'flat', direction: 'centro' });
    expect(result[0].type).toBe('DOUBLE_FAULT');
  });

  it('preserva note das annotations do PointLog', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(
        1,
        player1Id,
        'WINNER',
        { situacao: 'passada', golpe: 'fh', tipo: 'winner', vencedor: 'sacador', previewBalls: 2, note: 'observação livre' },
        false,
        { note: 'note no top-level' },
      ),
    ];
    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId);
    expect(result[0].note).toBe('note no top-level');
  });

  it('caminho sem PointLog retorna history original', () => {
    const history: TimelinePoint[] = [{ ...makeHistoryTimeline(1, 'ACE', player1Id) }];
    const result = rebuildTimelineFromPointLogs(history, [], player1Id, player2Id, initialServerId);
    expect(result).toEqual(history);
  });

  it('aplica scoreEdits simulando placar com estado ajustado no history vazio', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(1, player1Id, 'WINNER', {}),
      makePointLog(2, player2Id, 'WINNER', {}),
    ];
    pointLogs[0].timestamp = new Date(Date.UTC(2026, 7, 1, 10, 0, 0));
    pointLogs[1].timestamp = new Date(Date.UTC(2026, 7, 1, 10, 5, 0));
    const scoreEdits = [
      {
        editedAt: new Date(Date.UTC(2026, 7, 1, 10, 2, 0)),
        newScoreState: JSON.stringify({
          sets: [{ player1: 0, player2: 0, isTiebreak: false, tiebreakScore: null }],
          currentGame: { player1: 15, player2: 30, isDeuce: false, advantage: null, secondServe: false },
          server: 'player2',
          isFinished: false,
          winner: null,
          setsWon: { player1: 0, player2: 0 },
          startedAt: null,
          secondServe: false,
        }),
      },
    ];
    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId, 'BEST_OF_3', scoreEdits);
    expect(result).toHaveLength(2);
    expect(result[0].gameScore).toEqual({ player1: 0, player2: 0 });
    expect(result[1].gameScore).toEqual({ player1: 15, player2: 30 });
    expect(result[1].server).toBe('player2');
  });

  it('fallback para buildPointDetailsFromLog quando engine rejeita ponto (ex: jogo finalizado)', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(1, player1Id, 'WINNER', {}),
      makePointLog(2, player2Id, 'WINNER', {}),
    ];
    const scoreEdits = [
      {
        editedAt: new Date(pointLogs[0].timestamp.getTime() - 1000),
        newScoreState: {
          sets: [
            { player1: 6, player2: 0, isTiebreak: false, tiebreakScore: null },
            { player1: 6, player2: 0, isTiebreak: false, tiebreakScore: null },
          ],
          currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
          server: 'player1',
          isFinished: true,
          winner: 'player1',
          setsWon: { player1: 2, player2: 0 },
          startedAt: null,
          secondServe: false,
        },
      },
    ];
    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId, 'BEST_OF_3', scoreEdits);
    expect(result).toHaveLength(2);
    expect(result[0].pointId).toBe('log-1');
    expect(result[1].pointId).toBe('log-2');
    expect(result[0].winner).toBe('PLAYER_1');
    expect(result[0].gamesScore).toEqual({ player1: 0, player2: 0 });
    expect(result[0].setNumber).toBe(3);
  });

  it('extrai firstServeOutcome e secondServeOutcome em mergeWithPointLog', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(1, player1Id, 'ACE', {}),
      makePointLog(2, player2Id, 'DOUBLE_FAULT', { subtipo2: 'net' }, false, { isSecondServe: true }),
      makePointLog(3, player1Id, 'FAULT_FIRST', {}, false, { firstFaultDetail: { errorType: 'out' } }),
    ];
    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId);
    expect(result[0].firstServeOutcome).toBe('ace');
    expect(result[1].secondServeOutcome).toBe('net');
    expect(result[2].firstServeOutcome).toBe('out');
  });
});
