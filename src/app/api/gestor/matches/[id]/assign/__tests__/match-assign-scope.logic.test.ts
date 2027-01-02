jest.mock('@/lib/prisma', () => ({
  prisma: {
    membership: { findFirst: jest.fn() },
    playerCT: { findFirst: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { canGestorAssignTargetMatch, isPrivateOrCircleMatch } from '../match-assign-scope.logic';

const mockMembershipFind = prisma.membership.findFirst as jest.MockedFunction<any>;
const mockPlayerCtFind = prisma.playerCT.findFirst as jest.MockedFunction<any>;

describe('canGestorAssignTargetMatch (partidas externas com atleta do CT e D1.B)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMembershipFind.mockResolvedValue(null);
    mockPlayerCtFind.mockResolvedValue(null);
  });

  it('permite designar em partida externa PUBLIC envolvendo atleta ativo do CT', async () => {
    mockPlayerCtFind.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'pct-1' });
    const ok = await canGestorAssignTargetMatch(
      { ctId: null, createdByUserId: 'u-terceiro', visibility: 'PUBLIC', participantPlayerIds: ['p-ext', 'p-club'] },
      'ct-1',
      'gestor-1',
    );
    expect(ok).toBe(true);
  });

  it('bloqueia designar em partida externa PRIVATE mesmo envolvendo atleta do CT', async () => {
    const ok = await canGestorAssignTargetMatch(
      { ctId: null, createdByUserId: 'u-terceiro', visibility: 'PRIVATE', participantPlayerIds: ['p-ext', 'p-club'] },
      'ct-1',
      'gestor-1',
    );
    expect(ok).toBe(false);
  });

  it('bloqueia designar em partida pertencente a outro CT (isolamento multi-tenant)', async () => {
    const ok = await canGestorAssignTargetMatch(
      { ctId: 'ct-outro', createdByUserId: 'u-terceiro', visibility: 'PUBLIC', participantPlayerIds: ['p-club'] },
      'ct-1',
      'gestor-1',
    );
    expect(ok).toBe(false);
  });

  it('D1.B: permite gestor criador em PRIVATE e CIRCLE do CT', async () => {
    const priv = await canGestorAssignTargetMatch(
      { ctId: 'ct-1', createdByUserId: 'gestor-1', visibility: 'PRIVATE', eventScope: 'PRIVATE_PERSONAL' },
      'ct-1',
      'gestor-1',
    );
    const circle = await canGestorAssignTargetMatch(
      { ctId: 'ct-1', createdByUserId: 'gestor-1', visibility: 'CIRCLE', eventScope: 'PRIVATE_CLUB' },
      'ct-1',
      'gestor-1',
    );
    expect(priv).toBe(true);
    expect(circle).toBe(true);
  });

  it('D1.B: bloqueia gestor não-criador em PRIVATE e CIRCLE do CT', async () => {
    const priv = await canGestorAssignTargetMatch(
      { ctId: 'ct-1', createdByUserId: 'coach-1', visibility: 'PRIVATE', eventScope: 'PRIVATE_PERSONAL' },
      'ct-1',
      'gestor-1',
    );
    const circle = await canGestorAssignTargetMatch(
      { ctId: 'ct-1', createdByUserId: 'coach-1', visibility: 'CIRCLE', eventScope: 'PRIVATE_CLUB' },
      'ct-1',
      'gestor-1',
    );
    expect(priv).toBe(false);
    expect(circle).toBe(false);
  });

  it('classifica corretamente isPrivateOrCircleMatch', () => {
    expect(isPrivateOrCircleMatch({ ctId: 'ct-1', createdByUserId: 'u1', visibility: 'PUBLIC' })).toBe(false);
    expect(isPrivateOrCircleMatch({ ctId: 'ct-1', createdByUserId: 'u1', visibility: 'PRIVATE' })).toBe(true);
    expect(isPrivateOrCircleMatch({ ctId: 'ct-1', createdByUserId: 'u1', eventScope: 'PRIVATE_CLUB' })).toBe(true);
  });
});
