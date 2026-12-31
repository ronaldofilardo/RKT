jest.mock('@/lib/prisma', () => ({
  prisma: {
    membership: { findFirst: jest.fn() },
    playerCT: { findFirst: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { canGestorAssignTargetMatch } from '../match-assign-scope.logic';

const mockMembershipFind = prisma.membership.findFirst as jest.MockedFunction<any>;
const mockPlayerCtFind = prisma.playerCT.findFirst as jest.MockedFunction<any>;

describe('canGestorAssignTargetMatch (partidas externas com atleta do CT)', () => {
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
    );
    expect(ok).toBe(true);
  });

  it('bloqueia designar em partida externa PRIVATE mesmo envolvendo atleta do CT', async () => {
    const ok = await canGestorAssignTargetMatch(
      { ctId: null, createdByUserId: 'u-terceiro', visibility: 'PRIVATE', participantPlayerIds: ['p-ext', 'p-club'] },
      'ct-1',
    );
    expect(ok).toBe(false);
  });

  it('bloqueia designar em partida pertencente a outro CT (isolamento multi-tenant)', async () => {
    const ok = await canGestorAssignTargetMatch(
      { ctId: 'ct-outro', createdByUserId: 'u-terceiro', visibility: 'PUBLIC', participantPlayerIds: ['p-club'] },
      'ct-1',
    );
    expect(ok).toBe(false);
  });
});
