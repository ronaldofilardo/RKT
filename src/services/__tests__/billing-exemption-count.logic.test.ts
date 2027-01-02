const mockGuardianFindMany = jest.fn();
const mockPlayerFindMany = jest.fn();
const mockCoachLinkFindMany = jest.fn();
const mockMatchCount = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianLink: { findMany: (...args: unknown[]) => mockGuardianFindMany(...args) },
    player: { findMany: (...args: unknown[]) => mockPlayerFindMany(...args) },
    coachAthleteLink: { findMany: (...args: unknown[]) => mockCoachLinkFindMany(...args) },
    match: { count: (...args: unknown[]) => mockMatchCount(...args) },
  },
}));

import { countExemptionMatchesSince } from '../billing-exemption-count.logic';

describe('countExemptionMatchesSince', () => {
  const since = new Date('2027-01-01T00:00:00Z');

  beforeEach(() => {
    jest.clearAllMocks();
    mockGuardianFindMany.mockResolvedValue([]);
    mockPlayerFindMany.mockResolvedValue([]);
    mockCoachLinkFindMany.mockResolvedValue([]);
    mockMatchCount.mockResolvedValue(4);
  });

  it('inclui FAMILY_ADULT e exclui CANCELLED na contagem de isenção FAMILY', async () => {
    mockGuardianFindMany.mockResolvedValue([
      { createdAt: new Date('2026-01-01'), player: { userId: null } },
      { createdAt: new Date('2026-02-01'), player: { userId: 'u-minor' } },
    ]);
    mockPlayerFindMany.mockResolvedValue([
      { userId: 'u-adult', createdAt: new Date('2026-03-01') },
    ]);

    const total = await countExemptionMatchesSince({ userId: 'u-guardian' }, since, 'FAMILY');

    expect(total).toBe(4);
    expect(mockMatchCount).toHaveBeenCalledWith({
      where: {
        createdByUserId: { in: ['u-guardian', 'u-minor', 'u-adult'] },
        ctId: null,
        isTemplate: false,
        isPublicTemplate: false,
        state: { not: 'CANCELLED' },
        createdAt: { gte: since },
      },
    });
  });

  it('inclui atletas vinculados sem CT ao contar isenção de treinador particular', async () => {
    mockCoachLinkFindMany.mockResolvedValue([{ player: { userId: 'u-ath-1' } }]);

    await countExemptionMatchesSince({ userId: 'u-coach' }, since, null);

    expect(mockMatchCount).toHaveBeenCalledWith({
      where: {
        createdByUserId: { in: ['u-coach', 'u-ath-1'] },
        ctId: null,
        isTemplate: false,
        isPublicTemplate: false,
        state: { not: 'CANCELLED' },
        createdAt: { gte: since },
      },
    });
  });

  it('exclui partidas CANCELLED na contagem de isenção de CT', async () => {
    await countExemptionMatchesSince({ ctId: 'ct-1' }, since);

    expect(mockMatchCount).toHaveBeenCalledWith({
      where: {
        ctId: 'ct-1',
        isTemplate: false,
        isPublicTemplate: false,
        state: { not: 'CANCELLED' },
        createdAt: { gte: since },
      },
    });
  });
});
