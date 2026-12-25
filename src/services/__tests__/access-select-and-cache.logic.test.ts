jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { buildActorUserSelect } from '../access-select.logic';
import { clearActorCache, getCachedActor } from '../access-actor-cache.logic';

const mockFindUnique = prisma.user.findUnique as jest.Mock;

const baseDbRow = {
  id: 'u1',
  role: 'ATHLETE',
  isActive: true,
  canOperate: false,
  memberships: [],
  athleteProfile: { id: 'p1', playerCts: [] },
  guardianLinks: [],
  coachAthleteLinks: [],
  createdPlayers: [],
};

describe('buildActorUserSelect', () => {
  it.each(['ATLETA', 'RESPONSAVEL'])('omite links de treinador para área %s', (area) => {
    const select = buildActorUserSelect(area);

    expect('coachAthleteLinks' in select).toBe(false);
    expect('createdPlayers' in select).toBe(false);
    expect(select.memberships).toBeDefined();
    expect(select.guardianLinks).toBeDefined();
  });

  it.each(['TREINADOR_CLUBE', 'GESTOR', null])('inclui links de treinador para área %s', (area) => {
    const select = buildActorUserSelect(area);

    expect('coachAthleteLinks' in select).toBe(true);
    expect('createdPlayers' in select).toBe(true);
  });
});

describe('getCachedActor / clearActorCache', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearActorCache();
  });

  it('reutiliza entrada em cache no TTL e invalida por userId', async () => {
    mockFindUnique.mockResolvedValue(baseDbRow);
    const now = new Date('2026-06-15T12:00:00Z');

    await getCachedActor('u1', 'ct-1', now, 'ATLETA');
    await getCachedActor('u1', 'ct-1', now, 'ATLETA');
    expect(mockFindUnique).toHaveBeenCalledTimes(1);

    clearActorCache('u1');
    await getCachedActor('u1', 'ct-1', now, 'ATLETA');
    expect(mockFindUnique).toHaveBeenCalledTimes(2);
  });
});
