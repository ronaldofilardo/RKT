import { NextRequest } from 'next/server';

const mockPrisma = {
  membership: { findFirst: jest.fn(), update: jest.fn(), count: jest.fn() },
  matchAssignedCoach: { deleteMany: jest.fn() },
  auditLog: { create: jest.fn() },
};
const mockInvalidateActor = jest.fn();
const mockInvalidateSessionCache = jest.fn();
const mockBumpSessionVersion = jest.fn();

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/services/accessService', () => ({
  invalidateActor: (...a: unknown[]) => mockInvalidateActor(...a),
  bumpSessionVersion: (...a: unknown[]) => mockBumpSessionVersion(...a),
}));
jest.mock('@/lib/session-version.logic', () => ({
  invalidateSessionCache: (...a: unknown[]) => mockInvalidateSessionCache(...a),
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _act: unknown, _res: unknown, handler: (ctx: unknown) => Promise<Response>) =>
    handler({ user: { id: 'u-gestor-1' } }),
}));
jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn().mockResolvedValue('ct-1'),
  denyGestor: jest.fn(),
}));
jest.mock('@/services/ct-billing-guard', () => ({
  assertCtWritable: jest.fn().mockResolvedValue(null),
}));

describe('PATCH /api/gestor/coaches/[id] — inativar e reativar treinador', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('inativa treinador para SUSPENDED, limpa designações futuras e audita sem derrubar outro CT', async () => {
    mockPrisma.membership.findFirst.mockResolvedValue({
      id: 'mem-1', userId: 'u-coach-1', ctId: 'ct-1', status: 'ACTIVE', user: { id: 'u-coach-1', name: 'Carlos' },
    });
    mockPrisma.membership.update.mockResolvedValue({});
    mockPrisma.membership.count.mockResolvedValue(1);
    mockPrisma.matchAssignedCoach.deleteMany.mockResolvedValue({ count: 1 });
    mockPrisma.auditLog.create.mockResolvedValue({});

    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/gestor/coaches/u-coach-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SUSPENDED' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'u-coach-1' }) });

    expect(res.status).toBe(200);
    expect(mockPrisma.membership.update).toHaveBeenCalledWith({
      where: { id: 'mem-1' },
      data: { status: 'SUSPENDED', endedAt: expect.any(Date) },
    });
    expect(mockInvalidateActor).toHaveBeenCalledWith('u-coach-1');
    expect(mockInvalidateSessionCache).toHaveBeenCalledWith('u-coach-1');
    expect(mockBumpSessionVersion).not.toHaveBeenCalled();
    expect(mockPrisma.matchAssignedCoach.deleteMany).toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ action: 'TREINADOR_INATIVADO' }) }),
    );
  });

  it('reativa treinador SUSPENDED para ACTIVE limpando endedAt', async () => {
    mockPrisma.membership.findFirst.mockResolvedValue({
      id: 'mem-1', userId: 'u-coach-1', ctId: 'ct-1', status: 'SUSPENDED', user: { id: 'u-coach-1', name: 'Carlos' },
    });
    mockPrisma.membership.update.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/gestor/coaches/u-coach-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ACTIVE' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'u-coach-1' }) });

    expect(res.status).toBe(200);
    expect(mockPrisma.membership.update).toHaveBeenCalledWith({
      where: { id: 'mem-1' },
      data: { status: 'ACTIVE', endedAt: null },
    });
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ action: 'TREINADOR_REATIVADO' }) }),
    );
  });
});
