import { NextRequest } from 'next/server';
import { GET, POST } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findFirst: jest.fn() },
    trainingCenter: { findMany: jest.fn(), findFirst: jest.fn() },
    membership: { findMany: jest.fn(), findFirst: jest.fn() },
    playerCT: { findFirst: jest.fn(), upsert: jest.fn() },
    coachAthleteLink: { findFirst: jest.fn(), findUnique: jest.fn(), upsert: jest.fn() },
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _resolver, handler) => handler({ user: { id: 'u-atleta' } })),
}));

describe('/api/atletas/me/club-requests', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET retorna isMinor=true e listas vazias para atleta menor', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue({
      id: 'p-1', birthDate: new Date('2012-01-01T00:00:00Z'), playerCts: [], coachAthleteLinks: [],
    });
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.membership.findMany as jest.Mock).mockResolvedValue([]);

    const res = await GET(new NextRequest('http://localhost:3000/api/atletas/me/club-requests'));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.isMinor).toBe(true);
    expect(json.items).toEqual([]);
  });

  it('GET oculta demais opções quando atleta adulto já tem vínculo ativo', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue({
      id: 'p-1', birthDate: new Date('1995-01-01T00:00:00Z'),
      playerCts: [{ ctId: 'ct-1', status: 'ACTIVE' }], coachAthleteLinks: [],
    });
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValue([
      { id: 'ct-1', name: 'CT RKT', address: null },
      { id: 'ct-2', name: 'Clube 2', address: null },
    ]);
    (prisma.membership.findMany as jest.Mock).mockResolvedValue([]);

    const res = await GET(new NextRequest('http://localhost:3000/api/atletas/me/club-requests'));
    const json = await res.json();
    expect(json.activeLink).toEqual(expect.objectContaining({ id: 'ct-1', kind: 'CT', linkStatus: 'ACTIVE' }));
    expect(json.items).toEqual([]);
    expect(json.coaches).toEqual([]);
  });

  it('POST bloqueia atleta menor com 403', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue({ id: 'p-1', birthDate: new Date('2012-01-01T00:00:00Z') });
    const req = new NextRequest('http://localhost:3000/api/atletas/me/club-requests', {
      method: 'POST', body: JSON.stringify({ kind: 'CT', ctId: 'ct-1' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it('POST bloqueia novo vínculo quando atleta já possui vínculo ativo (409)', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue({ id: 'p-1', birthDate: new Date('1995-01-01T00:00:00Z') });
    (prisma.playerCT.findFirst as jest.Mock).mockResolvedValue({ id: 'pct-1' });
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/atletas/me/club-requests', {
      method: 'POST', body: JSON.stringify({ kind: 'COACH', coachUserId: 'coach-1' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it('POST cria solicitação para treinador particular com initiatedBy=ATHLETE', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue({ id: 'p-1', birthDate: new Date('1995-01-01T00:00:00Z') });
    (prisma.playerCT.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.coachAthleteLink.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.membership.findFirst as jest.Mock).mockResolvedValue({ userId: 'coach-1' });
    (prisma.coachAthleteLink.findUnique as jest.Mock).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/atletas/me/club-requests', {
      method: 'POST', body: JSON.stringify({ kind: 'COACH', coachUserId: 'coach-1' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(prisma.coachAthleteLink.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: expect.objectContaining({ initiatedBy: 'ATHLETE', status: 'PENDING' }) }),
    );
  });
});
