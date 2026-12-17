jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: jest.fn(), update: jest.fn(), delete: jest.fn() },
    pointLog: { deleteMany: jest.fn() },
    matchAnnotationSession: { deleteMany: jest.fn() },
    auditLog: { create: jest.fn(), findFirst: jest.fn() },
    $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
  },
}));

jest.mock('@/services/match-audit.service', () => ({
  recordMatchAudit: jest.fn().mockResolvedValue(undefined),
}));

import { prisma } from '@/lib/prisma';
import { deleteMatch } from '../match-service-delete.service';
import { recordMatchAudit } from '../match-audit.service';

const mockPrisma = prisma as unknown as { match: { findFirst: jest.Mock; update: jest.Mock } };

describe('deleteMatch — partidas encerradas pelo gestor (soft delete)', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('permite soft delete de partida FINISHED para gestor preservando state FINISHED', async () => {
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm-fin', state: 'FINISHED', ctId: 'ct-1', pointLog: [{ id: 'p1' }], annotationSessions: [],
    });
    mockPrisma.match.update.mockResolvedValue({ id: 'm-fin' });

    const result = await deleteMatch('m-fin', {
      type: 'soft', deletedBy: 'gestor-1', reason: 'Duplicada', allowFinishedSoftDelete: true,
    });

    expect(result).toEqual({ success: true, type: 'soft', stats: { points: 1, annotationSessions: 0 } });
    expect(mockPrisma.match.update).toHaveBeenCalledWith({
      where: { id: 'm-fin' },
      data: expect.objectContaining({ deletedAt: expect.any(Date), deletedBy: 'gestor-1', finishNote: 'Duplicada' }),
    });
    expect(mockPrisma.match.update.mock.calls[0][0].data.state).toBeUndefined();
    expect(recordMatchAudit).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'MATCH_DELETED', matchId: 'm-fin', meta: expect.objectContaining({ previousState: 'FINISHED', deleteType: 'soft' }) }),
    );
  });

  it('bloqueia soft delete de partida FINISHED quando allowFinishedSoftDelete=false', async () => {
    mockPrisma.match.findFirst.mockResolvedValue({ id: 'm-fin', state: 'FINISHED', pointLog: [], annotationSessions: [] });
    const result = await deleteMatch('m-fin', { type: 'soft', deletedBy: 'user-1', allowFinishedSoftDelete: false });
    expect(result).toEqual({ error: 'CANNOT_DELETE_FINISHED: Partidas finalizadas não podem ser excluídas permanentemente' });
    expect(mockPrisma.match.update).not.toHaveBeenCalled();
  });

  it('bloqueia hard delete de partida FINISHED mesmo com allowFinishedSoftDelete=true', async () => {
    mockPrisma.match.findFirst.mockResolvedValue({ id: 'm-fin', state: 'FINISHED', pointLog: [], annotationSessions: [] });
    const result = await deleteMatch('m-fin', { type: 'hard', deletedBy: 'gestor-1', allowFinishedSoftDelete: true });
    expect(result).toEqual({ error: 'CANNOT_DELETE_FINISHED: Partidas finalizadas não podem ser excluídas permanentemente' });
  });

  it('retorna MATCH_NOT_FOUND quando partida já estiver soft-deleted', async () => {
    mockPrisma.match.findFirst.mockResolvedValue(null);
    const result = await deleteMatch('m-deleted', { type: 'soft', allowFinishedSoftDelete: true });
    expect(mockPrisma.match.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'm-deleted', deletedAt: null } }));
    expect(result).toEqual({ error: 'MATCH_NOT_FOUND' });
  });
});
