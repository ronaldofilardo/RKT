import { NextRequest } from 'next/server';

export function makeStateReq(body: unknown, authHeaders: Record<string, string> = {}) {
  return new NextRequest('http://localhost:3000/api/matches/match-1/state', {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...authHeaders },
  });
}

export function makeEmptyBodyStateReq(authHeaders: Record<string, string> = {}) {
  return new NextRequest('http://localhost:3000/api/matches/match-1/state', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
  });
}

export async function callPatchState(req: NextRequest) {
  const mod = await import('@/app/api/matches/[id]/state/route');
  return mod.PATCH(req, { params: Promise.resolve({ id: 'match-1' }) });
}

export function makeMatchFixture(overrides: Record<string, unknown> = {}) {
  return {
    id: 'match-1',
    state: 'SCHEDULED',
    format: 'BEST_OF_3',
    player1Id: 'p1',
    player2Id: 'p2',
    createdByUserId: 'user-ath',
    isTemplate: false,
    initialServerId: 'p1',
    ...overrides,
  };
}

export function makePrismaMock() {
  const matchUpdate = jest.fn();
  return {
    prisma: {
      match: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        update: matchUpdate,
      },
      matchScoreEdit: { create: jest.fn() },
      $transaction: jest.fn((operation: (tx: unknown) => unknown) =>
        operation({ match: { update: matchUpdate }, matchScoreEdit: { create: jest.fn() } })
      ),
    },
  };
}

export function makeScoringEngineMock() {
  return {
    ScoringEngine: {
      fromSerialized: jest.fn().mockImplementation(() => ({
        isFinished: jest.fn().mockReturnValue(true),
        getState: jest.fn().mockReturnValue({
          sets: [{ player1: 6, player2: 4, isTiebreak: false }],
          currentGame: { player1: 0, player2: 0 },
          server: 'player1',
          isFinished: true,
          winner: 'player1',
        }),
      })),
    },
  };
}

export function makeAccessServiceMock() {
  return {
    getActor: jest.fn().mockResolvedValue({
      userId: 'user-ath',
      isActive: true,
      canOperate: true,
      memberships: [],
      athletePlayerId: 'p1',
      athleteCtIds: [],
      guardianOfPlayerIds: [],
      followedPlayerIds: [],
    }),
    invalidateActor: jest.fn(),
    bumpSessionVersion: jest.fn(),
  };
}
