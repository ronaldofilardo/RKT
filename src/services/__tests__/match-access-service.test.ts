const mockMatchFindFirst = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: { match: { findFirst: (...a: unknown[]) => mockMatchFindFirst(...a) } },
}));

describe('getMatchAccess — histórico de vínculo PlayerCT', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('inclui ctId de atleta INACTIVE/ENDED se a partida foi criada durante o vínculo', async () => {
    mockMatchFindFirst.mockResolvedValue({
      createdAt: new Date('2026-10-15T12:00:00Z'),
      createdByUserId: 'u-1',
      ctId: null,
      isTemplate: false,
      isOfficialClubAnnotation: false,
      player1Id: 'p-1',
      player2Id: 'p-2',
      player1PartnerId: null,
      player2PartnerId: null,
      annotationSessions: [],
      player1: {
        playerCts: [{
          ctId: 'ct-1',
          status: 'ENDED',
          since: new Date('2026-09-01T00:00:00Z'),
          endedAt: new Date('2026-11-01T00:00:00Z'),
        }],
      },
      player2: { playerCts: [] },
      player1Partner: null,
      player2Partner: null,
    });

    const { getMatchAccess } = await import('../match-access-service');
    const access = await getMatchAccess('m-1');
    expect(access?.participantCtIds).toEqual(['ct-1']);
  });

  it('bloqueia ctId de atleta INACTIVE/ENDED para partida criada após endedAt', async () => {
    mockMatchFindFirst.mockResolvedValue({
      createdAt: new Date('2026-12-01T12:00:00Z'),
      createdByUserId: 'u-1',
      ctId: null,
      isTemplate: false,
      isOfficialClubAnnotation: false,
      player1Id: 'p-1',
      player2Id: 'p-2',
      player1PartnerId: null,
      player2PartnerId: null,
      annotationSessions: [],
      player1: {
        playerCts: [{
          ctId: 'ct-1',
          status: 'INACTIVE',
          since: new Date('2026-09-01T00:00:00Z'),
          endedAt: new Date('2026-11-01T00:00:00Z'),
        }],
      },
      player2: { playerCts: [] },
      player1Partner: null,
      player2Partner: null,
    });

    const { getMatchAccess } = await import('../match-access-service');
    const access = await getMatchAccess('m-2');
    expect(access?.participantCtIds).toEqual([]);
  });
});
