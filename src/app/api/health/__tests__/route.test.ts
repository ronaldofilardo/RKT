import { GET } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { $queryRaw: jest.fn() },
}));

describe('GET /api/health', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 200 quando banco responde e não há _prisma_migrations (db push)', async () => {
    (prisma.$queryRaw as jest.Mock)
      .mockResolvedValueOnce([{ '?column?': 1 }])
      .mockResolvedValueOnce([{ tbl: null }]);

    const res = await GET();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ status: 'ok', db: 'up' });
  });

  it('retorna 503 quando há migrations inacabadas em _prisma_migrations', async () => {
    (prisma.$queryRaw as jest.Mock)
      .mockResolvedValueOnce([{ '?column?': 1 }])
      .mockResolvedValueOnce([{ tbl: 'public._prisma_migrations' }])
      .mockResolvedValueOnce([{ count: 1 }]);

    const res = await GET();
    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toEqual({ status: 'degraded', db: 'migrations_failed' });
  });

  it('retorna 503 genérico sem vazar detalhes quando consulta falha', async () => {
    (prisma.$queryRaw as jest.Mock).mockRejectedValueOnce(new Error('column users.onboardedAt missing'));

    const res = await GET();
    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toEqual({ status: 'degraded', db: 'error' });
  });
});
