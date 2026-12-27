import type { PointLogRow } from '@/core/scoring/timeline-rebuild';
import type { PointDetails, TimelinePoint } from '@/core/scoring/types';

export const player1Id = 'cmsceii050001po851q2gok8s';
export const player2Id = 'cmscei6jh0000po85rndn222s';
export const initialServerId = player1Id;

export function makePointLog(
  seq: number,
  winnerId: string,
  type: string,
  rallyDetails: any,
  audio: boolean = false,
  overrides: Partial<PointLogRow['annotations']> = {},
): PointLogRow {
  const serverIds = [player2Id, player1Id];
  const serverId = serverIds[seq % 2];
  return {
    id: `log-${seq}`,
    winnerId,
    type,
    serverId,
    timestamp: new Date(Date.UTC(2026, 7, 1, 10, 0, 0, seq)),
    annotations: {
      rallyLength: 1,
      isFirstServe: true,
      isSecondServe: false,
      rallyDetails,
      ...overrides,
    },
    hasAudioNote: audio,
    audioNoteDuration: audio ? 1500 : null,
  };
}

export function makeHistoryTimeline(
  pointNumber: number,
  type: string,
  winnerId: string,
): TimelinePoint {
  const winner = winnerId === player1Id ? 'PLAYER_1' : 'PLAYER_2';
  const pointDetails: PointDetails = {
    winnerId,
    type: type as PointDetails['type'],
    isFirstServe: true,
    isSecondServe: false,
    isLet: false,
    serverId: player1Id,
    timestamp: Date.now(),
    rallyDetails: null,
    rallyLength: 1,
    firstFaultDetail: null,
  };
  return {
    pointNumber,
    winner,
    type,
    server: 'player1',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 5, player2: 4 },
    setNumber: 5,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 1,
    rallyDetails: null,
    pointDetails,
    isTiebreak: false,
    gameIsDeuce: false,
    gameAdvantage: null,
  };
}

export function buildRegressionPointLogs(): PointLogRow[] {
  return Array.from({ length: 24 }, (_, idx) => {
    const i = idx + 1;
    return makePointLog(
      i,
      i % 2 === 0 ? player1Id : player2Id,
      i % 5 === 0 ? 'DOUBLE_FAULT' : 'ACE',
      { situacao: 'fundo', golpe: 'fh', tipo: 'winner', vencedor: 'sacador', previewBalls: 1 },
    );
  });
}

export function buildRegressionHistory(): TimelinePoint[] {
  return Array.from({ length: 8 }, (_, idx) => {
    const i = idx + 17;
    return makeHistoryTimeline(i - 16, 'ACE', i % 2 === 0 ? player1Id : player2Id);
  });
}
