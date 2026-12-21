import { reconcileAthleteEmancipationOnAccess } from '../athlete-emancipation.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => {
  const mock = {
    guardianLink: { findMany: jest.fn(), updateMany: jest.fn() },
    player: { update: jest.fn() },
  };
  return {
    prisma: {
      ...mock,
      $transaction: jest.fn(async (cb: (tx: typeof mock) => unknown) => cb(mock)),
    },
  };
});
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('reconcileAthleteEmancipationOnAccess', () => {
  beforeEach(() => jest.clearAllMocks());
  const now = new Date('2026-12-03T12:00:00.000Z');

  it('retorna justEmancipated=false quando atleta ainda é menor', async () => {
    const res = await reconcileAthleteEmancipationOnAccess(
      { userId: 'u-1', playerId: 'p-1', birthDate: '2010-01-01' },
      now,
    );
    expect(res.status).toBe('ACTIVE');
    expect(res.justEmancipated).toBe(false);
    expect(mockPrisma.guardianLink.findMany).not.toHaveBeenCalled();
  });

  it('emancipa vínculos ativos e grava retentionExpiresAt ao atingir 18 anos', async () => {
    (mockPrisma.guardianLink.findMany as jest.Mock).mockResolvedValueOnce([{ id: 'gl-1' }]);
    const res = await reconcileAthleteEmancipationOnAccess(
      { userId: 'u-1', playerId: 'p-1', birthDate: '2008-12-01' },
      now,
    );
    expect(res.status).toBe('EMANCIPATED');
    expect(res.justEmancipated).toBe(true);
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
  });
});
