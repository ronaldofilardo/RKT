import { NextRequest } from 'next/server';

const mockPrisma = {
  playerCT: { findFirst: jest.fn(), update: jest.fn() },
  auditLog: { create: jest.fn() },
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _act: unknown, _res: unknown, handler: (ctx: unknown) => Promise<Response>) =>
    handler({ user: { id: 'u-gestor-1' } }),
}));
jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn().mockResolvedValue('ct-1'),
  denyGestor: jest.fn(),
}));

function deleteReq() {
  return new NextRequest('http://localhost:3000/api/gestor/athletes/p-1', { method: 'DELETE' });
}

describe('DELETE /api/gestor/athletes/[id] — remover do elenco (soft delete)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('encerra só o vínculo PlayerCT com status ENDED e endedAt, preservando histórico e ECA', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({
      id: 'pct-1', playerId: 'p-1', player: { id: 'p-1', name: 'Juca Balas' },
    });
    mockPrisma.playerCT.update.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const { DELETE } = await import('../route');
    const res = await DELETE(deleteReq(), { params: Promise.resolve({ id: 'p-1' }) });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ removed: true, playerId: 'p-1' });
    expect(mockPrisma.playerCT.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ ctId: 'ct-1' }) }),
    );
    expect(mockPrisma.playerCT.update).toHaveBeenCalledWith({
      where: { id: 'pct-1' },
      data: {
        status: 'ENDED',
        endedAt: expect.any(Date),
        endedByUserId: 'u-gestor-1',
        endedReason: 'GESTOR_REMOVED',
      },
    });
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorUserId: 'u-gestor-1',
          action: 'ATLETA_REMOVIDO_ELENCO',
          ctId: 'ct-1',
        }),
      }),
    );
  });

  it('retorna 404 quando o atleta não pertence ao elenco do clube', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue(null);

    const { DELETE } = await import('../route');
    const res = await DELETE(deleteReq(), { params: Promise.resolve({ id: 'p-x' }) });

    expect(res.status).toBe(404);
    expect((await res.json()).error).toBe('NOT_FOUND');
    expect(mockPrisma.playerCT.update).not.toHaveBeenCalled();
  });
});
