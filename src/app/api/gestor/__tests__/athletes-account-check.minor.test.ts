const mockUserFindUnique = jest.fn();
const mockPlayerFindFirst = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: (...args: unknown[]) => mockUserFindUnique(...args) },
    player: { findFirst: (...args: unknown[]) => mockPlayerFindFirst(...args) },
  },
}));

import { checkAthleteExistingAccount } from '../athletes-account-check.logic';

describe('checkAthleteExistingAccount — fail-safe isMinor', () => {
  beforeEach(() => jest.clearAllMocks());

  it('trata player com birthDate=null como menor (MINOR_WITH_GUARDIAN, PENDING)', async () => {
    mockUserFindUnique.mockResolvedValueOnce({
      id: 'u-1',
      name: 'Atleta Sem Data',
      guardianLinks: [],
    });
    mockPlayerFindFirst.mockResolvedValueOnce({
      id: 'p-1',
      birthDate: null,
      guardianLinks: [],
    });

    const result = await checkAthleteExistingAccount('52998224725');

    expect(result.kind).toBe('MINOR_WITH_GUARDIAN');
    expect(result.statusToApply).toBe('PENDING');
  });
});
