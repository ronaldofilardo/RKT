const mockTx = {
  $executeRaw: jest.fn(),
  auditLog: { findFirst: jest.fn(), create: jest.fn() },
};

jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn((fn: (tx: typeof mockTx) => unknown) => fn(mockTx)),
  },
}));

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { GENESIS_HASH } from '@/core/audit/audit-hash.logic';
import { writeAuditLog } from '../audit-log.service';

describe('audit-log.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTx.$executeRaw.mockResolvedValue(1);
    mockTx.auditLog.create.mockImplementation(async ({ data }: { data: unknown }) => data);
  });

  it('inicia cadeia em chainSeq=1 e prevHash=GENESIS sob advisory lock', async () => {
    mockTx.auditLog.findFirst.mockResolvedValue(null);
    const created = await writeAuditLog({
      actorUserId: 'u-1',
      action: 'USER_LOGIN',
      resourceType: 'User',
      resourceId: 'u-1',
      meta: { userAgent: 'Chrome' },
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockTx.$executeRaw).toHaveBeenCalledTimes(1);
    expect(created).toEqual(
      expect.objectContaining({
        chainSeq: 1,
        prevHash: GENESIS_HASH,
        hash: expect.stringMatching(/^[a-f0-9]{64}$/),
      }),
    );
  });

  it('encadeia no hash anterior e reutiliza transação externa quando fornecida', async () => {
    mockTx.auditLog.findFirst.mockResolvedValue({ chainSeq: 41, hash: 'prev-abc' });
    const created = await writeAuditLog(
      { action: 'CONSENT_GRANTED', resourceType: 'ConsentRecord', resourceId: 'p-1', meta: null },
      mockTx as unknown as Prisma.TransactionClient,
    );

    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(mockTx.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          chainSeq: 42,
          prevHash: 'prev-abc',
          meta: Prisma.JsonNull,
        }),
      }),
    );
    expect((created as { hash: string }).hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
