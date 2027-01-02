import { NextRequest } from 'next/server';

const mockUserFindMany = jest.fn();
const mockPlayerFindMany = jest.fn();
const mockGuardianLinkFindMany = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findMany: (...args: unknown[]) => mockUserFindMany(...args) },
    player: { findMany: (...args: unknown[]) => mockPlayerFindMany(...args) },
    guardianLink: { findMany: (...args: unknown[]) => mockGuardianLinkFindMany(...args) },
  },
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _perm: unknown, _ctx: unknown, handler: () => unknown) => handler(),
}));

import { GET } from '../route';

describe('GET /api/users (cursor pagination e flags PF)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPlayerFindMany.mockResolvedValue([]);
    mockGuardianLinkFindMany.mockResolvedValue([]);
  });

  it('retorna nextCursor quando há mais registros além do limit', async () => {
    mockUserFindMany.mockResolvedValue([
      { id: 'u1', name: 'A', email: 'a@x.com', cpf: null, role: 'ANNOTATOR', canOperate: true, isActive: true, createdAt: new Date() },
      { id: 'u2', name: 'B', email: 'b@x.com', cpf: null, role: 'ANNOTATOR', canOperate: true, isActive: true, createdAt: new Date() },
      { id: 'u3', name: 'C', email: 'c@x.com', cpf: null, role: 'ANNOTATOR', canOperate: true, isActive: true, createdAt: new Date() },
    ]);
    const req = new NextRequest('http://localhost/api/users?limit=2');
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.items).toHaveLength(2);
    expect(json.nextCursor).toBe('u2');
    expect(mockUserFindMany).toHaveBeenCalledWith(expect.objectContaining({ take: 3 }));
  });

  it('aplica cursor e retorna nextCursor=null no fim da lista', async () => {
    mockUserFindMany.mockResolvedValue([
      { id: 'u3', name: 'C', email: 'c@x.com', cpf: null, role: 'ANNOTATOR', canOperate: true, isActive: true, createdAt: new Date() },
    ]);
    const req = new NextRequest('http://localhost/api/users?cursor=u2&limit=2');
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.items).toHaveLength(1);
    expect(json.nextCursor).toBeNull();
    expect(mockUserFindMany).toHaveBeenCalledWith(expect.objectContaining({ cursor: { id: 'u2' }, skip: 1, take: 3 }));
  });

  it('marca hasPlayerCt apenas para PlayerCT ACTIVE e expõe hasGuardianLink', async () => {
    mockUserFindMany.mockResolvedValue([
      { id: 'u1', name: 'Atleta Clube', email: 'c@x.com', cpf: null, role: 'ANNOTATOR', canOperate: true, isActive: true, createdAt: new Date() },
      { id: 'u2', name: 'Responsável', email: 'r@x.com', cpf: null, role: 'ANNOTATOR', canOperate: false, isActive: true, createdAt: new Date() },
    ]);
    mockPlayerFindMany.mockResolvedValue([{ userId: 'u1', playerCts: [{ id: 'pct-1' }] }]);
    mockGuardianLinkFindMany.mockResolvedValue([{ guardianUserId: 'u2' }]);

    const res = await GET(new NextRequest('http://localhost/api/users'));
    const json = await res.json();

    expect(mockPlayerFindMany).toHaveBeenCalledWith(expect.objectContaining({
      select: { userId: true, playerCts: { where: { status: 'ACTIVE' }, select: { id: true } } },
    }));
    expect(mockGuardianLinkFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { guardianUserId: { in: ['u1', 'u2'] }, status: { in: ['ACTIVE', 'INVITED', 'EMANCIPATED'] }, revokedAt: null },
    }));
    expect(json.items[0]).toMatchObject({ hasPlayer: true, hasPlayerCt: true, hasGuardianLink: false });
    expect(json.items[1]).toMatchObject({ hasPlayer: false, hasPlayerCt: false, hasGuardianLink: true });
  });

  it('filtra por q (nome, e-mail ou CPF) e retorna billingExempt', async () => {
    mockUserFindMany.mockResolvedValue([
      {
        id: 'u9', name: 'Maria Resp', email: 'maria@x.com', cpf: '12345678900',
        role: 'ANNOTATOR', canOperate: false, isActive: true, billingExempt: true, createdAt: new Date(),
      },
    ]);
    const res = await GET(new NextRequest('http://localhost/api/users?q=123.456.789-00'));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(mockUserFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        OR: [
          { name: { contains: '123.456.789-00', mode: 'insensitive' } },
          { email: { contains: '123.456.789-00', mode: 'insensitive' } },
          { cpf: { contains: '12345678900' } },
        ],
      },
      select: expect.objectContaining({ billingExempt: true }),
    }));
    expect(json.items[0]).toMatchObject({ id: 'u9', billingExempt: true });
  });

  it('rejeita limit inválido com 400 VALIDATION_ERROR', async () => {
    const req = new NextRequest('http://localhost/api/users?limit=500');
    const res = await GET(req);
    expect(res.status).toBe(400);
  });
});
