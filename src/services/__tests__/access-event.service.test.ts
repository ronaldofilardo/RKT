const mockCreate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: { accessEvent: { create: (...args: unknown[]) => mockCreate(...args) } },
}));
jest.mock('@/lib/logger', () => ({ logger: { warn: jest.fn() } }));
jest.mock('../audit-log.service', () => ({ writeAuditLog: jest.fn().mockResolvedValue({ id: 'al-1' }) }));

import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '../audit-log.service';
import { recordAccessEvent, recordTempPasswordIssued } from '../access-event.service';

describe('access-event.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreate.mockResolvedValue({ id: 'ae-1' });
  });

  it('grava evento de acesso normalizando campos opcionais para null', async () => {
    await recordAccessEvent({
      userId: 'u-1',
      profile: 'GESTOR',
      ctId: 'ct-1',
      event: 'LOGIN_OK',
      method: 'PASSWORD',
      ipHash: 'v2:abc',
      userAgent: 'Chrome',
    });

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        userId: 'u-1',
        identifierHash: null,
        profile: 'GESTOR',
        ctId: 'ct-1',
        event: 'LOGIN_OK',
        reason: null,
        method: 'PASSWORD',
        ipHash: 'v2:abc',
        userAgent: 'Chrome',
      },
    });
  });

  it('usa transação externa quando fornecida e silencia falhas de persistência', async () => {
    const txCreate = jest.fn().mockRejectedValue(new Error('db down'));
    const tx = { accessEvent: { create: txCreate } } as unknown as Prisma.TransactionClient;

    await expect(recordAccessEvent({ event: 'LOGOUT', userId: 'u-2' }, tx)).resolves.toBeUndefined();
    expect(txCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('recordTempPasswordIssued registra AccessEvent e AuditLog sem expor senha', async () => {
    await recordTempPasswordIssued({
      targetUserId: 'u-minor',
      actorUserId: 'u-guardian',
      profile: 'ATLETA',
      method: 'GUARDIAN_PROVISION',
    });

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: 'u-minor', event: 'TEMP_PASSWORD_ISSUED', method: 'GUARDIAN_PROVISION' }),
      }),
    );
    expect(writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'TEMP_PASSWORD_ISSUED', actorUserId: 'u-guardian', resourceId: 'u-minor' }),
      undefined,
    );
  });
});
