const mockFindUnique = jest.fn();
const mockCreate = jest.fn();
const mockUpdateMany = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    asaasWebhookEvent: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      create: (...args: unknown[]) => mockCreate(...args),
      updateMany: (...args: unknown[]) => mockUpdateMany(...args),
      update: jest.fn(),
    },
  },
}));

import { acquireWebhookEvent } from '../webhook-dedup.logic';

describe('acquireWebhookEvent — atomicidade e determinismo', () => {
  beforeEach(() => jest.clearAllMocks());

  it('usa hash determinístico quando id/payment/subscription estão ausentes', async () => {
    mockFindUnique.mockResolvedValue(null);
    mockCreate.mockResolvedValue({ id: 'evt-hash-1' });

    await acquireWebhookEvent({ event: 'CUSTOM_EVENT' });
    await acquireWebhookEvent({ event: 'CUSTOM_EVENT' });

    const firstKey = mockCreate.mock.calls[0][0].data.asaasEventId;
    const secondKey = mockCreate.mock.calls[1][0].data.asaasEventId;
    expect(firstKey).toBe(secondKey);
    expect(firstKey).toContain(':hash:');
  });

  it('bloqueia retry concorrente quando updateMany retorna count=0', async () => {
    mockFindUnique.mockResolvedValueOnce({
      id: 'evt-retry-1',
      processedAt: null,
      error: 'previous failure',
      createdAt: new Date(Date.now() - 200_000),
    });
    mockUpdateMany.mockResolvedValueOnce({ count: 0 });

    const result = await acquireWebhookEvent({ id: 'evt-retry-1', event: 'PAYMENT_RECEIVED' });

    expect(result).toEqual({ alreadyProcessed: true, eventId: 'evt-retry-1' });
  });
});
