import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { TimelinePoint } from '@/core/scoring/types';
import { getCompactGameScoreLabel } from '@/components/scoring/timeline-format-ace-df';
import {
  formatAudioBadge,
  resolveDetailChips,
  resolvePressureBadges,
  type PressureBadge,
} from './fio-do-jogo-ribbon-chips.logic';

export interface RibbonInspectViewModel {
  pointNumber: number;
  setLabel: string;
  gamesScoreText: string;
  gameScoreText: string;
  serveOrderLabel: string;
  serverName: string;
  hitterName: string | null;
  pressureBadges: PressureBadge[];
  momentumLabel: string | null;
  detailChips: string[];
  notePreview: string | null;
  audioBadge: string | null;
}

/** Map player and partner IDs from ReportData to individual display names. */
export function buildPlayerNameMap(report?: ReportData): Record<string, string> {
  if (!report) return {};
  const map: Record<string, string> = {};
  if (report.player1?.id) map[report.player1.id] = report.player1.name;
  if (report.player1Partner?.id) map[report.player1Partner.id] = report.player1Partner.name;
  if (report.player2?.id) map[report.player2.id] = report.player2.name;
  if (report.player2Partner?.id) map[report.player2Partner.id] = report.player2Partner.name;
  return map;
}

function countBackwardSameWinner(
  points: TimelinePoint[],
  startIdx: number,
  targetWinner: TimelinePoint['winner'],
): number {
  let count = 0;
  for (let idx = startIdx; idx >= 0 && points[idx].winner === targetWinner; idx -= 1) {
    count += 1;
  }
  return count;
}

/** Describe streak continuation or opponent run interruption at selectedIndex. */
export function resolveMomentumLabel(points: TimelinePoint[], selectedIndex: number): string | null {
  if (selectedIndex < 0 || selectedIndex >= points.length) return null;
  const current = points[selectedIndex];
  const streak = countBackwardSameWinner(points, selectedIndex, current.winner);
  if (streak >= 2) return `${streak}º seguido`;

  if (selectedIndex > 0) {
    const prevWinner = points[selectedIndex - 1].winner;
    if (prevWinner !== current.winner) {
      const broken = countBackwardSameWinner(points, selectedIndex - 1, prevWinner);
      if (broken >= 2) return `Quebrou seq. de ${broken}`;
    }
  }
  return null;
}

/** Build structured view-model for the point telemetry inspection bar. */
export function buildRibbonInspectModel(params: {
  point: TimelinePoint;
  ribbonPoints: TimelinePoint[];
  selectedIndex: number;
  player1Name: string;
  player2Name: string;
  playerNameById?: Record<string, string>;
}): RibbonInspectViewModel {
  const { point, ribbonPoints, selectedIndex, player1Name, player2Name, playerNameById } = params;
  const isMtb = Boolean(point.isTiebreak && point.gamesScore?.player1 === 0 && point.gamesScore?.player2 === 0);
  const fallbackServer = point.server === 'player1' ? player1Name : player2Name;

  return {
    pointNumber: point.pointNumber,
    setLabel: isMtb ? 'MTB' : `Set ${point.setNumber}`,
    gamesScoreText: `Games ${point.gamesScore?.player1 ?? 0}–${point.gamesScore?.player2 ?? 0}`,
    gameScoreText: point.gameScore ? getCompactGameScoreLabel(point) : '0x0',
    serveOrderLabel: point.isSecondServe ? '2º saque' : '1º saque',
    serverName: (point.serverId && playerNameById?.[point.serverId]) || fallbackServer,
    hitterName: point.hitterId && playerNameById?.[point.hitterId] ? playerNameById[point.hitterId] : null,
    pressureBadges: resolvePressureBadges(point),
    momentumLabel: resolveMomentumLabel(ribbonPoints, selectedIndex),
    detailChips: resolveDetailChips(point),
    notePreview: point.note?.trim() || null,
    audioBadge: formatAudioBadge(point),
  };
}
