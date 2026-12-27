import { NextRequest } from 'next/server';

export function createPrismaMockModule() {
  const txMock = {
    match: {
      create: jest.fn(),
    },
  };
  const prismaMock = {
    match: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    player: {
      findMany: jest.fn(),
    },
    $transaction: jest.fn((cb: (tx: typeof txMock) => unknown) => cb(txMock)),
    __txMock: txMock,
  };
  return { prisma: prismaMock };
}

export function buildPostMatchRequest(
  body: Record<string, unknown>,
  headers: Record<string, string>
): NextRequest {
  return new NextRequest('http://localhost:3000/api/matches', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export const MATCH_BASE_CREATED = {
  id: 'new-match',
  format: 'BEST_OF_3',
  sportType: 'TENNIS',
  state: 'SCHEDULED',
  player1Id: 'player-1',
  player2Id: 'player-2',
};
