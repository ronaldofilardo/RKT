jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: {
      findMany: jest.fn(),
    },
  },
}));

import { prisma } from '@/lib/prisma';
import { getTournamentSuggestions } from '../matchSuggestionService';

const mockFindMany = prisma.match.findMany as jest.Mock;

describe('getTournamentSuggestions multi-tenant scope', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindMany.mockResolvedValue([]);
  });

  it('filtra deletedAt: null e restringe ao CT, templates públicos e próprias para usuário de CT', async () => {
    await getTournamentSuggestions('Open', { userId: 'u-1', activeCtId: 'ct-1', isPlatform: false });

    const expectedWhere = {
      deletedAt: null,
      OR: [{ ctId: 'ct-1' }, { isPublicTemplate: true }, { createdByUserId: 'u-1' }],
      tournamentName: { contains: 'Open', mode: 'insensitive' },
    };
    expect(mockFindMany).toHaveBeenNthCalledWith(1, expect.objectContaining({ where: expectedWhere }));
    expect(mockFindMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { ...expectedWhere, round: { not: null } } }),
    );
  });

  it('omite ctId quando usuário não possui CT ativo', async () => {
    await getTournamentSuggestions('Copa', { userId: 'u-2', activeCtId: null, isPlatform: false });

    const expectedWhere = {
      deletedAt: null,
      OR: [{ isPublicTemplate: true }, { createdByUserId: 'u-2' }],
      tournamentName: { contains: 'Copa', mode: 'insensitive' },
    };
    expect(mockFindMany).toHaveBeenNthCalledWith(1, expect.objectContaining({ where: expectedWhere }));
  });

  it('mantém deletedAt: null sem restrição de tenant para plataforma', async () => {
    await getTournamentSuggestions('Master', { userId: 'adm-1', activeCtId: null, isPlatform: true });

    const expectedWhere = {
      deletedAt: null,
      tournamentName: { contains: 'Master', mode: 'insensitive' },
    };
    expect(mockFindMany).toHaveBeenNthCalledWith(1, expect.objectContaining({ where: expectedWhere }));
  });
});
