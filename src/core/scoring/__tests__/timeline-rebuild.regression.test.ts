import {
  rebuildTimelineFromPointLogs,
  type PointLogRow,
} from '@/core/scoring/timeline-rebuild';
import type { TimelinePoint } from '@/core/scoring/types';
import {
  buildRegressionHistory,
  buildRegressionPointLogs,
  initialServerId,
  makeHistoryTimeline,
  makePointLog,
  player1Id,
  player2Id,
} from './timelineRebuildTestKit';

describe('rebuildTimelineFromPointLogs (regressão: match cmscejb8o com 24 PointLog e apenas 8 no history)', () => {
  it('quando pointLog > history, reconstrói TODOS os PointLog e mescla stateBefore do history para os últimos', () => {
    const pointLogs = buildRegressionPointLogs();
    const history = buildRegressionHistory();

    const result = rebuildTimelineFromPointLogs(
      history,
      pointLogs,
      player1Id,
      player2Id,
      initialServerId,
      'BEST_OF_3',
    );

    expect(result).toHaveLength(24);
    expect(result[23].pointId).toBe('log-24');
    expect(result[0].pointNumber).toBe(1);
    expect(result[0].pointId).toBe('log-1');
    expect(result[0].rallyDetails).not.toBeNull();
    expect(result[0].rallyDetails?.situacao).toBe('fundo');
    expect(result[0].gamesScore).toEqual({ player1: 0, player2: 0 });
    expect(result[0].setNumber).toBe(1);
    expect(result.every(tp => tp.rallyDetails !== null && tp.rallyDetails.golpe === 'fh')).toBe(true);
    expect(result.every(p => p.pointId?.startsWith('log-'))).toBe(true);
    expect(
      result.slice(1).every(
        r =>
          !(
            r.gamesScore.player1 === 0 &&
            r.gamesScore.player2 === 0 &&
            r.gameScore.player1 === 0 &&
            r.gameScore.player2 === 0 &&
            r.setNumber === 0
          ),
      ),
    ).toBe(true);
  });

  it('quando history cobre tudo, mescla annotations e preserva stateBefore', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(1, player1Id, 'ACE', { situacao: 'saque', golpe: 'saque', tipo: 'winner', vencedor: 'sacador', previewBalls: 1 }),
      makePointLog(2, player2Id, 'WINNER', { situacao: 'fundo', golpe: 'bh', tipo: 'winner', vencedor: 'devolvedor', previewBalls: 3 }),
    ];
    const history: TimelinePoint[] = [
      { ...makeHistoryTimeline(1, 'ACE', player1Id), rallyDetails: null },
      { ...makeHistoryTimeline(2, 'WINNER', player2Id), rallyDetails: null },
    ];

    const result = rebuildTimelineFromPointLogs(history, pointLogs, player1Id, player2Id, initialServerId);

    expect(result).toHaveLength(2);
    expect(result[0].rallyDetails?.situacao).toBe('saque');
    expect(result[1].rallyDetails?.golpe).toBe('bh');
    expect(result[0].setNumber).toBe(5);
  });

  it('quando history vazio, reconstrói TODOS os PointLog com stateBefore parcial', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(1, player1Id, 'ACE', { situacao: 'saque', golpe: 'saque', tipo: 'winner', vencedor: 'sacador', previewBalls: 1 }),
      makePointLog(2, player2Id, 'UNFORCED_ERROR', { situacao: 'fundo', golpe: 'fh', tipo: 'erro_nao_forcado', vencedor: 'devolvedor', previewBalls: 1 }),
    ];

    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId);

    expect(result).toHaveLength(2);
    expect(result[0].winner).toBe('PLAYER_1');
    expect(result[1].winner).toBe('PLAYER_2');
    expect(result[0].rallyDetails?.tipo).toBe('winner');
    expect(result[1].rallyDetails?.tipo).toBe('erro_nao_forcado');
    expect(result[0].pointId).toBe('log-1');
  });

  it('quando há áudio no PointLog, hasAudioNote fica true', () => {
    const pointLogs: PointLogRow[] = [
      makePointLog(1, player1Id, 'ACE', { situacao: 'saque', golpe: 'saque', tipo: 'winner', vencedor: 'sacador', previewBalls: 1 }, true),
    ];

    const result = rebuildTimelineFromPointLogs([], pointLogs, player1Id, player2Id, initialServerId);

    expect(result[0].hasAudioNote).toBe(true);
    expect(result[0].audioNoteDuration).toBe(1500);
    expect(result[0].pointId).toBe('log-1');
  });
});
