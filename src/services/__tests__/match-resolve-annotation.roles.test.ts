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

describe('resolveOrCreateAnnotation — papéis e partidas legadas', () => {
  beforeEach(() => jest.clearAllMocks());

  it('permite treinador designado iniciar anotação isolada em partida raiz legada (isTemplate=false)', async () => {
    const legacyAssigned = {
      ...baseTemplate,
      id: 'cmvzyocw70004pdwad5kkrj60',
      state: 'IN_PROGRESS',
      sourceMatchId: null,
      isTemplate: false,
      isPublicTemplate: false,
      eventScope: 'PRIVATE_PERSONAL' as const,
      ctId: null,
      assignedCoachId: 'coach-A',
    };
    mockFindFirst.mockResolvedValueOnce(legacyAssigned).mockResolvedValueOnce(null);
    mockCreate.mockResolvedValue({ id: 'ann-coach-legacy', state: 'SCHEDULED' });
    const coachA = makeActor({ userId: 'coach-A' });

    const res = await resolveOrCreateAnnotation('cmvzyocw70004pdwad5kkrj60', coachA, 'create', 'ct-1');

    expect(res).toMatchObject({ matchId: 'ann-coach-legacy', created: true });
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceMatchId: 'cmvzyocw70004pdwad5kkrj60',
          createdByUserId: 'coach-A',
          isOfficialClubAnnotation: true,
        }),
      }),
    );
  });

  it('bloqueia (403) terceiro não designado ao tentar resolver partida não-template privada', async () => {
    mockFindFirst.mockResolvedValueOnce({
      ...baseTemplate,
      id: 'legacy-private',
      state: 'IN_PROGRESS',
      sourceMatchId: null,
      isTemplate: false,
      isPublicTemplate: false,
      eventScope: 'PRIVATE_PERSONAL' as const,
      assignedCoachId: 'coach-A',
    });
    const outsider = makeActor({ userId: 'outsider' });

    await expect(resolveOrCreateAnnotation('legacy-private', outsider, 'resolve')).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });

  it('permite Gestor do clube de atleta participante criar/resolver anotação em partida externa agendada', async () => {
    const mockPlayerCTFindFirst = prisma.playerCT.findFirst as jest.MockedFunction<any>;
    mockFindFirst
      .mockResolvedValueOnce({
        ...baseTemplate,
        id: 'external-match-1',
        state: 'SCHEDULED',
        sourceMatchId: null,
        isTemplate: false,
        isPublicTemplate: false,
        eventScope: 'PRIVATE_PLAYERS' as const,
        ctId: 'other-ct',
        player1Id: 'p1',
        player2Id: 'p2',
        assignedCoachId: null,
      })
      .mockResolvedValueOnce(null);
    mockPlayerCTFindFirst.mockResolvedValueOnce({ id: 'pct-1' });
    mockCreate.mockResolvedValueOnce({ id: 'ann-gestor-1', state: 'SCHEDULED' });
    const gestorClub = makeActor({
      userId: 'gestor-club-1',
      memberships: [{ kind: 'GESTOR', ctId: 'my-ct', status: 'ACTIVE' }],
    });

    const res = await resolveOrCreateAnnotation('external-match-1', gestorClub, 'resolve', 'my-ct');

    expect(res).toMatchObject({ matchId: 'ann-gestor-1', created: true });
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceMatchId: 'external-match-1',
          createdByUserId: 'gestor-club-1',
          ctId: 'my-ct',
        }),
      }),
    );
  });

  it('permite Admin da plataforma anotar qualquer partida', async () => {
    mockFindFirst
      .mockResolvedValueOnce({
        ...baseTemplate,
        id: 'any-match',
        state: 'SCHEDULED',
        sourceMatchId: null,
        isTemplate: false,
        isPublicTemplate: false,
        eventScope: 'PRIVATE_PERSONAL' as const,
        ctId: null,
        assignedCoachId: null,
      })
      .mockResolvedValueOnce(null);
    mockCreate.mockResolvedValueOnce({ id: 'ann-admin', state: 'SCHEDULED' });
    const admin = makeActor({
      userId: 'admin-user',
      memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' }],
    });

    const res = await resolveOrCreateAnnotation('any-match', admin, 'resolve');

    expect(res).toMatchObject({ matchId: 'ann-admin', created: true });
  });
});
