jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn(),
  denyGestor: jest.fn((msg: string) => new Response(JSON.stringify({ error: msg }), { status: 403 })),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _perm: string, _ctx: unknown, handler: () => Promise<Response>) => handler()),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: { findFirst: jest.fn() },
    plan: { findUnique: jest.fn() },
    match: { findMany: jest.fn() },
  },
}));

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';
import { getGestorCtId } from '../../../_logic';

describe('GET /api/gestor/stats/pool', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getGestorCtId as jest.Mock).mockResolvedValue('ct-123');
    (prisma.match.findMany as jest.Mock).mockResolvedValue([]);
  });

  it('retorna 403 quando gestor não encontrado', async () => {
    (getGestorCtId as jest.Mock).mockResolvedValue(null);
    const res = await GET(new NextRequest('http://localhost/api/gestor/stats/pool'));
    expect(res.status).toBe(403);
  });

  it('usa thresholds configurados do plano ativo do CT', async () => {
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue({ planTier: 'CT_FULL' });
    (prisma.plan.findUnique as jest.Mock).mockResolvedValue({ poolMinGames: 5, poolMinAthletes: 6 });

    const res = await GET(new NextRequest('http://localhost/api/gestor/stats/pool'));
    expect(res.status).toBe(200);
    expect(prisma.plan.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { tierCode: 'CT_FULL' } }));
  });

  it('usa fallback 10/10 quando CT não possui assinatura ativa', async () => {
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue(null);

    const res = await GET(new NextRequest('http://localhost/api/gestor/stats/pool'));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toEqual({ eligible: false, athleteCount: 0, gameCount: 0, aggregates: null });
  });
});
