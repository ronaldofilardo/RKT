import type { Actor } from '@/core/access/types';

export function makeActor(over: Partial<Actor> = {}): Actor {
  return {
    userId: 'user-1',
    isActive: true,
    canOperate: true,
    memberships: [],
    athletePlayerId: null,
    athleteCtIds: [],
    guardianOfPlayerIds: [],
    followedPlayerIds: [],
    ...over,
  };
}

export const baseTemplate = {
  id: 'match-12421',
  isTemplate: true,
  isPublicTemplate: false,
  eventScope: 'PRIVATE_CLUB' as const,
  createdByUserId: 'gestor-1',
  assignedCoachId: 'coach-A',
  ctId: 'ct-1',
  player1Id: 'p1',
  player2Id: 'p2',
  player1PartnerId: null,
  player2PartnerId: null,
  matchType: 'SINGLES' as const,
  format: 'BEST_OF_3' as const,
  sportType: 'TENNIS',
  courtType: 'CLAY',
  nickname: null,
  scheduledAt: null,
  tournamentName: 'Interno',
  clubName: null,
  category: null,
  round: null,
  bracketType: null,
  temperature: null,
  humidity: null,
  details: null,
  isOfficialClubAnnotation: false,
};
