import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';
import type { ReportData } from '@/app/match/[id]/report/report.types';

function createMockPoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    winner: 'PLAYER_1',
    isBreakPoint: false,
    isGamePoint: false,
    isSetPoint: false,
    isMatchPoint: false,
    isTiebreak: false,
    type: 'WINNER',
    firstServeIn: true,
    isSecondServe: false,
    secondServeIn: false,
    rallyLength: 3,
    pointDetails: {} as never,
    ...overrides,
  };
}

export const premiumVisualsPoints: TimelinePoint[] = [
  createMockPoint({ pointNumber: 1, setNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'ACE' }),
  createMockPoint({ pointNumber: 2, setNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'WINNER' }),
  createMockPoint({ pointNumber: 3, setNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'WINNER' }),
  createMockPoint({ pointNumber: 4, setNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'ACE', gameScore: { player1: 1, player2: 0 }, gamesScore: { player1: 1, player2: 0 } }),
  createMockPoint({ pointNumber: 5, setNumber: 1, server: 'player2', winner: 'PLAYER_2', type: 'ACE' }),
  createMockPoint({ pointNumber: 6, setNumber: 1, server: 'player2', winner: 'PLAYER_2', type: 'WINNER' }),
  createMockPoint({ pointNumber: 7, setNumber: 1, server: 'player2', winner: 'PLAYER_1', type: 'WINNER', isBreakPoint: true }),
  createMockPoint({ pointNumber: 8, setNumber: 1, server: 'player2', winner: 'PLAYER_1', type: 'WINNER' }),
  createMockPoint({ pointNumber: 9, setNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'ACE' }),
  createMockPoint({ pointNumber: 10, setNumber: 2, server: 'player2', winner: 'PLAYER_2', type: 'ACE' }),
  createMockPoint({ pointNumber: 11, setNumber: 2, server: 'player2', winner: 'PLAYER_2', type: 'WINNER' }),
  createMockPoint({ pointNumber: 12, setNumber: 2, server: 'player2', winner: 'PLAYER_2', type: 'WINNER' }),
  createMockPoint({ pointNumber: 13, setNumber: 2, server: 'player2', winner: 'PLAYER_2', type: 'ACE' }),
];

export const premiumVisualsStats = computeAdvancedStats(premiumVisualsPoints);

export const premiumVisualsReport = {
  matchId: 'match-123',
  player1: { id: 'p1', name: 'Carlos' },
  player2: { id: 'p2', name: 'Rafael' },
  format: 'BEST_OF_3',
  timelinePoints: premiumVisualsPoints,
  state: 'FINISHED',
} as unknown as ReportData;
