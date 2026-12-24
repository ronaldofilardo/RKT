const mockTransaction = jest.fn();
const mockCascade = jest.fn();
const mockGetTermsSpec = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: { $transaction: (...args: unknown[]) => mockTransaction(...args) },
}));
jest.mock('../consent-broadcast-revoke.logic', () => ({
  cascadeRevokeBroadcastForMinor: (...args: unknown[]) => mockCascade(...args),
}));
jest.mock('@/core/legal/terms-catalog', () => ({
  getTermsVersionSpec: (...args: unknown[]) => mockGetTermsSpec(...args),
}));

import { persistGuardianConsent } from '../consent-post.logic';

function makeTx() {
  return {
    consentRecord: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
    consentEvent: { create: jest.fn() },
    auditLog: { create: jest.fn() },
  };
}

const BASE = {
  guardianUserId: 'g-1',
  playerId: 'p-1',
  termsVersion: '2.0',
  ipHash: 'hash-ip',
  userAgent: 'jest-ua',
};

describe('persistGuardianConsent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTermsSpec.mockReturnValue({ contentHash: 'sha256-abc' });
  });

  it('grant novo cria ConsentRecord, ConsentEvent GRANT e AuditLog CONSENT_GRANTED', async () => {
    const tx = makeTx();
    tx.consentRecord.findFirst.mockResolvedValueOnce(null);
    mockTransaction.mockImplementationOnce((fn) => fn(tx));
    await persistGuardianConsent({ ...BASE, purpose: 'STATS', action: 'grant' });
    expect(tx.consentRecord.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ guardianUserId: 'g-1', playerId: 'p-1', purpose: 'STATS' }),
    }));
    expect(tx.consentEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'GRANT', contentHash: 'sha256-abc' }),
    }));
    expect(tx.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'CONSENT_GRANTED', resourceId: 'p-1' }),
    }));
  });

  it('grant existente reativa ConsentRecord limpando revokedAt', async () => {
    const tx = makeTx();
    tx.consentRecord.findFirst.mockResolvedValueOnce({ id: 'c-9' });
    mockTransaction.mockImplementationOnce((fn) => fn(tx));
    await persistGuardianConsent({ ...BASE, purpose: 'BROADCAST', action: 'grant' });
    expect(tx.consentRecord.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'c-9' },
      data: expect.objectContaining({ revokedAt: null, termsVersion: '2.0' }),
    }));
    expect(tx.consentRecord.create).not.toHaveBeenCalled();
  });

  it('revoke STATS revoga registro e registra AuditLog sem cascata broadcast', async () => {
    const tx = makeTx();
    mockTransaction.mockImplementationOnce((fn) => fn(tx));
    await persistGuardianConsent({ ...BASE, purpose: 'STATS', action: 'revoke' });
    expect(tx.consentRecord.updateMany).toHaveBeenCalled();
    expect(mockCascade).not.toHaveBeenCalled();
    expect(tx.consentEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'REVOKE', contentHash: 'sha256-abc' }),
    }));
    expect(tx.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'CONSENT_REVOKED' }),
    }));
  });

  it('revoke BROADCAST aciona cascadeRevokeBroadcastForMinor', async () => {
    const tx = makeTx();
    mockTransaction.mockImplementationOnce((fn) => fn(tx));
    await persistGuardianConsent({ ...BASE, purpose: 'BROADCAST', action: 'revoke' });
    expect(mockCascade).toHaveBeenCalledWith(tx, 'p-1', expect.any(Date));
  });
});
