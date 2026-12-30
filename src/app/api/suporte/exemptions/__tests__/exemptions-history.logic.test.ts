import { listExemptionsHistory } from '../history/exemptions-history-query.logic';
import { SUPERSEDED_REVOKE_REASON } from '@/core/billing/exemption-history.logic';

const mockFindMany = jest.fn();
const mockCount = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    billingExemption: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      count: (...args: unknown[]) => mockCount(...args),
    },
  },
}));

const BASE_ROW = {
  id: 'ex-1',
  targetType: 'USER',
  ctId: null,
  userId: 'u-1',
  layer: 'ACCESS_GRANT',
  status: 'ACTIVE',
  timeEnabled: true,
  cycleDays: 30,
  autoRenew: false,
  maxCycles: 1,
  matchesEnabled: true,
  matchLimit: 30,
  combineMode: 'OR',
  expiresAt: null,
  grantedPlanTier: 'FAMILY',
  matchesUsedAtClose: 18,
  discountPercent: null,
  discountFixedCents: null,
  durationCycles: null,
  reasonCode: 'COURTESY',
  notes: 'Parceria local',
  grantedAt: new Date('2026-12-10T12:00:00.000Z'),
  revokedAt: null,
  revokeMode: null,
  revokeReason: null,
  ct: null,
  user: { id: 'u-1', name: 'Jordan Air', email: 'jordan@mkt.com' },
  grantedBy: { name: 'Suporte Ana' },
  revokedBy: null,
};

describe('listExemptionsHistory', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('pagina direto no Prisma quando status é ALL e preserva matchesUsedAtClose', async () => {
    mockCount.mockResolvedValue(1);
    mockFindMany.mockResolvedValue([BASE_ROW]);

    const res = await listExemptionsHistory({
      status: 'ALL', layer: 'ALL', page: 1, pageSize: 25,
    }, new Date('2026-12-20T12:00:00.000Z'));

    expect(mockCount).toHaveBeenCalledTimes(1);
    expect(res.total).toBe(1);
    expect(res.items[0].targetName).toBe('Jordan Air');
    expect(res.items[0].grantedPlanTier).toBe('FAMILY');
    expect(res.items[0].matchesUsedAtClose).toBe(18);
    expect(res.items[0].effectiveStatus).toBe('ACTIVE');
  });

  it('filtra EXPIRED_OR_EXHAUSTED detectando isenção vencida por prazo sem cron', async () => {
    const expiredRow = { ...BASE_ROW, id: 'ex-exp', grantedAt: new Date('2026-10-01T12:00:00.000Z') };
    const activeRow = { ...BASE_ROW, id: 'ex-ok', grantedAt: new Date('2026-12-25T12:00:00.000Z') };
    mockFindMany.mockResolvedValue([expiredRow, activeRow]);

    const res = await listExemptionsHistory({
      status: 'EXPIRED_OR_EXHAUSTED', layer: 'ALL', page: 1, pageSize: 25,
    }, new Date('2026-12-30T12:00:00.000Z'));

    expect(res.total).toBe(1);
    expect(res.items[0].id).toBe('ex-exp');
    expect(res.items[0].effectiveStatus).toBe('EXPIRED_PENDING');
  });

  it('aplica filtro SQL dedicado para SUPERSEDED', async () => {
    mockCount.mockResolvedValue(1);
    mockFindMany.mockResolvedValue([{ ...BASE_ROW, status: 'REVOKED', revokeReason: SUPERSEDED_REVOKE_REASON }]);

    const res = await listExemptionsHistory({
      status: 'SUPERSEDED', layer: 'ALL', page: 1, pageSize: 25,
    }, new Date('2026-12-30T12:00:00.000Z'));

    expect(mockCount).toHaveBeenCalledWith(expect.objectContaining({
      where: { AND: [{ status: 'REVOKED', revokeReason: SUPERSEDED_REVOKE_REASON }] },
    }));
    expect(res.items[0].effectiveStatus).toBe('SUPERSEDED');
  });
});
