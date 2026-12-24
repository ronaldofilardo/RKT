import { NextRequest } from 'next/server';
import { POST } from '../route';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => {
  const mock: Record<string, any> = {
    asaasWebhookEvent: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
    subscription: { findUnique: jest.fn(), update: jest.fn() },
    invoice: { findUnique: jest.fn(), update: jest.fn(), create: jest.fn() },
  };
  mock.$transaction = jest.fn((cb: (tx: typeof mock) => unknown) => cb(mock));
  return { prisma: mock };
});
jest.mock('@/lib/asaas/asaas-config', () => ({ getAsaasWebhookToken: () => 'valid_token_secret' }));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;
const postWebhook = (body: Record<string, unknown>) =>
  POST(
    new NextRequest('http://localhost:3000/api/webhooks/asaas', {
      method: 'POST',
      headers: { 'asaas-access-token': 'valid_token_secret' },
      body: JSON.stringify(body),
    }),
  );

describe('Asaas Webhook Hardening (B-02 & B-07)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reprocessa evento existente se processedAt ainda for null (retry após erro)', async () => {
    (mockPrisma.asaasWebhookEvent.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'evt_db_1', processedAt: null, error: 'boom' });
    (mockPrisma.asaasWebhookEvent.updateMany as jest.Mock).mockResolvedValueOnce({ count: 1 });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'sub_1', cycle: 'MONTHLY', status: 'TRIAL' });
    (mockPrisma.invoice.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'inv_1', status: 'PENDING' });
    const res = await postWebhook({
      id: 'evt_retry',
      event: 'PAYMENT_RECEIVED',
      payment: { id: 'pay_1', subscription: 'sub_asaas', status: 'RECEIVED', value: 49.99, dueDate: '2026-12-01' },
    });
    expect(res.status).toBe(200);
    expect(mockPrisma.asaasWebhookEvent.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'evt_db_1' }, data: expect.objectContaining({ processedAt: expect.any(Date) }) }),
    );
  });

  it('cancela assinatura e atualiza fatura paga em PAYMENT_REFUNDED', async () => {
    (mockPrisma.asaasWebhookEvent.findUnique as jest.Mock).mockResolvedValueOnce(null);
    (mockPrisma.asaasWebhookEvent.create as jest.Mock).mockResolvedValueOnce({ id: 'evt_db_2' });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'sub_1', status: 'ACTIVE' });
    (mockPrisma.invoice.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'inv_1', status: 'RECEIVED' });
    const res = await postWebhook({
      id: 'evt_refund',
      event: 'PAYMENT_REFUNDED',
      payment: { id: 'pay_1', subscription: 'sub_asaas', status: 'REFUNDED', value: 49.99, dueDate: '2026-12-01' },
    });
    expect(res.status).toBe(200);
    expect(mockPrisma.subscription.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'CANCELED', rescissionReason: 'PAYMENT_REFUNDED' } }),
    );
    expect(mockPrisma.invoice.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'REFUNDED' }) }),
    );
  });

  it('marca PAST_DUE em PAYMENT_CHARGEBACK_REQUESTED e preserva PAST_DUE em SUBSCRIPTION_UPDATED', async () => {
    (mockPrisma.asaasWebhookEvent.findUnique as jest.Mock).mockResolvedValueOnce(null);
    (mockPrisma.asaasWebhookEvent.create as jest.Mock).mockResolvedValueOnce({ id: 'evt_db_3' });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'sub_1', status: 'PAST_DUE', pastDueSince: null });
    (mockPrisma.invoice.findUnique as jest.Mock).mockResolvedValueOnce(null);
    await postWebhook({
      id: 'evt_cb',
      event: 'PAYMENT_CHARGEBACK_REQUESTED',
      payment: { id: 'pay_cb', subscription: 'sub_asaas', status: 'CHARGEBACK_REQUESTED', value: 49.99, dueDate: '2026-12-01' },
    });
    expect(mockPrisma.subscription.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'PAST_DUE' }) }),
    );

    (mockPrisma.asaasWebhookEvent.findUnique as jest.Mock).mockResolvedValueOnce(null);
    (mockPrisma.asaasWebhookEvent.create as jest.Mock).mockResolvedValueOnce({ id: 'evt_db_4' });
    (mockPrisma.subscription.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'sub_1', status: 'PAST_DUE' });
    await postWebhook({ id: 'evt_sub_upd', event: 'SUBSCRIPTION_UPDATED', subscription: { id: 'sub_asaas', status: 'ACTIVE' } });
    expect(mockPrisma.subscription.update).toHaveBeenCalledTimes(1);
  });

  it('ignora duplicata concorrente in-flight (processedAt=null, error=null, recente)', async () => {
    (mockPrisma.asaasWebhookEvent.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'evt_inflight',
      processedAt: null,
      error: null,
      createdAt: new Date(),
    });
    const res = await postWebhook({
      id: 'evt_inflight',
      event: 'PAYMENT_RECEIVED',
      payment: { id: 'pay_if', subscription: 'sub_asaas', status: 'RECEIVED', value: 49.99, dueDate: '2026-12-01' },
    });
    expect(res.status).toBe(200);
    expect((await res.json()).repetido).toBe(true);
    expect(mockPrisma.invoice.create).not.toHaveBeenCalled();
  });
});
