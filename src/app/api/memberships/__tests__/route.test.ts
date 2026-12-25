jest.mock('@/lib/prisma', () => ({
  prisma: {
    membership: { findMany: jest.fn() },
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _action, _res, handler) =>
    handler({
      user: { id: 'admin-1', role: 'ADMIN' },
      actor: {
        userId: 'admin-1',
        isActive: true,
        canOperate: true,
        memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' }],
        athletePlayerId: null,
        athleteCtIds: [],
        guardianOfPlayerIds: [],
        followedPlayerIds: [],
      },
    }),
  ),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GET } from '../route';

const mockFindMany = prisma.membership.findMany as jest.Mock;

describe('GET /api/memberships', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindMany.mockResolvedValue([]);
  });

  it('aplica select explícito e take 200', async () => {
    const req = new NextRequest('http://localhost:3000/api/memberships');

    const res = await GET(req);

    expect(res.status).toBe(200);
    expect(mockFindMany).toHaveBeenCalledWith({
      where: {},
      select: {
        id: true,
        userId: true,
        kind: true,
        ctId: true,
        preset: true,
        status: true,
        createdAt: true,
        endedAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  });
});
