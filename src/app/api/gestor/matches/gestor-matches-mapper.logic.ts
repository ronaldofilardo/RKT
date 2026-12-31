import { resolveCreatorRoleLabel } from '@/app/gestor/gestor-match-display.logic';
import type { MatchLiveActivity } from '@/core/match/live-activity-status.logic';
import { stripMatchScoreHistory } from './gestor-match-score-strip.logic';
import { enrichPlayerWithCoachLink } from './gestor-matches-coach-links.logic';

export function mapClubMatchRows(
  pageRows: readonly any[],
  clubPlayerSet: Set<string>,
  coachMap: Map<string, string>,
  liveActivityMap?: Map<string, MatchLiveActivity>,
  gestorCtId?: string,
) {
  return pageRows.map(({ _count, ...m }) => ({
    ...m,
    isClubOwned: Boolean(gestorCtId && (m.ctId === gestorCtId || m.sourceMatch?.ctId === gestorCtId)),
    scoreState: stripMatchScoreHistory(m.scoreState),
    pointCount: _count?.pointLog ?? 0,
    liveActivity: liveActivityMap?.get(m.id) ?? null,
    creatorRoleLabel: resolveCreatorRoleLabel(m.createdByUser),
    player1: enrichPlayerWithCoachLink(m.player1, Boolean(m.player1 && clubPlayerSet.has(m.player1.id)), coachMap),
    player2: enrichPlayerWithCoachLink(m.player2, Boolean(m.player2 && clubPlayerSet.has(m.player2.id)), coachMap),
    player1Partner: enrichPlayerWithCoachLink(m.player1Partner, Boolean(m.player1Partner && clubPlayerSet.has(m.player1Partner.id)), coachMap),
    player2Partner: enrichPlayerWithCoachLink(m.player2Partner, Boolean(m.player2Partner && clubPlayerSet.has(m.player2Partner.id)), coachMap),
    isDesignatedAnnotator: Boolean(
      m.isOfficialClubAnnotation ||
      (m.sourceMatch?.assignedCoachId && m.createdByUserId === m.sourceMatch.assignedCoachId) ||
      (Array.isArray(m.sourceMatch?.assignedCoaches) &&
        m.sourceMatch.assignedCoaches.some((ac: any) => ac.coach?.id === m.createdByUserId)),
    ),
  }));
}
