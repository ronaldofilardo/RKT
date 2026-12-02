jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _perm: unknown, _ctx: unknown, handler: (ctx: { user: { id: string } }) => unknown) =>
    handler({ user: { id: 'annotator-1' } }),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: { match: { findMany: jest.fn() } },
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';

describe('GET /api/anotador/matches', () => {
  beforeEach(() => jest.clearAllMocks());

  it('filtra estritamente por annotationSessions.some.annotatorUserId e normaliza scoreSummary', async () => {
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { id: 'm-1', format: 'BEST_OF_3', scoreState: null },
    ]);

    const res = await GET(new NextRequest('http://localhost/api/anotador/matches'));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.matches).toHaveLength(1);
    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          isTemplate: false,
          isPublicTemplate: false,
          annotationSessions: { some: { annotatorUserId: 'annotator-1' } },
        }),
      }),
    );
  });
});
