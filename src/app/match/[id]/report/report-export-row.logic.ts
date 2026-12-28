import type { ReportData } from './report.types';
import { resolvePointCourtZone } from '@/core/report/court-zone-scope.logic';

type TimelinePointItem = ReportData['timelinePoints'][number];

function safeScore(score: unknown): string {
  if (score && typeof score === 'object' && 'player1' in score && 'player2' in score) {
    const p1 = (score as { player1: unknown }).player1;
    const p2 = (score as { player2: unknown }).player2;
    if (typeof p1 === 'number' && typeof p2 === 'number') return `${p1}-${p2}`;
  }
  return '?-?';
}

function outcomeTag(outcome: string | null | undefined, target: string, label: string): string {
  return outcome === target ? label : '';
}

function resolveWinnerLabel(winner: string | undefined): string {
  if (winner === 'PLAYER_1') return 'player1';
  if (winner === 'PLAYER_2') return 'player2';
  return winner ?? '';
}

function serveColumns(point: TimelinePointItem): Array<string | number> {
  const is2nd = point.isSecondServe || Boolean(point.secondServeOutcome);
  return [
    outcomeTag(point.firstServeOutcome, 'ace', 'ACE'),
    outcomeTag(point.firstServeOutcome, 'out', 'OUT'),
    outcomeTag(point.firstServeOutcome, 'net', 'NET'),
    point.firstFault?.serveEffect ?? (is2nd ? '' : (point.serveEffect ?? '')),
    point.firstFault?.direction ?? (is2nd ? '' : (point.serveDirection ?? '')),
    outcomeTag(point.secondServeOutcome, 'ace', 'ACE'),
    outcomeTag(point.secondServeOutcome, 'out', 'OUT'),
    outcomeTag(point.secondServeOutcome, 'net', 'NET'),
    is2nd ? (point.serveEffect ?? '') : '',
    is2nd ? (point.serveDirection ?? '') : '',
  ];
}

function piqueColumns(point: TimelinePointItem): Array<string | number> {
  const pique = resolvePointCourtZone(point);
  if (!pique) return ['', '', '', ''];
  return [pique.x, pique.y, pique.side, pique.courtScope];
}

function rallyColumns(point: TimelinePointItem): Array<string | number> {
  const d = point.rallyDetails;
  const rallyVal = point.rallyLength > 0 ? point.rallyLength : (d?.duracao ?? '');
  return [
    d?.subtipo1 ?? point.firstFault?.errorType ?? '',
    d?.subtipo2 ?? '',
    d?.situacao ?? '',
    d?.golpe ?? '',
    d?.efeito ?? '',
    d?.direcao ?? '',
    d?.golpe_esp ?? '',
    rallyVal,
    point.courtSide ?? '',
    ...piqueColumns(point),
  ];
}

export function mapTimelinePointToCsvRow(point: TimelinePointItem): Array<string | number> {
  return [
    point.pointNumber,
    resolveWinnerLabel(point.winner),
    point.server,
    safeScore(point.gamesScore),
    safeScore(point.gameScore),
    ...serveColumns(point),
    point.type,
    ...rallyColumns(point),
    point.note ?? '',
    point.hasAudioNote ? 'sim' : 'não',
    point.audioNoteDuration ?? '',
    point.audioNoteMime ?? '',
    point.rawAnnotations ? JSON.stringify(point.rawAnnotations) : '',
  ];
}
