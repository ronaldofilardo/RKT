jest.mock('@/lib/prisma', () => {
  const { createPrismaMockFactory } = require('./sessionServiceTestKit');
  return createPrismaMockFactory();
});

import { prisma } from '@/lib/prisma';
import { createMockTx } from './sessionServiceTestKit';

const mockPrisma = prisma as any;
const mockTx = createMockTx();

describe('sessionService - ciclo de vida e endorsement', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.$transaction.mockImplementation((fn: any) => fn(mockTx));
  });

  describe('reactivateOrCreateSession', () => {
    it('deve criar nova sessão quando não há existentes', async () => {
      const { reactivateOrCreateSession } = await import('@/services/sessionService');
      mockTx.matchAnnotationSession.create.mockResolvedValue({
        id: 'new-session',
        matchId: 'm1',
        annotatorUserId: 'user-1',
        isActive: true,
        status: 'IN_PROGRESS',
        annotator: { id: 'user-1', name: 'Coach', email: 'c@test.com' },
      });

      const result = await reactivateOrCreateSession('m1', 'user-1', []);

      expect(mockTx.matchAnnotationSession.create).toHaveBeenCalledWith({
        data: { matchId: 'm1', annotatorUserId: 'user-1', isActive: true, status: 'IN_PROGRESS' },
        include: { annotator: { select: { id: true, name: true, email: true } } },
      });
      expect(result.id).toBe('new-session');
    });

    it('deve reativar a sessão mais recente', async () => {
      const { reactivateOrCreateSession } = await import('@/services/sessionService');
      const existingSessions = [{ id: 'recent-session', isActive: false, status: 'ABANDONED' }];
      mockTx.matchAnnotationSession.update.mockResolvedValue({
        id: 'recent-session',
        isActive: true,
        status: 'IN_PROGRESS',
        annotator: { id: 'user-1', name: 'Coach', email: 'c@test.com' },
      });

      await reactivateOrCreateSession('m1', 'user-1', existingSessions as any);

      expect(mockTx.matchAnnotationSession.update).toHaveBeenCalledWith({
        where: { id: 'recent-session' },
        data: { isActive: true, status: 'IN_PROGRESS' },
        include: { annotator: { select: { id: true, name: true, email: true } } },
      });
    });

    it('deve abandonar sessões mais antigas quando há múltiplas', async () => {
      const { reactivateOrCreateSession } = await import('@/services/sessionService');
      const existingSessions = [
        { id: 'recent-session', isActive: false, status: 'ABANDONED' },
        { id: 'old-session-1', isActive: false, status: 'ABANDONED' },
        { id: 'old-session-2', isActive: false, status: 'ABANDONED' },
      ];
      mockTx.matchAnnotationSession.update.mockResolvedValue({
        id: 'recent-session',
        isActive: true,
        status: 'IN_PROGRESS',
        annotator: { id: 'user-1', name: 'Coach', email: 'c@test.com' },
      });

      await reactivateOrCreateSession('m1', 'user-1', existingSessions as any);

      expect(mockTx.matchAnnotationSession.updateMany).toHaveBeenCalledWith({
        where: { id: { in: ['old-session-1', 'old-session-2'] } },
        data: { status: 'ABANDONED', isActive: false },
      });
      expect(mockTx.matchAnnotationSession.update).toHaveBeenCalledWith({
        where: { id: 'recent-session' },
        data: { isActive: true, status: 'IN_PROGRESS' },
        include: { annotator: { select: { id: true, name: true, email: true } } },
      });
    });
  });

  describe('checkMatchExists', () => {
    it('deve verificar se partida existe', async () => {
      const { checkMatchExists } = await import('@/services/sessionService');
      mockPrisma.match.findUnique.mockResolvedValue({
        state: 'IN_PROGRESS',
        openForAnnotation: true,
        _count: { pointLog: 5 },
      });

      await checkMatchExists('m1');

      expect(mockPrisma.match.findUnique).toHaveBeenCalledWith({
        where: { id: 'm1' },
        select: {
          state: true,
          openForAnnotation: true,
          version: true,
          scoreState: true,
          createdByUserId: true,
          ctId: true,
          isTemplate: true,
          _count: { select: { pointLog: true } },
        },
      });
    });
  });

  describe('createEndorsement', () => {
    it('deve criar endorsement', async () => {
      const { createEndorsement } = await import('@/services/sessionService');
      mockPrisma.annotationEndorsement.create.mockResolvedValue({
        id: 'e1',
        sessionId: 's1',
        endorsedByUserId: 'user-1',
        endorsedBy: { id: 'user-1', name: 'Coach', email: 'c@test.com' },
      });

      await createEndorsement('s1', 'user-1');

      expect(mockPrisma.annotationEndorsement.create).toHaveBeenCalledWith({
        data: { sessionId: 's1', endorsedByUserId: 'user-1' },
        include: { endorsedBy: { select: { id: true, name: true, email: true } } },
      });
    });
  });
});
