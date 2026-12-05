import { describe, it, expect, beforeEach, jest } from '@jest/globals';

const mockPrisma: { $queryRaw?: jest.Mock } = {
  $queryRaw: jest.fn(),
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));

describe('findClubMatchIdsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.$queryRaw = jest.fn();
  });

  it('retorna os IDs ordenados vindos de $queryRaw', async () => {
    mockPrisma.$queryRaw!.mockResolvedValue([{ id: 'm-2' }, { id: 'm-1' }]);
    const { findClubMatchIdsPage } = await import('../gestor-matches-ids.logic');

    const ids = await findClubMatchIdsPage('ct-1', ['u-1'], 31, 0);

    expect(ids).toEqual(['m-2', 'm-1']);
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('retorna null quando $queryRaw não está disponível no mock', async () => {
    delete mockPrisma.$queryRaw;
    const { findClubMatchIdsPage } = await import('../gestor-matches-ids.logic');

    const ids = await findClubMatchIdsPage('ct-1', [], 31, 0);

    expect(ids).toBeNull();
  });
});
