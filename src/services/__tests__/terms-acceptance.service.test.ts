const mockTx = {
  termsVersion: { upsert: jest.fn() },
  termsAcceptance: { create: jest.fn() },
};

jest.mock('@/lib/prisma', () => ({
  prisma: { $transaction: jest.fn((fn: (tx: typeof mockTx) => unknown) => fn(mockTx)) },
}));
jest.mock('../audit-log.service', () => ({ writeAuditLog: jest.fn() }));

import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getTermsVersionSpec } from '@/core/legal/terms-catalog';
import { writeAuditLog } from '../audit-log.service';
import { recordTermsAcceptance } from '../terms-acceptance.service';

describe('terms-acceptance.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTx.termsVersion.upsert.mockResolvedValue({ id: 'tv-1' });
    mockTx.termsAcceptance.create.mockResolvedValue({ id: 'ta-1' });
  });

  it('cria/reaproveita TermsVersion, registra TermsAcceptance e grava AuditLog', async () => {
    const expectedSpec = getTermsVersionSpec('TERMOS');
    await recordTermsAcceptance({
      userId: 'u-1',
      kind: 'TERMOS',
      origin: 'SIGNUP_GESTOR',
      ipHash: 'v2:ip',
      userAgent: 'Chrome',
      ctId: 'ct-1',
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockTx.termsVersion.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { kind_version: { kind: 'TERMOS', version: '2.0' } },
        create: expect.objectContaining({ contentHash: expectedSpec.contentHash, archivedUrl: '/termos' }),
      }),
    );
    expect(mockTx.termsAcceptance.create).toHaveBeenCalledWith({
      data: {
        userId: 'u-1',
        termsVersionId: 'tv-1',
        contentHash: expectedSpec.contentHash,
        origin: 'SIGNUP_GESTOR',
        ipHash: 'v2:ip',
        userAgent: 'Chrome',
      },
    });
    expect(writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'TERMS_ACCEPTED', actorUserId: 'u-1', ctId: 'ct-1' }),
      mockTx,
    );
  });

  it('reutiliza transação externa e aceita auditAction customizada', async () => {
    await recordTermsAcceptance(
      { userId: 'u-2', kind: 'TREINADOR_ECA', origin: 'COACH_ECA', auditAction: 'COACH_ECA_TERMS_ACCEPTED' },
      mockTx as unknown as Prisma.TransactionClient,
    );

    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'COACH_ECA_TERMS_ACCEPTED' }),
      mockTx,
    );
  });
});
