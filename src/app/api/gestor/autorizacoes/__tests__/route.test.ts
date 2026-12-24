jest.mock('../../_logic', () => ({
  getGestorCtId: jest.fn(),
  denyGestor: jest.fn((msg: string) => new Response(JSON.stringify({ error: msg }), { status: 403 })),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _perm: string, _ctx: unknown, handler: (ctx: { user: { id: string } }) => Promise<Response>) => handler({ user: { id: 'gestor-1' } })),
}));

jest.mock('@/lib/prisma', () => {
  const prismaMock = {
    guardianLink: { findMany: jest.fn() },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock)),
  };
  return { prisma: prismaMock };
});

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';
import { getGestorCtId } from '../../_logic';

function makeReq() {
  return new NextRequest('http://localhost/api/gestor/autorizacoes');
}

const SAMPLE_LINKS = [
  {
    id: 'link-1',
    relation: 'PAI',
    confirmedAt: new Date('2024-05-10T10:00:00Z'),
    createdAt: new Date('2024-05-09T10:00:00Z'),
    guardian: { name: 'João Silva' },
    player: {
      name: 'Pedro Silva',
      consentRecords: [{ purpose: 'DATA' }, { purpose: 'BROADCAST' }],
    },
  },
  {
    id: 'link-2',
    relation: 'MAE',
    confirmedAt: null,
    createdAt: new Date('2024-04-01T08:00:00Z'),
    guardian: { name: 'Maria Souza' },
    player: {
      name: 'Ana Souza',
      consentRecords: [{ purpose: 'DATA' }, { purpose: 'BROADCAST' }, { purpose: 'STATS' }],
    },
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

  it('retorna lista mapeada com playerName, guardianName e consents', async () => {
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue(SAMPLE_LINKS);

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
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([]);
    const res = await GET(makeReq());
    const body = await res.json();
    expect(body.items).toHaveLength(0);
  });

  it('passa o ctId correto na query do Prisma', async () => {
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([]);
    await GET(makeReq());
    const callArgs = (prisma.guardianLink.findMany as jest.Mock).mock.calls[0][0];
    expect(callArgs.where.player.playerCts.some).toMatchObject({ ctId: 'ct-123', status: 'ACTIVE' });
  });
});
