import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: { findFirst: jest.fn() },
    membership: { findMany: jest.fn() },
    playerCT: { findFirst: jest.fn() },
    player: { findUnique: jest.fn() },
    consentRecord: { findFirst: jest.fn() },
    match: { findMany: jest.fn() },
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _resolver, handler) => handler({ user: { id: 'coach-1' } })),
}));

describe('GET /api/players/[id]/pre-link-summary', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna 403 se ator não tiver vínculo ativo com o atleta', async () => {
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.membership.findMany as jest.Mock).mockResolvedValue([]);

    const res = await GET(new NextRequest('http://localhost:3000/api/players/p-1/pre-link-summary'), { params: Promise.resolve({ id: 'p-1' }) });
    expect(res.status).toBe(403);
  });

  it('retorna 403 para menor sem consentimento DATA ativo', async () => {
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue({ respondedAt: new Date('2026-11-01T00:00:00Z') });
    (prisma.membership.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.player.findUnique as jest.Mock).mockResolvedValue({ id: 'p-1', birthDate: new Date('2012-01-01T00:00:00Z') });
    (prisma.consentRecord.findFirst as jest.Mock).mockResolvedValue(null);

    const res = await GET(new NextRequest('http://localhost:3000/api/players/p-1/pre-link-summary'), { params: Promise.resolve({ id: 'p-1' }) });
    expect(res.status).toBe(403);
  });

  it('retorna resumo agregado pré-vínculo sem expor partidas individuais', async () => {
    const since = new Date('2026-11-01T00:00:00Z');
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue({ respondedAt: since });
    (prisma.membership.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.player.findUnique as jest.Mock).mockResolvedValue({ id: 'p-1', birthDate: new Date('1995-01-01T00:00:00Z') });
    (prisma.match.findMany as jest.Mock).mockResolvedValue([
      { id: 'm-1', winnerId: 'p-1', player1Id: 'p-1', player2Id: 'p-2', player1PartnerId: null, player2PartnerId: null },
      { id: 'm-2', winnerId: 'p-3', player1Id: 'p-1', player2Id: 'p-3', player1PartnerId: null, player2PartnerId: null },
    ]);

    const res = await GET(new NextRequest('http://localhost:3000/api/players/p-1/pre-link-summary'), { params: Promise.resolve({ id: 'p-1' }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data).toEqual({ totalMatches: 2, wins: 1, losses: 1, winRate: 50, since: since.toISOString() });
  });
});
