import { resolvePlayersListScope } from '../players-get-scope.logic';
import type { Actor } from '@/core/access';

const GUARDIAN_ACTOR: Actor = {
  userId: 'guardian-1',
  isActive: true,
  canOperate: true,
  memberships: [],
  athletePlayerId: null,
  athleteCtIds: [],
  guardianOfPlayerIds: ['dep-1', 'dep-2'],
  followedPlayerIds: ['dep-1', 'dep-2'],
};

describe('resolvePlayersListScope — RESPONSAVEL', () => {
  it('retorna guardianOfPlayerIds e activeClubId null quando activeArea é RESPONSAVEL', () => {
    const scope = resolvePlayersListScope({
      user: { id: 'guardian-1', role: 'ANNOTATOR', contextId: 'RESPONSAVEL', activeArea: 'RESPONSAVEL' },
      actor: GUARDIAN_ACTOR,
    });
    expect(scope).toEqual({
      scopedUserId: 'guardian-1',
      activeClubId: null,
      isClubCoach: false,
      followedIds: ['dep-1', 'dep-2'],
    });
  });

  it('funciona também quando somente contextId é RESPONSAVEL', () => {
    const scope = resolvePlayersListScope({
      user: { id: 'guardian-1', role: 'ANNOTATOR', contextId: 'RESPONSAVEL', activeArea: null },
      actor: GUARDIAN_ACTOR,
    });
    expect(scope.activeClubId).toBeNull();
    expect(scope.followedIds).toEqual(['dep-1', 'dep-2']);
  });

  it('retorna familyPlayerIds completo para ATLETA pertencente a uma família', () => {
    const scope = resolvePlayersListScope({
      user: { id: 'spouse-1', role: 'ANNOTATOR', contextId: null, activeArea: 'ATLETA' },
      actor: { ...GUARDIAN_ACTOR, userId: 'spouse-1', guardianOfPlayerIds: [], followedPlayerIds: [] },
      familyPlayerIds: ['dep-1', 'spouse-player', 'holder-player'],
    });
    expect(scope).toEqual({
      scopedUserId: 'spouse-1',
      activeClubId: null,
      isClubCoach: false,
      followedIds: ['dep-1', 'spouse-player', 'holder-player'],
    });
  });
});
