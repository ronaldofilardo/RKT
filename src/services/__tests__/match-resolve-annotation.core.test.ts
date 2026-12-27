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
import { writeAuditLog } from '@/services/audit-log.service';
import { resolveOrCreateAnnotation } from '../match-resolve-annotation.logic';
import { baseTemplate, makeActor } from './matchResolveAnnotationTestKit';

const mockFindFirst = prisma.match.findFirst as jest.MockedFunction<any>;
const mockCreate = prisma.match.create as jest.MockedFunction<any>;
const mockAudit = writeAuditLog as jest.MockedFunction<any>;

describe('resolveOrCreateAnnotation — core (isolamento por anotador)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('Treinador A designado cria anotação marcada como isOfficialClubAnnotation=true', async () => {
    mockFindFirst.mockResolvedValueOnce(baseTemplate).mockResolvedValueOnce(null);
    mockCreate.mockResolvedValue({ id: 'ann-A', state: 'SCHEDULED' });
    const coachA = makeActor({
      userId: 'coach-A',
      memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }],
    });

    const res = await resolveOrCreateAnnotation('match-12421', coachA, 'resolve', 'ct-1');

    expect(res).toMatchObject({ matchId: 'ann-A', created: true });
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceMatchId: 'match-12421',
          createdByUserId: 'coach-A',
          isOfficialClubAnnotation: true,
          isTemplate: false,
        }),
      }),
    );
    expect(mockAudit).toHaveBeenCalled();
  });

  it('Pai B (responsável por jogador 2 menor) cria sua própria anotação isolada com isOfficialClubAnnotation=false', async () => {
    mockFindFirst.mockResolvedValueOnce(baseTemplate).mockResolvedValueOnce(null);
    mockCreate.mockResolvedValue({ id: 'ann-B', state: 'SCHEDULED' });
    const fatherB = makeActor({ userId: 'father-B', guardianOfPlayerIds: ['p2'] });

    const res = await resolveOrCreateAnnotation('match-12421', fatherB, 'resolve', null);

    expect(res).toMatchObject({ matchId: 'ann-B', created: true });
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceMatchId: 'match-12421',
          createdByUserId: 'father-B',
          isOfficialClubAnnotation: false,
        }),
      }),
    );
  });

  it('mode=resolve retorna anotação existente de forma idempotente', async () => {
    mockFindFirst
      .mockResolvedValueOnce(baseTemplate)
      .mockResolvedValueOnce({ id: 'ann-B', state: 'IN_PROGRESS' });
    const fatherB = makeActor({ userId: 'father-B', guardianOfPlayerIds: ['p2'] });

    const res = await resolveOrCreateAnnotation('match-12421', fatherB, 'resolve');

    expect(res).toEqual({ matchId: 'ann-B', created: false, state: 'IN_PROGRESS' });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('bloqueia (403) terceiro sem vínculo com o cartaz privado', async () => {
    mockFindFirst.mockResolvedValueOnce(baseTemplate);
    const outsider = makeActor({ userId: 'outsider' });

    await expect(resolveOrCreateAnnotation('match-12421', outsider, 'resolve')).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('trata corrida P2002 no banco retornando a anotação já criada em mode=resolve', async () => {
    const { Prisma } = await import('@prisma/client');
    mockFindFirst
      .mockResolvedValueOnce(baseTemplate)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'ann-raced', state: 'SCHEDULED' });
    mockCreate.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '5.17.0',
      }),
    );
    const fatherB = makeActor({ userId: 'father-B', guardianOfPlayerIds: ['p2'] });

    const res = await resolveOrCreateAnnotation('match-12421', fatherB, 'resolve');

    expect(res).toEqual({ matchId: 'ann-raced', created: false, state: 'SCHEDULED' });
  });
});
