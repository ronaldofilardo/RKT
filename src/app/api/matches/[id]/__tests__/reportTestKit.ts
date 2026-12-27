import { NextRequest } from 'next/server';

const ACTOR_PLAYER_IDS: Record<string, string> = {
  'current-user': 'current-user',
  p1: 'p1',
};

export function createReportAccessMock() {
  return {
    getActor: jest.fn().mockImplementation((userId: string) =>
      Promise.resolve({
        userId,
        isActive: true,
        canOperate: true,
        memberships: [],
        athletePlayerId: ACTOR_PLAYER_IDS[userId] ?? 'zzz-non-participant',
        athleteCtIds: [],
        guardianOfPlayerIds: [],
        followedPlayerIds: [],
      }),
    ),
    invalidateActor: jest.fn(),
    bumpSessionVersion: jest.fn(),
  };
}

export function createReportEngineMock() {
  const state0 = {
    sets: [{ player1: 0, player2: 0, isTiebreak: false, tiebreakScore: null }],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1', isFinished: false, winner: null,
    setsWon: { player1: 0, player2: 0 }, startedAt: null, secondServe: false,
  };
  const handler = {
    applyPoint(flow: any) {
      this._hist.push({
        stateBefore: JSON.parse(JSON.stringify(this._state)),
        point: {
          winnerId: flow.winnerId, type: flow.type,
          isFirstServe: flow.isFirstServe ?? true, isSecondServe: flow.isSecondServe ?? false,
          isLet: false, serverId: flow.serverId, timestamp: flow.timestamp ?? Date.now(),
          rallyDetails: flow.rallyDetails ?? null, rallyLength: flow.rallyLength ?? 0,
          firstFaultDetail: flow.firstFaultDetail ?? null,
        },
      });
      const sides: Record<string, string> = { [this._cfg.player1Id]: 'player1' };
      const side = sides[flow.winnerId] ?? 'player2';
      const actions: Record<string, () => void> = {
        FAULT_FIRST: () => { this._state.currentGame.secondServe = true; },
      };
      (actions[flow.type] ?? (() => { this._state.currentGame[side] += 1; }))();
      return this._state;
    },
    getState() { return JSON.parse(JSON.stringify(this._state)); },
    getPointHistory() { return this._hist; },
  };
  const ScoringEngine = Object.assign(
    function ScoringEngine(config: any) {
      return Object.assign(Object.create(handler), {
        _cfg: config, _state: JSON.parse(JSON.stringify(state0)), _hist: [],
      });
    },
    { fromSerialized: jest.fn().mockImplementation(() => ({ getPointHistory: jest.fn().mockReturnValue([]) })) },
  );
  return { ScoringEngine };
}

export const mockMatch = (overrides: Partial<any> = {}) => ({
  id: 'match-1', state: 'FINISHED', format: 'BEST_OF_3', initialServerId: 'p1',
  scoreState: {
    sets: [], currentGame: { player1: 0, player2: 0 },
    server: 'player1', isFinished: true, winner: 'player1', setsWon: { player1: 0, player2: 0 },
  },
  startedAt: null, finishedAt: null,
  player1: { id: 'p1', name: 'Player 1' }, player2: { id: 'p2', name: 'Player 2' },
  createdByUserId: 'creator-1', ...overrides,
});

export function makeReportReq(userId: string = 'current-user', role: string = 'ANNOTATOR') {
  return new NextRequest('http://localhost:3000/api/matches/match-1/report', {
    headers: {
      authorization: 'Bearer fake-token',
      'x-user-id': userId,
      'x-user-role': role,
    },
  });
}

export const makePointLog = (id: string, tSeconds: number, winnerId: string = 'p1', type: string = 'ACE') => ({
  id,
  winnerId,
  type,
  serverId: 'p1',
  timestamp: new Date(Date.UTC(2026, 7, 1, 10, 0, tSeconds)),
  annotations: {
    rallyDetails: { situacao: 'saque', golpe: 'saque', tipo: 'winner', vencedor: 'sacador', previewBalls: 1 },
    rallyLength: 1,
    isFirstServe: true,
    isSecondServe: false,
  },
  audioNote: null,
  audioNoteDuration: null,
});

export const makeScoreSnap = (gamesP1 = 0, gamesP2 = 0, ptsP1 = 0, ptsP2 = 0, setsWonP1 = 0) => ({
  sets: [{ player1: gamesP1, player2: gamesP2, isTiebreak: false, tiebreakScore: null }],
  currentGame: { player1: ptsP1, player2: ptsP2, isDeuce: false, advantage: null },
  server: 'player1',
  isFinished: false,
  winner: null,
  setsWon: { player1: setsWonP1, player2: 0 },
});
