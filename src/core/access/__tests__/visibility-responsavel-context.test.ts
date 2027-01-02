import { canAnnotateMatch } from '../visibility';
import { canDiscoverMatchTemplate } from '../match-event-visibility';
import type { Actor, MatchAccess } from '../types';

const makeActor = (overrides: Partial<Actor> = {}): Actor => ({
  userId: 'u-resp',
  isActive: true,
  canOperate: true,
  memberships: [],
  athleteCtIds: [],
  guardianOfPlayerIds: ['p-minor'],
  familyAdultPlayerIds: ['p-adult'],
  followedPlayerIds: [],
  activeContextId: 'RESPONSAVEL',
  activeArea: 'RESPONSAVEL',
  ...overrides,
});

const ownDerived: MatchAccess = {
  createdByUserId: 'u-resp',
  ctId: null,
  annotatorUserIds: ['u-resp'],
  participantPlayerIds: ['p-minor', 'p-opp'],
  participantCtIds: [],
  isTemplate: false,
};

describe('visibility — contexto RESPONSAVEL e FAMILY_ADULT', () => {
  it('permite canAnnotateMatch para derivada pessoal (ctId null) com activeContextId RESPONSAVEL', () => {
    expect(canAnnotateMatch(makeActor(), ownDerived)).toBe(true);
  });

  it('bloqueia canAnnotateMatch quando partida tem ctId em contexto não-CT RESPONSAVEL', () => {
    expect(canAnnotateMatch(makeActor(), { ...ownDerived, ctId: 'ct-1' })).toBe(false);
  });

  it('permite descobrir cartaz privado do beneficiário FAMILY_ADULT sem colocá-lo em guardianOfPlayerIds', () => {
    const actor = makeActor({ guardianOfPlayerIds: [], familyAdultPlayerIds: ['p-adult'] });
    expect(canDiscoverMatchTemplate(actor, {
      eventScope: 'PRIVATE_CLUB',
      ctId: 'ct-1',
      participantPlayerIds: ['p-adult', 'p-opp'],
    })).toBe(true);
  });
});
