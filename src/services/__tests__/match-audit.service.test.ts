const mockWriteAuditLog = jest.fn();

jest.mock('../audit-log.service', () => ({
  writeAuditLog: (...args: unknown[]) => mockWriteAuditLog(...args),
}));
jest.mock('@/lib/logger', () => ({ logger: { warn: jest.fn() } }));

import type { Prisma } from '@prisma/client';
import { logger } from '@/lib/logger';
import { recordMatchAudit } from '../match-audit.service';

describe('match-audit.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWriteAuditLog.mockResolvedValue({ id: 'al-1' });
  });

  it('delega para writeAuditLog com resourceType Match e repassa tx opcional', async () => {
    const fakeTx = {} as Prisma.TransactionClient;
    await recordMatchAudit(
      {
        action: 'MATCH_FINISHED',
        matchId: 'm-1',
        actorUserId: 'u-1',
        ctId: 'ct-1',
        meta: { finishReason: 'NORMAL' },
      },
      fakeTx,
    );

    expect(mockWriteAuditLog).toHaveBeenCalledWith(
      {
        actorUserId: 'u-1',
        action: 'MATCH_FINISHED',
        resourceType: 'Match',
        resourceId: 'm-1',
        ctId: 'ct-1',
        ipHash: null,
        userAgent: null,
        meta: { finishReason: 'NORMAL' },
      },
      fakeTx,
    );
  });

  it('captura falha de persistência com logger.warn sem propagar erro', async () => {
    mockWriteAuditLog.mockRejectedValue(new Error('db offline'));
    await expect(
      recordMatchAudit({ action: 'POINT_VOIDED', matchId: 'm-2' }),
    ).resolves.toBeUndefined();
    expect(logger.warn).toHaveBeenCalledTimes(1);
  });
});
