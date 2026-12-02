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

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';

const NOW = new Date('2024-06-15T12:00:00Z');

/** CT com trial em andamento (criado 10 dias atrás → 20 dias restantes). */
const CT_TRIAL = {
  id: 'ct1', name: 'Academia Alpha', slug: 'alpha',
  status: 'ACTIVE', billingExempt: false,
  cnpj: '12345678000190', legalName: 'Alpha Ltda', email: 'contato@alpha.com', phone: null,
  createdAt: new Date('2024-06-05T00:00:00Z'),
  subscriptions: [],
};

/** CT com assinatura ativa. */
const CT_ACTIVE = {
  id: 'ct2', name: 'Clube Beta', slug: 'beta', status: 'ACTIVE', billingExempt: false,
  cnpj: null, legalName: null, email: null, phone: '41999999999', createdAt: new Date('2024-01-01T00:00:00Z'),
  subscriptions: [{ planTier: 'CT_PERFORMANCE', cycle: 'MONTHLY', status: 'ACTIVE', pastDueSince: null, currentPeriodEnd: new Date('2024-07-01T00:00:00Z') }],
};

/** CT inadimplente. */
const CT_PAST_DUE = {
  id: 'ct3', name: 'Clube Gamma', slug: 'gamma', status: 'ACTIVE', billingExempt: false,
  cnpj: null, legalName: null, email: null, phone: null, createdAt: new Date('2024-01-01T00:00:00Z'),
  subscriptions: [{ planTier: 'CT_FULL', cycle: 'MONTHLY', status: 'PAST_DUE', pastDueSince: new Date('2024-06-08T00:00:00Z'), currentPeriodEnd: new Date('2024-06-01T00:00:00Z') }],
};

/** CT isento. */
const CT_EXEMPT = {
  id: 'ct4', name: 'Clube Delta', slug: 'delta',
  status: 'ACTIVE', billingExempt: true,
  cnpj: null, legalName: null, email: null, phone: null,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  subscriptions: [],
};

function makeReq(role = 'ADMIN') {
  return new NextRequest('http://localhost/api/admin/clubs', {
    headers: { 'x-test-role': role },
  });
}

describe('GET /api/admin/clubs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(NOW);
  });

  afterEach(() => jest.useRealTimers());

  it('retorna 403 quando usuário não tem permissão platform:ct:manage', async () => {
    const res = await GET(makeReq('ATLETA'));
    expect(res.status).toBe(403);
  });

  it('retorna 200 com billingState calculado para cada CT', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([CT_TRIAL, CT_ACTIVE, CT_PAST_DUE, CT_EXEMPT]);

    const res = await GET(makeReq());
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.items).toHaveLength(4);

    // createdAt e subscriptions não devem vazar no payload
    for (const item of body.items) {
      expect(item).not.toHaveProperty('createdAt');
      expect(item).not.toHaveProperty('subscriptions');
      expect(item).toHaveProperty('billingState');
    }
  });

  it('CT sem assinatura e dentro do trial retorna FREE_TRIAL com daysRemaining correto', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([CT_TRIAL]);

    const res = await GET(makeReq());
    const { items } = await res.json();
    const bs = items[0].billingState;

    expect(bs.status).toBe('FREE_TRIAL');
    expect(bs.daysRemaining).toBe(20); // 30 - 10 dias usados
    expect(bs.planTier).toBeNull();
  });

  it('CT com assinatura ACTIVE retorna status ACTIVE', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([CT_ACTIVE]);

    const res = await GET(makeReq());
    const { items } = await res.json();
    const bs = items[0].billingState;

    expect(bs.status).toBe('ACTIVE');
    expect(bs.planTier).toBe('CT_PERFORMANCE');
    expect(bs.cycle).toBe('MONTHLY');
  });

  it('CT com subscription PAST_DUE retorna status PAST_DUE com daysOverdue', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([CT_PAST_DUE]);

    const res = await GET(makeReq());
    const { items } = await res.json();
    const bs = items[0].billingState;

    expect(bs.status).toBe('PAST_DUE');
    expect(bs.daysOverdue).toBe(7); // 15 jun - 8 jun = 7 dias
    expect(bs.pastDueSince).toBeTruthy();
  });

  it('CT billingExempt retorna status EXEMPT', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([CT_EXEMPT]);

    const res = await GET(makeReq());
    const { items } = await res.json();

    expect(items[0].billingState.status).toBe('EXEMPT');
  });

  it('retorna lista vazia sem erro quando não há CTs', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValueOnce([]);

    const res = await GET(makeReq());
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.items).toHaveLength(0);
  });
});
