jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findMany: jest.fn() },
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _action, _res, handler) =>
    handler({
      user: { id: 'admin-1', role: 'ADMIN' },
      actor: {
        userId: 'admin-1',
        memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' }],
      },
    }),
  ),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GET } from '../route';
import { TRAINING_CENTER_SELECT } from '../training-centers-select.data';

const mockFindMany = prisma.trainingCenter.findMany as jest.Mock;

describe('GET /api/training-centers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindMany.mockResolvedValue([]);
  });

  it('aplica select explícito e take padrão 200', async () => {
    const req = new NextRequest('http://localhost:3000/api/training-centers');

    const res = await GET(req);

    expect(res.status).toBe(200);
    expect(mockFindMany).toHaveBeenCalledWith({
      select: TRAINING_CENTER_SELECT,
      orderBy: { name: 'asc' },
      take: 200,
    });
  });

  it('limita take ao teto máximo de 200 quando limit é maior', async () => {
    const req = new NextRequest('http://localhost:3000/api/training-centers?limit=999');

    await GET(req);

    expect(mockFindMany).toHaveBeenCalledWith(expect.objectContaining({ take: 200 }));
  });
});
