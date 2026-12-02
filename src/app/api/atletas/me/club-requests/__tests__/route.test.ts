import { NextRequest } from 'next/server';
import { GET, POST } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findFirst: jest.fn() },
    trainingCenter: { findMany: jest.fn(), findFirst: jest.fn() },
    playerCT: { findFirst: jest.fn(), upsert: jest.fn() },
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _res, handler) => handler({ user: { id: 'athlete-u-1' } })),
}));

describe('/api/atletas/me/club-requests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET lista clubes ativos com status de vínculo do atleta', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'p-1',
      playerCts: [{ ctId: 'ct-1', status: 'PENDING', since: new Date() }],
    });
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([
      { id: 'ct-1', name: 'Clube Alpha', address: { city: 'SP', state: 'SP' } },
    ]);

    const res = await GET(new NextRequest('http://localhost:3000/api/atletas/me/club-requests'));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.items[0].linkStatus).toBe('PENDING');
  });

  it('POST cria solicitação PENDING para o clube escolhido', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValueOnce({ id: 'p-1' });
    (prisma.trainingCenter.findFirst as jest.Mock).mockResolvedValueOnce({ id: 'ct-1' });
    (prisma.playerCT.findFirst as jest.Mock).mockResolvedValueOnce(null);
    (prisma.playerCT.upsert as jest.Mock).mockResolvedValueOnce({ id: 'pct-1', status: 'PENDING' });

    const req = new NextRequest('http://localhost:3000/api/atletas/me/club-requests', {
      method: 'POST',
      body: JSON.stringify({ ctId: 'ct-1' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(prisma.playerCT.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ playerId: 'p-1', ctId: 'ct-1', status: 'PENDING' }),
      }),
    );
  });
});
