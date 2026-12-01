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
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

import { NextRequest } from 'next/server';
import { PATCH } from '../route';
import { prisma } from '@/lib/prisma';

describe('PATCH /api/admin/clubs/[id]/billing-exempt', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('isenta clube (billingExempt=true) e retorna 200', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'ct1' });
    (prisma.trainingCenter.update as jest.Mock).mockResolvedValueOnce({
      id: 'ct1',
      name: 'Academia Alpha',
      slug: 'alpha',
      status: 'ACTIVE',
      billingExempt: true,
      cnpj: null,
      legalName: null,
      email: null,
      phone: null,
    });

    const req = new NextRequest('http://localhost/api/admin/clubs/ct1/billing-exempt', {
      method: 'PATCH',
      headers: { 'x-test-role': 'ADMIN', 'content-type': 'application/json' },
      body: JSON.stringify({ billingExempt: true }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'ct1' }) });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.item.billingExempt).toBe(true);
    expect(prisma.trainingCenter.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'ct1' }, data: { billingExempt: true } }),
    );
  });

  it('retorna 404 quando clube não existe', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce(null);

    const req = new NextRequest('http://localhost/api/admin/clubs/missing/billing-exempt', {
      method: 'PATCH',
      headers: { 'x-test-role': 'ADMIN', 'content-type': 'application/json' },
      body: JSON.stringify({ billingExempt: false }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'missing' }) });
    expect(res.status).toBe(404);
  });

  it('retorna 403 para usuário sem permissão platform:ct:manage', async () => {
    const req = new NextRequest('http://localhost/api/admin/clubs/ct1/billing-exempt', {
      method: 'PATCH',
      headers: { 'x-test-role': 'ATLETA', 'content-type': 'application/json' },
      body: JSON.stringify({ billingExempt: true }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'ct1' }) });
    expect(res.status).toBe(403);
  });
});
