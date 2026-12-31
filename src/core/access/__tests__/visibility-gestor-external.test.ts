import { canWatchMatch } from '../visibility';
import type { Actor, MatchAccess } from '../types';

const gestorActor: Actor = {
  userId: 'u-gestor',
  isActive: true,
  canOperate: true,
  memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE' }],
  athleteCtIds: [],
  guardianOfPlayerIds: [],
  followedPlayerIds: [],
  activeContextId: 'ct-1',
};

const externalMatch: MatchAccess = {
  createdByUserId: 'u-terceiro',
  ctId: null,
  annotatorUserIds: ['u-terceiro'],
  participantPlayerIds: ['p-ext', 'p-club'],
  participantCtIds: ['ct-1'],
  isTemplate: false,
  visibility: 'PUBLIC',
};

describe('Core Access: canWatchMatch para gestor em partida externa', () => {
  it('permite gestor do CT do atleta quando allowParticipantClubGestor=true', () => {
    expect(canWatchMatch(gestorActor, externalMatch, false, false, true)).toBe(true);
  });

  it('nega gestor do CT do atleta quando allowParticipantClubGestor=false (ex.: PRIVATE)', () => {
    expect(canWatchMatch(gestorActor, { ...externalMatch, visibility: 'PRIVATE' }, false, false, false)).toBe(false);
  });

  it('nega gestor atuando em contexto PARTICULAR mesmo com allowParticipantClubGestor=true', () => {
    const particularActor: Actor = { ...gestorActor, activeContextId: 'PARTICULAR' };
    expect(canWatchMatch(particularActor, externalMatch, false, false, true)).toBe(false);
  });
});
