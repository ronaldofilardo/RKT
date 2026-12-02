jest.mock('../../_logic', () => ({
  getGestorCtId: jest.fn(),
  denyGestor: jest.fn((msg: string) => new Response(JSON.stringify({ error: msg }), { status: 403 })),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: any, _perm: string, _ctx: any, handler: () => Promise<Response>) => handler()),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianRequest: { findMany: jest.fn() },
  },
}));

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';
import { getGestorCtId } from '../../_logic';

function makeReq() {
  return new NextRequest('http://localhost/api/gestor/autorizacoes');
}

const SAMPLE_REQUESTS = [
  {
    id: 'req-1',
    relation: 'PAI',
    requestedAt: new Date('2024-05-10T10:00:00Z'),
    consents: { DATA: true, BROADCAST: true, STATS: false },
    guardianName: 'João Silva',
    player: { name: 'Pedro Silva' },
  },
  {
    id: 'req-2',
    relation: 'MAE',
    requestedAt: new Date('2024-04-01T08:00:00Z'),
    consents: { DATA: true, BROADCAST: true, STATS: true },
    guardianName: 'Maria Souza',
    player: { name: 'Ana Souza' },
  },
];

describe('GET /api/gestor/autorizacoes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getGestorCtId as jest.Mock).mockResolvedValue('ct-123');
  });

  it('retorna 403 quando gestor não encontrado', async () => {
    (getGestorCtId as jest.Mock).mockResolvedValue(null);
    const res = await GET(makeReq());
    expect(res.status).toBe(403);
  });

  it('retorna lista mapeada com playerName e guardianName', async () => {
    (prisma.guardianRequest.findMany as jest.Mock).mockResolvedValue(SAMPLE_REQUESTS);

    const res = await GET(makeReq());
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.items).toHaveLength(2);

    const [first] = body.items;
    expect(first.playerName).toBe('Pedro Silva');
    expect(first.guardianName).toBe('João Silva');
    expect(first.relation).toBe('PAI');
    expect(first.consents).toEqual({ DATA: true, BROADCAST: true, STATS: false });
    expect(first.requestedAt).toMatch(/^2024-05-10/);
  });

  it('retorna lista vazia quando não há autorizações', async () => {
    (prisma.guardianRequest.findMany as jest.Mock).mockResolvedValue([]);

    const res = await GET(makeReq());
    const body = await res.json();
    expect(body.items).toHaveLength(0);
  });

  it('passa o ctId correto na query do Prisma', async () => {
    (prisma.guardianRequest.findMany as jest.Mock).mockResolvedValue([]);

    await GET(makeReq());

    const callArgs = (prisma.guardianRequest.findMany as jest.Mock).mock.calls[0][0];
    expect(callArgs.where.player.memberships.some).toMatchObject({ ctId: 'ct-123', status: 'ACTIVE' });
  });
});
