import { NextRequest } from 'next/server';

const mockUserFindMany = jest.fn();
const mockPlayerFindMany = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findMany: (...args: unknown[]) => mockUserFindMany(...args) },
    player: { findMany: (...args: unknown[]) => mockPlayerFindMany(...args) },
  },
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _perm: unknown, _ctx: unknown, handler: () => unknown) => handler(),
}));

import { GET } from '../route';

describe('GET /api/users (cursor pagination)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPlayerFindMany.mockResolvedValue([]);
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

  it('rejeita limit inválido com 400 VALIDATION_ERROR', async () => {
    const req = new NextRequest('http://localhost/api/users?limit=500');
    const res = await GET(req);
    expect(res.status).toBe(400);
  });
});
