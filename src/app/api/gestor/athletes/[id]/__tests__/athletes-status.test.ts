import { NextRequest } from 'next/server';

const mockPrisma = {
  playerCT: { findFirst: jest.fn(), update: jest.fn() },
  guardianLink: { updateMany: jest.fn(), deleteMany: jest.fn() },
  consentRecord: { updateMany: jest.fn(), deleteMany: jest.fn() },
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
jest.mock('@/services/ct-billing-guard', () => ({
  assertCtWritable: jest.fn().mockResolvedValue(null),
}));

describe('PATCH /api/gestor/athletes/[id] — inativar e reativar atleta', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('inativa atleta para INACTIVE com endedAt sem alterar GuardianLink ou ConsentRecord (ECA)', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({
      id: 'pct-1', playerId: 'p-1', status: 'ACTIVE', player: { id: 'p-1', name: 'Lucas' },
    });
    mockPrisma.playerCT.update.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/gestor/athletes/p-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'INACTIVE' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'p-1' }) });

    expect(res.status).toBe(200);
    expect(mockPrisma.playerCT.update).toHaveBeenCalledWith({
      where: { id: 'pct-1' },
      data: { status: 'INACTIVE', endedAt: expect.any(Date) },
    });
    expect(mockPrisma.guardianLink.updateMany).not.toHaveBeenCalled();
    expect(mockPrisma.guardianLink.deleteMany).not.toHaveBeenCalled();
    expect(mockPrisma.consentRecord.updateMany).not.toHaveBeenCalled();
    expect(mockPrisma.consentRecord.deleteMany).not.toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ action: 'ATLETA_INATIVADO_ELENCO' }) }),
    );
  });

  it('reativa atleta INACTIVE para ACTIVE preservando since e limpando endedAt', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({
      id: 'pct-1', playerId: 'p-1', status: 'INACTIVE', player: { id: 'p-1', name: 'Lucas' },
    });
    mockPrisma.playerCT.update.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/gestor/athletes/p-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ACTIVE' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'p-1' }) });

    expect(res.status).toBe(200);
    expect(mockPrisma.playerCT.update).toHaveBeenCalledWith({
      where: { id: 'pct-1' },
      data: { status: 'ACTIVE', endedAt: null },
    });
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ action: 'ATLETA_REATIVADO_ELENCO' }) }),
    );
  });
});
