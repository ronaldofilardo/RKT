const mockPlayerFindMany = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findMany: (...args: unknown[]) => mockPlayerFindMany(...args) },
  },
}));

import { fetchExternalPlayers } from '../externos-fetch.logic';

describe('fetchExternalPlayers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPlayerFindMany.mockResolvedValue([]);
  });

  it('exclui atletas vinculados a clube (PlayerCT ACTIVE) da consulta de externos', async () => {
    await fetchExternalPlayers();

    expect(mockPlayerFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        mergedIntoId: null,
        playerCts: { none: { status: 'ACTIVE' } },
        OR: [{ userId: null }, { userId: '' }],
      }),
    }));
  });
});
