import { NextRequest } from 'next/server';

const mockPrisma = {
  user: { findUnique: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
  auditLog: { create: jest.fn() },
};
let mockActorRoles = ['SUPORTE'];
const mockIsProtectedTarget = jest.fn();

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _ctx, handler: (p: { user: { id: string }; actor: { id: string; roles: string[] } }) => unknown) =>
    handler({ user: { id: 'actor-1' }, actor: { id: 'actor-1', roles: mockActorRoles } }),
  ),
}));
jest.mock('@/core/access', () => ({ getProfiles: jest.fn(() => mockActorRoles) }));
jest.mock('@/app/api/support/access-requests/support-access.logic', () => ({
  isProtectedTarget: (...args: unknown[]) => mockIsProtectedTarget(...args),
}));

function makeReq(body: unknown): NextRequest {
  return new NextRequest('http://localhost:3000/api/users/u-gestor-1', {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('PATCH /api/users/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockActorRoles = ['SUPORTE'];
    mockIsProtectedTarget.mockResolvedValue(false);
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u-gestor-1', email: 'gestor@ct.com' });
    mockPrisma.user.update.mockResolvedValue({
      id: 'u-gestor-1', name: 'Gestor Novo', email: 'gestor@ct.com', cpf: '12345678901',
      role: 'ANNOTATOR', isActive: true, canOperate: true, updatedAt: new Date(),
    });
    mockPrisma.auditLog.create.mockResolvedValue({ id: 'al-1' });
  });

  it('SUPORTE atualiza dados do gestor sem alterar email', async () => {
    const { PATCH } = await import('../route');
    const res = await PATCH(makeReq({ name: 'Gestor Novo', cpf: '123.456.789-01', isActive: true, canOperate: true }), {
      params: Promise.resolve({ id: 'u-gestor-1' }),
    });

    expect(res.status).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: 'Gestor Novo', cpf: '12345678901', isActive: true, canOperate: true, version: { increment: 1 } },
      }),
    );
  });

  it.each([['SUPORTE'], ['ADMIN']])('%s tentando alterar email recebe 403 FORBIDDEN', async (role) => {
    mockActorRoles = [role];
    const { PATCH } = await import('../route');
    const res = await PATCH(makeReq({ name: 'Gestor', email: 'outro@ct.com', cpf: '12345678901' }), {
      params: Promise.resolve({ id: 'u-gestor-1' }),
    });

    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe('FORBIDDEN');
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it('SUPORTE tentando editar conta protegida recebe 403 TARGET_NOT_ELIGIBLE', async () => {
    mockIsProtectedTarget.mockResolvedValue(true);
    const { PATCH } = await import('../route');
    const res = await PATCH(makeReq({ name: 'Admin', cpf: '12345678901' }), {
      params: Promise.resolve({ id: 'u-admin-1' }),
    });

    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe('TARGET_NOT_ELIGIBLE');
  });

  it('retorna 409 CONFLICT quando CPF duplicado dispara P2002', async () => {
    mockPrisma.user.update.mockRejectedValue({ code: 'P2002', meta: { target: ['cpf'] } });
    const { PATCH } = await import('../route');
    const res = await PATCH(makeReq({ name: 'Gestor', cpf: '12345678901' }), {
      params: Promise.resolve({ id: 'u-gestor-1' }),
    });

    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.error).toBe('CONFLICT');
    expect(json.message).toContain('CPF');
  });

  it('retorna 409 VERSION_CONFLICT quando version está desatualizada', async () => {
    mockPrisma.user.updateMany.mockResolvedValue({ count: 0 });
    const { PATCH } = await import('../route');
    const res = await PATCH(makeReq({ name: 'Gestor', cpf: '12345678901', version: 7 }), {
      params: Promise.resolve({ id: 'u-gestor-1' }),
    });

    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('VERSION_CONFLICT');
  });
});
