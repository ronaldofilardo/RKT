jest.mock('../../_logic', () => ({
  getGestorCtId: jest.fn(),
  denyGestor: jest.fn((msg: string) => new Response(JSON.stringify({ error: msg }), { status: 403 })),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: any, _perm: string, _ctx: any, handler: () => Promise<Response>) => handler()),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: jest.fn() },
  },
}));

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET } from '../route';
import { prisma } from '@/lib/prisma';
import { getGestorCtId } from '../../_logic';

const NOW = new Date('2024-06-15T12:00:00Z');

function makeReq() {
  return new NextRequest('http://localhost/api/gestor/billing');
}

describe('GET /api/gestor/billing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(NOW);
    (getGestorCtId as jest.Mock).mockResolvedValue('ct-123');
  });

  afterEach(() => jest.useRealTimers());

  it('retorna 403 quando gestor não encontrado', async () => {
    (getGestorCtId as jest.Mock).mockResolvedValue(null);
    const res = await GET(makeReq());
    expect(res.status).toBe(403);
  });

  it('retorna 404 quando CT não existe', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue(null);
    const res = await GET(makeReq());
    expect(res.status).toBe(404);
  });

  it('retorna billingState, subscription e invoices corretamente', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({
      createdAt: new Date('2024-01-01T00:00:00Z'),
      billingExempt: false,
      subscriptions: [{
        planTier: 'CT_PERFORMANCE',
        cycle: 'MONTHLY',
        status: 'ACTIVE',
        pastDueSince: null,
        currentPeriodEnd: new Date('2024-07-01T00:00:00Z'),
        invoices: [{
          id: 'inv-1',
          dueDate: new Date('2024-06-01T00:00:00Z'),
          value: { toString: () => '299.90' },
          status: 'PAID',
          invoiceUrl: 'https://asaas.com/invoice/1',
          bankSlipUrl: null,
          pixCopiaECola: null,
          paidAt: new Date('2024-06-01T10:00:00Z'),
        }],
      }],
    });

    const res = await GET(makeReq());
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.billingState.status).toBe('ACTIVE');
    expect(body.subscription.planTier).toBe('CT_PERFORMANCE');
    expect(body.subscription.cycle).toBe('MONTHLY');
    expect(body.invoices).toHaveLength(1);
    expect(body.invoices[0].value).toBe('299.90');
    expect(body.invoices[0].status).toBe('PAID');
  });

  it('retorna subscription null e invoices vazios para CT sem assinatura', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({
      createdAt: new Date('2024-06-05T00:00:00Z'),
      billingExempt: false,
      subscriptions: [],
    });

    const res = await GET(makeReq());
    const body = await res.json();

    expect(body.subscription).toBeNull();
    expect(body.invoices).toHaveLength(0);
    expect(body.billingState.status).toBe('FREE_TRIAL');
  });

  it('retorna status PAST_DUE quando assinatura está inadimplente', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({
      createdAt: new Date('2024-01-01T00:00:00Z'),
      billingExempt: false,
      subscriptions: [{
        planTier: 'CT_FULL',
        cycle: 'MONTHLY',
        status: 'PAST_DUE',
        pastDueSince: new Date('2024-06-08T00:00:00Z'),
        currentPeriodEnd: new Date('2024-06-01T00:00:00Z'),
        invoices: [],
      }],
    });

    const res = await GET(makeReq());
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.billingState.status).toBe('PAST_DUE');
    expect(body.subscription.pastDueSince).toBeTruthy();
  });
});
