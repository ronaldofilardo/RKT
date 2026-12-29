import { buildAthleteParticipantCondition } from '../match-repository-participant.logic';
import { canReadMatch, canReadMatchComments, type MatchAccess } from '@/core/access/visibility';
import { actor } from '@/core/access/__tests__/fixtures';

const match: MatchAccess = {
  createdByUserId: 'creator-1',
  ctId: undefined,
  isTemplate: false,
  isOfficialClubAnnotation: false,
  annotatorUserIds: ['creator-1'],
  participantPlayerIds: ['p-1', 'p-2'],
  participantCtIds: [],
};

describe('D2=A — histórico e relatório sanitizado do atleta participante', () => {
  it('buildAthleteParticipantCondition inclui partidas diretas ou oficiais do athletePlayerId', () => {
    expect(buildAthleteParticipantCondition(null)).toBeNull();
    expect(buildAthleteParticipantCondition('p-2')).toEqual({
      isPublicTemplate: false,
      isTemplate: false,
      AND: [
        { OR: [{ sourceMatchId: null }, { isOfficialClubAnnotation: true }] },
        {
          OR: [
            { player1Id: 'p-2' },
            { player2Id: 'p-2' },
            { player1PartnerId: 'p-2' },
            { player2PartnerId: 'p-2' },
          ],
        },
      ],
    });
  });

  it('permite relatório sanitizado na área ATLETA mas bloqueia comentários e áudios', () => {
    const athleteActor = actor({ userId: 'u-2', athletePlayerId: 'p-2', activeArea: 'ATLETA' });
    expect(canReadMatch(athleteActor, match, { allowParticipantSanitizedReport: true })).toBe(true);
    expect(canReadMatchComments(athleteActor, match)).toBe(false);
  });
});
