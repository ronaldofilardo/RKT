jest.mock('@/lib/prisma', () => {
  const prismaMock: any = {
    match: { findFirst: jest.fn(), update: jest.fn(), delete: jest.fn() },
    pointLog: { deleteMany: jest.fn() },
    matchAnnotationSession: { deleteMany: jest.fn() },
    matchScoreEdit: { create: jest.fn() },
    $transaction: jest.fn((ops) => Promise.all(ops)),
  };
  return { prisma: prismaMock };
});

import { prisma } from '@/lib/prisma';

const mockPrisma = prisma as any;

describe('deleteMatch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar erro se partida não existe', async () => {
    const { deleteMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue(null);

    const result = await deleteMatch('nonexistent', { type: 'soft' });

    expect(result).toEqual({ error: 'MATCH_NOT_FOUND' });
  });

  it('deve bloquear hard delete de partida FINISHED', async () => {
    const { deleteMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'FINISHED',
      pointLog: [],
      annotationSessions: [],
    });

    const result = await deleteMatch('m1', { type: 'hard' });

    expect(result).toEqual({
      error: 'CANNOT_DELETE_FINISHED: Partidas finalizadas não podem ser excluídas permanentemente',
    });
  });

  it('deve permitir hard delete de partida com pontos', async () => {
    const { deleteMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'IN_PROGRESS',
      pointLog: [{ id: 'p1' }, { id: 'p2' }],
      annotationSessions: [],
    });
    mockPrisma.match.delete.mockResolvedValue({ id: 'm1' });

    const result = await deleteMatch('m1', { type: 'hard' });

    expect(result).toEqual({
      success: true,
      type: 'hard',
      stats: { points: 2, annotationSessions: 0 },
    });
    expect(mockPrisma.match.delete).toHaveBeenCalledWith({ where: { id: 'm1' } });
  });

  it('deve realizar hard delete com sucesso', async () => {
    const { deleteMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'SCHEDULED',
      pointLog: [],
      annotationSessions: [],
    });
    mockPrisma.match.delete.mockResolvedValue({ id: 'm1' });

    const result = await deleteMatch('m1', { type: 'hard' });

    expect(result).toEqual({
      success: true,
      type: 'hard',
      stats: { points: 0, annotationSessions: 0 },
    });
    expect(mockPrisma.match.delete).toHaveBeenCalledWith({ where: { id: 'm1' } });
  });

  it('deve realizar soft delete marcando como CANCELLED', async () => {
    const { deleteMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'SCHEDULED',
      pointLog: [],
      annotationSessions: [],
    });
    mockPrisma.match.update.mockResolvedValue({ id: 'm1', state: 'CANCELLED' });

    const result = await deleteMatch('m1', { type: 'soft' });

    expect(result).toEqual({
      success: true,
      type: 'soft',
      stats: { points: 0, annotationSessions: 0 },
    });
    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: 'CANCELLED', deletedAt: expect.any(Date) }),
      }),
    );
  });

  it('deve salvar motivo e deletedBy no soft delete', async () => {
    const { deleteMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'IN_PROGRESS',
      pointLog: [],
      annotationSessions: [],
    });
    mockPrisma.match.update.mockResolvedValue({ id: 'm1' });

    await deleteMatch('m1', {
      type: 'soft',
      reason: 'Partida cancelada pelo organizador',
      deletedBy: 'user123',
    });

    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: 'CANCELLED',
          deletedAt: expect.any(Date),
          deletedBy: 'user123',
          finishNote: 'Partida cancelada pelo organizador',
        }),
      }),
    );
  });
});
