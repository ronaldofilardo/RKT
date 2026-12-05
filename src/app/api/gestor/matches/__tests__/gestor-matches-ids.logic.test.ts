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
    mockPrisma.$queryRaw!.mockResolvedValue([
      { id: 'm-2', total: 3 },
      { id: 'm-1', total: 3 },
    ]);
    const { findClubMatchIdsPage } = await import('../gestor-matches-ids.logic');

    const page = await findClubMatchIdsPage('ct-1', ['u-1'], 31, 0);

    expect(page).toEqual({ ids: ['m-2', 'm-1'], total: 3 });
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('preserva o total quando o offset não tem itens', async () => {
    mockPrisma.$queryRaw!.mockResolvedValue([{ id: null, total: 3 }]);
    const { findClubMatchIdsPage } = await import('../gestor-matches-ids.logic');

    await expect(findClubMatchIdsPage('ct-1', [], 31, 30)).resolves.toEqual({
      ids: [],
      total: 3,
    });
  });

  it('retorna null quando $queryRaw não está disponível no mock', async () => {
    delete mockPrisma.$queryRaw;
    const { findClubMatchIdsPage } = await import('../gestor-matches-ids.logic');

    const ids = await findClubMatchIdsPage('ct-1', [], 31, 0);

    expect(ids).toBeNull();
  });
});
