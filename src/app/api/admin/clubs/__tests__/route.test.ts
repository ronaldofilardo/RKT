jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((req: any, _perm: string, _ctx: any, handler: (ctx: any) => Promise<Response>) => {
    const role = req.headers.get('x-test-role');
    if (role !== 'ADMIN') {
      return new Response(JSON.stringify({ error: 'FORBIDDEN' }), { status: 403 });
    }
    return handler({ user: { id: 'admin-1' }, actor: { userId: 'admin-1', memberships: [] } });
  }),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: {
      findMany: jest.fn(),
    },
  },
}));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';

describe('GET /api/admin/clubs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 200 com a lista de clubes e status para ADMIN', async () => {
    const items = [
      { id: 'ct1', name: 'Academia Alpha', slug: 'alpha', status: 'ACTIVE', cnpj: null, legalName: null, email: null, phone: null },
      { id: 'ct2', name: 'Clube Beta', slug: 'beta', status: 'SUSPENDED', cnpj: null, legalName: null, email: null, phone: null },
    ];
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce(items);

    const req = new NextRequest('http://localhost/api/admin/clubs', {
      headers: { 'x-test-role': 'ADMIN' },
    });
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.items).toEqual(items);
  });

  it('retorna 403 quando usuário não tem permissão platform:ct:manage', async () => {
    const req = new NextRequest('http://localhost/api/admin/clubs', {
      headers: { 'x-test-role': 'ATLETA' },
    });
    const res = await GET(req);
    expect(res.status).toBe(403);
  });
});
