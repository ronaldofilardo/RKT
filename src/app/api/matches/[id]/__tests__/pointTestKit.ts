import { NextRequest } from 'next/server';

export const P1_ID = 'cjs5nqpr7000001l29u6qr9f1';
export const P2_ID = 'cjs5nqpr7000001l29u6qr9f2';
export const PREF_P1_ID = 'pa2da1636-d6c4-4184-8fca-8dd8d5d8f3f9';
export const PREF_P2_ID = 'pac07fc77-ffd3-466e-af56-0ffc079d158a';

export const createPointMockTx = () => ({
  match: {
    findFirst: jest.fn(),
    update: jest.fn(),
  },
  pointLog: {
    count: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    aggregate: jest.fn(),
  },
});

const defaultState = {
  sets: [],
  currentGame: { player1: 1, player2: 0, isDeuce: false, advantage: null, secondServe: false },
  server: 'player1',
  isFinished: false,
  winner: null,
  setsWon: { player1: 0, player2: 0 },
  startedAt: null,
  secondServe: false,
};

export function createPointEngineMock() {
  return {
    ScoringEngine: jest.fn().mockImplementation(function (this: any) {
      this.applyPoint = jest.fn().mockReturnValue(defaultState);
      this.isFinished = jest.fn().mockReturnValue(false);
      this.getState = jest.fn().mockReturnValue(defaultState);
      this.getServer = jest.fn().mockReturnValue('player1');
      this.serialize = jest.fn().mockReturnValue(JSON.stringify({ state: defaultState, history: [] }));
      this.getPointHistory = jest.fn().mockReturnValue([]);
      this.getHistoryLength = jest.fn().mockReturnValue(0);
      this.restorePointHistory = jest.fn();
      this.fromSerialized = jest.fn().mockImplementation(() =>
        new (jest.requireActual('@/core/scoring/engine').ScoringEngine)(
          { format: 'BEST_OF_3', player1Id: 'p1', player2Id: 'p2', initialServerId: 'p1' },
          defaultState,
        ),
      );
    }),
  };
}

export const mockPointMatch = (overrides = {}) => ({
  id: 'match-1',
  state: 'IN_PROGRESS',
  format: 'BEST_OF_3',
  player1Id: P1_ID,
  player2Id: P2_ID,
  initialServerId: P1_ID,
  createdByUserId: 'user-ath',
  isTemplate: false,
  version: 1,
  player1: { id: P1_ID, name: 'Player 1' },
  player2: { id: P2_ID, name: 'Player 2' },
  ...overrides,
});

export function makePointReq(body: Record<string, unknown>, headers: Record<string, string>) {
  return new NextRequest('http://localhost:3000/api/matches/match-1/point', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export async function postPoint(body: Record<string, unknown>, headers: Record<string, string>) {
  const mod = await import('@/app/api/matches/[id]/point/route');
  return mod.POST(makePointReq(body, headers), { params: Promise.resolve({ id: 'match-1' }) });
}
