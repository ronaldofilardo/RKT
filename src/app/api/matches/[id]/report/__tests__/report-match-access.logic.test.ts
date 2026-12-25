jest.mock('@/services/match-access-service', () => ({
  getMatchAccess: jest.fn(),
}));

import { getMatchAccess } from '@/services/match-access-service';
import { resolveReportMatchAccess } from '../report-match-access.logic';

const mockGetMatchAccess = getMatchAccess as jest.MockedFunction<typeof getMatchAccess>;

function buildMatchRow(overrides: Record<string, unknown> = {}) {
  return {
    createdAt: new Date('2026-06-15T12:00:00Z'),
    createdByUserId: 'creator-1',
    ctId: 'ct-1',
    isTemplate: false,
    isOfficialClubAnnotation: true,
    player1Id: 'p1',
    player2Id: 'p2',
    player1PartnerId: null,
    player2PartnerId: null,
    player1: {
      id: 'p1',
      playerCts: [
        { ctId: 'ct-active', status: 'ACTIVE', since: null, endedAt: null },
        { ctId: 'ct-expired', status: 'ENDED', since: new Date('2025-01-01'), endedAt: new Date('2025-12-31') },
      ],
    },
    player2: {
      id: 'p2',
      playerCts: [
        { ctId: 'ct-historical', status: 'INACTIVE', since: new Date('2026-01-01'), endedAt: new Date('2026-12-31') },
      ],
    },
    annotationSessions: [{ annotatorUserId: 'ann-1' }],
    ...overrides,
  };
}

describe('resolveReportMatchAccess', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deriva MatchAccess em memória sem chamar getMatchAccess quando annotationSessions está presente', async () => {
    const result = await resolveReportMatchAccess('m1', buildMatchRow());

    expect(mockGetMatchAccess).not.toHaveBeenCalled();
    expect(result).toEqual({
      createdByUserId: 'creator-1',
      ctId: 'ct-1',
      isTemplate: false,
      isOfficialClubAnnotation: true,
      annotatorUserIds: ['ann-1'],
      participantPlayerIds: ['p1', 'p2'],
      participantCtIds: ['ct-active', 'ct-historical'],
    });
  });

  it('delega para getMatchAccess quando annotationSessions não foi carregado', async () => {
    const fallback = { createdByUserId: 'creator-1' } as never;
    mockGetMatchAccess.mockResolvedValue(fallback);

    const row = buildMatchRow({ annotationSessions: undefined });
    const result = await resolveReportMatchAccess('m1', row);

    expect(mockGetMatchAccess).toHaveBeenCalledWith('m1', row);
    expect(result).toBe(fallback);
  });
});
