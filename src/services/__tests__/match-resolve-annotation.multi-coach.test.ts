jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: jest.fn(), create: jest.fn() },
    playerCT: { findFirst: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));

jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

import { prisma } from '@/lib/prisma';
import { resolveOrCreateAnnotation } from '../match-resolve-annotation.logic';
import { baseTemplate, makeActor } from './matchResolveAnnotationTestKit';

const mockFindFirst = prisma.match.findFirst as jest.MockedFunction<any>;
const mockCreate = prisma.match.create as jest.MockedFunction<any>;

describe('resolveOrCreateAnnotation — múltiplos treinadores', () => {
  beforeEach(() => jest.clearAllMocks());

  it('dois treinadores designados para o mesmo template criam anotações oficiais distintas e soberanas (timelines isoladas)', async () => {
    const multiCoachTemplate = {
      ...baseTemplate,
      id: 'template-multi-coach',
      assignedCoachId: 'coach-1',
      assignedCoaches: [
        { coachId: 'coach-1', coach: { id: 'coach-1', name: 'Treinador Um', email: 'c1@x.com' } },
        { coachId: 'coach-2', coach: { id: 'coach-2', name: 'Treinador Dois', email: 'c2@x.com' } },
      ],
    };

    mockFindFirst
      .mockResolvedValueOnce(multiCoachTemplate)
      .mockResolvedValueOnce(null);
    mockCreate.mockResolvedValueOnce({ id: 'ann-coach-1', state: 'IN_PROGRESS' });
    const coach1 = makeActor({
      userId: 'coach-1',
      memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }],
    });
    const res1 = await resolveOrCreateAnnotation('template-multi-coach', coach1, 'resolve', 'ct-1');
    expect(res1).toMatchObject({ matchId: 'ann-coach-1', created: true });
    expect(mockCreate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceMatchId: 'template-multi-coach',
          createdByUserId: 'coach-1',
          isOfficialClubAnnotation: true,
        }),
      }),
    );

    mockFindFirst
      .mockResolvedValueOnce(multiCoachTemplate)
      .mockResolvedValueOnce(null);
    mockCreate.mockResolvedValueOnce({ id: 'ann-coach-2', state: 'SCHEDULED' });
    const coach2 = makeActor({
      userId: 'coach-2',
      memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }],
    });
    const res2 = await resolveOrCreateAnnotation('template-multi-coach', coach2, 'resolve', 'ct-1');
    expect(res2).toMatchObject({ matchId: 'ann-coach-2', created: true });
    expect(mockCreate).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceMatchId: 'template-multi-coach',
          createdByUserId: 'coach-2',
          isOfficialClubAnnotation: true,
        }),
      }),
    );

    expect(res1.matchId).not.toBe(res2.matchId);
  });
});
