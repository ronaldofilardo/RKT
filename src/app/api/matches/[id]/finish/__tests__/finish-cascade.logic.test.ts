import type { Actor } from '@/core/access';

const mockMatchFindMany = jest.fn();
const mockMatchUpdateMany = jest.fn();
const mockSessionUpdateMany = jest.fn();
const mockNotificationFindMany = jest.fn();
const mockNotificationUpdateMany = jest.fn();
const mockEmitMatchEvent = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: {
      findMany: (...args: unknown[]) => mockMatchFindMany(...args),
      updateMany: (...args: unknown[]) => mockMatchUpdateMany(...args),
    },
    matchAnnotationSession: {
      updateMany: (...args: unknown[]) => mockSessionUpdateMany(...args),
    },
    notification: {
      findMany: (...args: unknown[]) => mockNotificationFindMany(...args),
      updateMany: (...args: unknown[]) => mockNotificationUpdateMany(...args),
    },
  },
}));

jest.mock('@/lib/match-events', () => ({
  emitMatchEvent: (...args: unknown[]) => mockEmitMatchEvent(...args),
}));

import { cascadeFinishMatchGroup, resolveFinishAuthority, type FinishTargetMatch } from '../finish-cascade.logic';

const baseMatch: FinishTargetMatch = {
  id: 'drv-1',
  state: 'IN_PROGRESS',
  createdByUserId: 'coach-1',
  ctId: 'ct-1',
  isTemplate: false,
  isPublicTemplate: false,
  eventScope: 'CLUB',
  sourceMatchId: 'tpl-1',
  sourceMatch: { ctId: 'ct-1', createdByUserId: 'gestor-1', isPublicTemplate: false, eventScope: 'CLUB' },
};

const gestorActor = (ctId: string): Actor =>
  ({ userId: 'g-1', role: 'GESTOR', memberships: [{ kind: 'GESTOR', status: 'ACTIVE', ctId }] }) as Actor;

describe('resolveFinishAuthority', () => {
  it.each([
    ['anotador comum encerra só a própria', baseMatch, null, 'coach-1', { canFinish: true, shouldCascade: false }],
    ['criador do cartaz raiz encerra em cascata', baseMatch, null, 'gestor-1', { canFinish: true, shouldCascade: true }],
    ['gestor do mesmo CT encerra em cascata', baseMatch, gestorActor('ct-1'), 'g-1', { canFinish: true, shouldCascade: true }],
    ['gestor de outro CT é bloqueado', baseMatch, gestorActor('ct-2'), 'g-1', { canFinish: false, shouldCascade: false }],
    ['cartaz público impede cascata por gestor', { ...baseMatch, isPublicTemplate: true }, gestorActor('ct-1'), 'g-1', { canFinish: false, shouldCascade: false }],
    ['cartaz público deixa dono encerrar sem cascata', { ...baseMatch, isPublicTemplate: true }, null, 'coach-1', { canFinish: true, shouldCascade: false }],
  ])('%s', (_label, match, actor, userId, expected) => {
    expect(resolveFinishAuthority(match, actor, userId)).toEqual(expected);
  });
});

describe('cascadeFinishMatchGroup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMatchFindMany.mockResolvedValue([{ id: 'tpl-1' }, { id: 'drv-2' }, { id: 'drv-3' }]);
    mockMatchUpdateMany.mockResolvedValue({ count: 2 });
    mockSessionUpdateMany.mockResolvedValue({ count: 2 });
    mockNotificationFindMany.mockResolvedValue([
      { id: 'n1', payload: { templateId: 'tpl-1' } },
      { id: 'n2', payload: { matchId: 'drv-2' } },
    ]);
    mockNotificationUpdateMany.mockResolvedValue({ count: 2 });
  });

  it('encerra raiz e irmãos em aberto, fecha sessões, emite eventos e limpa avisos', async () => {
    const cascaded = await cascadeFinishMatchGroup({
      rootId: 'tpl-1',
      finishedMatchId: 'tpl-1',
      reason: 'OUTRO',
      note: 'Encerrada pelo gestor',
    });

    expect(cascaded).toEqual(['drv-2', 'drv-3']);
    expect(mockMatchUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['drv-2', 'drv-3'] }, state: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
      data: expect.objectContaining({ state: 'FINISHED', finishReason: 'OUTRO', finishNote: 'Encerrada pelo gestor' }),
    });
    expect(mockSessionUpdateMany).toHaveBeenCalledWith({
      where: { matchId: { in: ['tpl-1', 'drv-2', 'drv-3'] }, OR: [{ isActive: true }, { status: 'IN_PROGRESS' }] },
      data: expect.objectContaining({ status: 'COMPLETED', isActive: false }),
    });
    expect(mockEmitMatchEvent).toHaveBeenCalledWith('drv-2', 'state_changed', { action: 'match_finished' });
    expect(mockEmitMatchEvent).toHaveBeenCalledWith('drv-3', 'state_changed', { action: 'match_finished' });
    expect(mockNotificationUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ['n1', 'n2'] } },
      data: { readAt: expect.any(Date) },
    });
  });
});
