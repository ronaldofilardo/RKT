const mockFindFirst = jest.fn();
const mockCreate = jest.fn();
const mockWriteAudit = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: {
      findFirst: (...args: unknown[]) => mockFindFirst(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: (...args: unknown[]) => mockWriteAudit(...args),
}));

import { resolveOrCreateAnnotation } from '../match-resolve-annotation.logic';
import type { Actor } from '@/core/access/types';

const actor: Actor = {
  userId: 'u-resp', isActive: true, canOperate: true, memberships: [],
  athleteCtIds: [], guardianOfPlayerIds: [], familyAdultPlayerIds: ['p-adult'],
  followedPlayerIds: [], activeContextId: 'RESPONSAVEL', activeArea: 'RESPONSAVEL',
};

describe('resolveOrCreateAnnotation (normalização raiz + FAMILY_ADULT)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('normaliza derivada de terceiro para o cartaz raiz e autoriza FAMILY_ADULT', async () => {
    const derivedThird = {
      id: 'd-coach', state: 'FINISHED', sourceMatchId: 'tpl-root', isTemplate: false, isPublicTemplate: false,
      eventScope: 'PRIVATE_CLUB', createdByUserId: 'u-coach', assignedCoachId: null, assignedCoaches: [],
      ctId: 'ct-1', player1Id: 'p-adult', player2Id: 'p-opp', player1PartnerId: null, player2PartnerId: null,
      format: 'BEST_OF_3', matchType: 'SINGLES', sportType: 'TENNIS',
    };
    const rootTemplate = {
      ...derivedThird, id: 'tpl-root', state: 'SCHEDULED', sourceMatchId: null, isTemplate: true,
    };
    mockFindFirst
      .mockResolvedValueOnce(derivedThird)
      .mockResolvedValueOnce(rootTemplate)
      .mockResolvedValueOnce(null);
    mockCreate.mockResolvedValue({ id: 'd-resp', state: 'SCHEDULED' });

    const res = await resolveOrCreateAnnotation('d-coach', actor, 'resolve', null);

    expect(res).toMatchObject({ matchId: 'd-resp', created: true });
    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ sourceMatchId: 'tpl-root', ctId: null, createdByUserId: 'u-resp' }),
    }));
  });
});
