/**
 * Tipos de partidas do clube no Painel do Gestor.
 */
import type { MatchLiveActivity } from '@/core/match/live-activity-status.logic';

export type { MatchLiveActivity };

export interface ClubMatchPlayerRef {
  id: string;
  name: string;
  club?: string | null;
  clubRef?: { name?: string | null } | null;
  playerCts?: Array<{ status?: string | null; ct?: { name?: string | null } | null }> | null;
  userId?: string | null;
  identityStatus?: string | null;
  birthDate?: string | Date | null;
  isClubAthlete?: boolean;
  coachAthleteLinks?: Array<{ coach: { name: string } }> | null;
}

export interface ClubMatchItem {
  id: string;
  format: string;
  state: string;
  createdAt: string;
  scheduledAt?: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  tournamentName?: string | null;
  category?: string | null;
  round?: string | null;
  bracketType?: string | null;
  courtType?: string | null;
  visibility?: string | null;
  temperature?: number | null;
  humidity?: number | null;
  details?: string | null;
  clubName?: string | null;
  version?: number;
  ctId?: string | null;
  isClubOwned?: boolean;
  createdByUserId: string | null;
  assignedCoachId?: string | null;
  assignedCoach?: { id: string; name: string; email?: string } | null;
  assignedCoaches?: Array<{ coach: { id: string; name: string; email?: string } }> | null;
  isPublicTemplate?: boolean;
  isTemplate?: boolean;
  eventScope?: string;
  isOfficialClubAnnotation?: boolean;
  isDesignatedAnnotator?: boolean;
  pointCount?: number;
  liveActivity?: MatchLiveActivity | null;
  matchType?: 'SINGLES' | 'DOUBLES';
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  player1: ClubMatchPlayerRef;
  player2: ClubMatchPlayerRef;
  player1Partner?: ClubMatchPlayerRef | null;
  player2Partner?: ClubMatchPlayerRef | null;
  createdByUser: {
    id: string;
    name: string;
    email: string;
    role?: string;
    memberships?: Array<{ kind: string; ct?: { name: string } | null }> | null;
    athleteProfile?: { id: string } | null;
  } | null;
  creatorRoleLabel?: string;
  scoreState?: unknown;
  /** Presente quando esta partida é uma anotação derivada de um cartaz público ou privado. */
  sourceMatchId?: string | null;
  sourceMatch?: {
    id: string;
    scheduledAt: string | null;
    format: string;
    eventScope?: string;
    createdByUserId?: string | null;
    visibility?: string | null;
    matchType?: 'SINGLES' | 'DOUBLES';
    assignedCoachId?: string | null;
    assignedCoach?: { id: string; name: string; email?: string } | null;
    assignedCoaches?: Array<{ coach: { id: string; name: string; email?: string } }> | null;
    player1: { name: string };
    player2: { name: string };
    player1Partner?: { name: string } | null;
    player2Partner?: { name: string } | null;
  } | null;
}
