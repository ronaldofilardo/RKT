jest.mock('@/lib/prisma', () => {
  const { createPrismaMockFactory } = require('./sessionServiceTestKit');
  return createPrismaMockFactory();
});

import { prisma } from '@/lib/prisma';
import { createMockTx, makeSuspendedSession } from './sessionServiceTestKit';

const mockPrisma = prisma as any;
const mockTx = createMockTx();

describe('sessionService - listagem e leitura', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.$transaction.mockImplementation((fn: any) => fn(mockTx));
  });

  describe('listSuspendedSessions', () => {
    it('deve buscar apenas sessões ABANDONED de partidas IN_PROGRESS ou FINISHED', async () => {
      const { listSuspendedSessions } = await import('@/services/sessionService');
      mockPrisma.matchAnnotationSession.findMany.mockResolvedValue([
        makeSuspendedSession('s1', 'm1', 'IN_PROGRESS', 'p1', 'p2'),
        makeSuspendedSession('s2', 'm2', 'FINISHED', 'p3', 'p4'),
      ]);

      const result = await listSuspendedSessions('user-1');

      expect(mockPrisma.matchAnnotationSession.findMany).toHaveBeenCalledWith({
        where: {
          annotatorUserId: 'user-1',
          status: 'ABANDONED',
          matchStateSnapshot: { not: null },
        },
        select: expect.objectContaining({
          id: true,
          annotatorUserId: true,
          isActive: true,
          status: true,
        }),
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
      expect(result).toHaveLength(2);
    });

    it('deve filtrar sessões ABANDONED cuja partida foi CANCELLED', async () => {
      const { listSuspendedSessions } = await import('@/services/sessionService');
      mockPrisma.matchAnnotationSession.findMany.mockResolvedValue([
        makeSuspendedSession('s1', 'm1', 'CANCELLED', 'p1', 'p2'),
        makeSuspendedSession('s2', 'm2', 'IN_PROGRESS', 'p3', 'p4'),
      ]);

      const result = await listSuspendedSessions('user-1');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('s2');
    });
  });

  describe('updateSession', () => {
    it('deve atualizar sessão com dados fornecidos', async () => {
      const { updateSession } = await import('@/services/sessionService');
      mockPrisma.matchAnnotationSession.update.mockResolvedValue({
        id: 's1',
        status: 'ABANDONED',
        isActive: false,
        annotator: { id: 'user-1', name: 'Coach', email: 'c@test.com' },
      });

      await updateSession('s1', {
        status: 'ABANDONED',
        isActive: false,
        matchStateSnapshot: '{}',
      });

      expect(mockPrisma.matchAnnotationSession.update).toHaveBeenCalledWith({
        where: { id: 's1' },
        data: { status: 'ABANDONED', isActive: false, matchStateSnapshot: '{}' },
        include: { annotator: { select: { id: true, name: true, email: true } } },
      });
    });
  });

  describe('getSessionWithMatch', () => {
    it('deve buscar sessão com matchId', async () => {
      const { getSessionWithMatch } = await import('@/services/sessionService');
      mockPrisma.matchAnnotationSession.findUnique.mockResolvedValue({
        id: 's1',
        matchId: 'm1',
        annotatorUserId: 'user-1',
        isActive: true,
        status: 'IN_PROGRESS',
      });

      const result = await getSessionWithMatch('s1', 'm1');

      expect(mockPrisma.matchAnnotationSession.findUnique).toHaveBeenCalledWith({
        where: { id: 's1' },
        select: { id: true, matchId: true, annotatorUserId: true, isActive: true, status: true },
      });
      expect(result).toBeTruthy();
    });
  });
});
