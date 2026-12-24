import { prisma } from '@/lib/prisma';
import { findDuplicateMatch } from '../match-duplicate.service';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: jest.fn() },
  },
}));

const mockFindFirst = prisma.match.findFirst as jest.Mock;

describe('findDuplicateMatch', () => {
  beforeEach(() => jest.clearAllMocks());

  it('detecta duplicidade mesmo sem scheduledAt usando janela createdAt do dia e estados abertos', async () => {
    mockFindFirst.mockResolvedValueOnce({ id: 'm-open' });
    const found = await findDuplicateMatch('p1', 'p2', null, 'SINGLES', undefined, undefined, undefined, 'u1');
    expect(found).toEqual({ id: 'm-open' });
    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          isTemplate: false,
          state: { in: ['SCHEDULED', 'IN_PROGRESS'] },
          createdByUserId: 'u1',
        }),
      }),
    );
  });

  it('filtra isTemplate true quando includeTemplates é habilitado', async () => {
    mockFindFirst.mockResolvedValueOnce({ id: 'tpl-1' });
    const found = await findDuplicateMatch(
      'p1', 'p2', null, 'SINGLES', undefined, undefined, undefined, 'u1', { includeTemplates: true },
    );
    expect(found).toEqual({ id: 'tpl-1' });
    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          isTemplate: true,
        }),
      }),
    );
  });

  it('mantém state not CANCELLED e deletedAt null quando scheduledAt é informado', async () => {
    mockFindFirst.mockResolvedValueOnce(null);
    const when = new Date('2026-12-24T15:00:00Z');
    await expect(findDuplicateMatch('p1', 'p2', when, 'SINGLES')).resolves.toBeNull();
    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          isTemplate: false,
          state: { not: 'CANCELLED' },
        }),
      }),
    );
  });
});
