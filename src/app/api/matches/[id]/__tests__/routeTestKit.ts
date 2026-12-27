import { NextRequest } from 'next/server';

export const createPrismaMockModule = () => ({
  prisma: {
    user: {
      findUnique: jest.fn().mockImplementation(({ where }: { where: { id: string } }) => {
        const userId = where.id;
        return Promise.resolve({
          id: userId,
          role: 'ANNOTATOR',
          isActive: true,
          canOperate: true,
          memberships: [],
          athleteProfile: { id: userId, playerCts: [] },
          guardianLinks: [],
          coachAthleteLinks: [],
        });
      }),
    },
    match: {
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    playerCT: {
      findMany: jest.fn().mockResolvedValue([]),
    },
    pointLog: {
      aggregate: jest.fn().mockResolvedValue({ _max: { sequenceNumber: null } }),
      findMany: jest.fn().mockResolvedValue([]),
    },
    matchAnnotationSession: {
      count: jest.fn().mockResolvedValue(0),
    },
  },
});

export const baseMatchParams = { params: Promise.resolve({ id: 'test-id' }) };

export const buildMatchRequest = (
  url = 'http://localhost:3000/api/matches/test-id',
  init?: RequestInit,
) => new NextRequest(url, init);

export const buildAuthRequest = (
  token: string,
  url = 'http://localhost:3000/api/matches/test-id',
  method = 'GET',
) =>
  new NextRequest(url, {
    method,
    headers: { authorization: `Bearer ${token}` },
  });

export const buildFullMatchFixture = (overrides: Record<string, unknown> = {}) => ({
  id: 'test-id',
  player1Id: 'user2',
  player2Id: 'user3',
  createdByUserId: 'user4',
  state: 'SCHEDULED',
  format: 'BEST_OF_3',
  sportType: 'TENNIS',
  courtType: null,
  scheduledAt: null,
  startedAt: null,
  finishedAt: null,
  nickname: null,
  visibility: 'PRIVATE',
  isResuming: false,
  openForAnnotation: false,
  tournamentName: null,
  category: null,
  round: null,
  bracketType: null,
  temperature: null,
  humidity: null,
  version: 0,
  scoreState: null,
  initialServerId: null,
  player1: { id: 'user2', name: 'Player 1' },
  player2: { id: 'user3', name: 'Player 2' },
  ...overrides,
});

export const buildMinimalMatchFixture = (overrides: Record<string, unknown> = {}) => ({
  id: 'test-id',
  player1Id: 'user2',
  player2Id: 'user3',
  createdByUserId: 'user1',
  state: 'SCHEDULED',
  format: 'BEST_OF_3',
  sportType: 'TENNIS',
  player1: { id: 'user2', name: 'Player 1' },
  player2: { id: 'user3', name: 'Player 2' },
  ...overrides,
});
