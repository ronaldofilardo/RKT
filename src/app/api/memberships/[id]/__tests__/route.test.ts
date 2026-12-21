import { NextRequest } from 'next/server';

const mockPrisma = {
  membership: { findUnique: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
  auditLog: { create: jest.fn() },
};
const mockInvalidateActor = jest.fn();
const mockInvalidateSessionCache = jest.fn();
let mockActor: Record<string, unknown> = {
  id: 'u-gestor-1',
  profiles: ['GESTOR'],
  memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE' }],
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/services/accessService', () => ({ invalidateActor: (...a: unknown[]) => mockInvalidateActor(...a) }));
jest.mock('@/lib/session-version.logic', () => ({ invalidateSessionCache: (...a: unknown[]) => mockInvalidateSessionCache(...a) }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _act: unknown, _res: unknown, handler: (ctx: unknown) => Promise<Response>) =>
    handler({ user: { id: 'u-gestor-1' }, actor: mockActor }),
}));

describe('PATCH /api/memberships/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockActor = {
      id: 'u-gestor-1',
      profiles: ['GESTOR'],
      memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE' }],
    };
  });

  it('bloqueia gestor tentando alterar vínculo de outro clube (IDOR -> 403)', async () => {
    mockPrisma.membership.findUnique.mockResolvedValue({
      id: 'mem-other', userId: 'u-coach-2', kind: 'TREINADOR', ctId: 'ct-2', status: 'ACTIVE',
    });
    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/memberships/mem-other', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'SUSPENDED' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'mem-other' }) });
    expect(res.status).toBe(403);
    expect(mockPrisma.membership.update).not.toHaveBeenCalled();
  });

  it('bloqueia gestor tentando alterar vínculo GESTOR ou PLATAFORMA (403)', async () => {
    mockPrisma.membership.findUnique.mockResolvedValue({
      id: 'mem-gestor', userId: 'u-gestor-2', kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE',
    });
    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/memberships/mem-gestor', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'ENDED' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'mem-gestor' }) });
    expect(res.status).toBe(403);
  });

  it('permite gestor inativar treinador do próprio clube, invalida cache e grava AuditLog', async () => {
    mockPrisma.membership.findUnique.mockResolvedValue({
      id: 'mem-coach', userId: 'u-coach-1', kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE',
    });
    mockPrisma.membership.update.mockResolvedValue({
      id: 'mem-coach', userId: 'u-coach-1', kind: 'TREINADOR', ctId: 'ct-1', status: 'SUSPENDED', endedAt: null,
    });
    mockPrisma.auditLog.create.mockResolvedValue({});

    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/memberships/mem-coach', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'SUSPENDED' }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'mem-coach' }) });
    expect(res.status).toBe(200);
    expect(mockInvalidateActor).toHaveBeenCalledWith('u-coach-1');
    expect(mockInvalidateSessionCache).toHaveBeenCalledWith('u-coach-1');
    expect(mockPrisma.auditLog.create).toHaveBeenCalled();
  });

  it('retorna 409 VERSION_CONFLICT quando version está desatualizada', async () => {
    mockPrisma.membership.findUnique.mockResolvedValue({
      id: 'mem-coach', userId: 'u-coach-1', kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE',
    });
    mockPrisma.membership.updateMany.mockResolvedValue({ count: 0 });

    const { PATCH } = await import('../route');
    const req = new NextRequest('http://localhost/api/memberships/mem-coach', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'SUSPENDED', version: 3 }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'mem-coach' }) });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('VERSION_CONFLICT');
  });
});
