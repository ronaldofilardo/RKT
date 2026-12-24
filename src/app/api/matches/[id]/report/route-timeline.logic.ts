import type { TimelinePoint } from '@/core/scoring/types';
import type { PointLogRow } from '@/core/scoring/timeline-rebuild';
import { describeTimelinePoint, describeScoreSnapshotForDisplay } from './route.logic';
import type { getMatchScoreEdits } from '@/services/matchService';

type ScoreEdit = Awaited<ReturnType<typeof getMatchScoreEdits>>[number];

function resolveEditPointIndex(edit: ScoreEdit, pointLogs: PointLogRow[], fallbackLast: number): number {
  const newScoreState = edit.newScoreState as { pointLogSequenceAtEdit?: number; state?: { pointLogSequenceAtEdit?: number } } | null;
  const seqAtEdit = newScoreState?.pointLogSequenceAtEdit ?? newScoreState?.state?.pointLogSequenceAtEdit;
  const idx = typeof seqAtEdit === 'number'
    ? pointLogs.findIndex((log) => (log.sequenceNumber ?? 0) > seqAtEdit)
    : pointLogs.findIndex((log) => log.timestamp.getTime() > edit.editedAt.getTime());
  return idx === -1 ? fallbackLast : idx;
}

function groupEditsByPointIndex(
  scoreEdits: ScoreEdit[],
  pointLogs: PointLogRow[],
  timelinePoints: TimelinePoint[],
): Map<number, ScoreEdit[]> {
  const editsByPoint = new Map<number, ScoreEdit[]>();
  for (const edit of scoreEdits) {
    const pointIndex = resolveEditPointIndex(edit, pointLogs, timelinePoints.length - 1);
    if (pointIndex < 0 || !timelinePoints[pointIndex]) continue;
    const list = editsByPoint.get(pointIndex) ?? [];
    list.push(edit);
    editsByPoint.set(pointIndex, list);
  }
  return editsByPoint;
}

function buildSegmentBreak(edits: ScoreEdit[], currentPoint: TimelinePoint, prevPoint: TimelinePoint | null) {
  const lastEdit = edits[edits.length - 1];
  const notes = edits.map((e) => e.note).filter((n): n is string => Boolean(n));
  return {
    editedAt: lastEdit.editedAt.toISOString(),
    previousLabel: lastEdit.previousScoreState
      ? describeScoreSnapshotForDisplay(lastEdit.previousScoreState)
      : (prevPoint ? describeTimelinePoint(prevPoint) : '–'),
    newLabel: lastEdit.newScoreState
      ? describeScoreSnapshotForDisplay(lastEdit.newScoreState)
      : describeTimelinePoint(currentPoint),
    editedByUserId: lastEdit.editedByUserId ?? undefined,
    note: notes.length > 0 ? notes.join(' → ') : undefined,
  };
}

export function addScoreEditBreaks(
  timelinePoints: TimelinePoint[],
  pointLogs: PointLogRow[],
  scoreEdits: ScoreEdit[],
): TimelinePoint[] {
  if (scoreEdits.length === 0 || timelinePoints.length === 0) return timelinePoints;
  const editsByPoint = groupEditsByPointIndex(scoreEdits, pointLogs, timelinePoints);
  for (const [pointIndex, edits] of editsByPoint) {
    const prevPoint = pointIndex > 0 ? timelinePoints[pointIndex - 1] : null;
    const currentPoint = timelinePoints[pointIndex];
    timelinePoints[pointIndex] = { ...currentPoint, segmentBreak: buildSegmentBreak(edits, currentPoint, prevPoint) };
  }
  return timelinePoints;
}
