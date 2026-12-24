import { NextResponse } from 'next/server';
import { computeSnapshotStatus, type SnapshotStatus } from '@/lib/snapshot.logic';

export function guardSessionMatch(
  match: { isTemplate?: boolean; createdByUserId?: string | null; state: string } | null,
  userId: string,
): NextResponse | null {
  if (!match) return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
  if (match.isTemplate) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Cartazes não possuem sessão de anotação direta' }, { status: 403 });
  }
  if (match.createdByUserId && match.createdByUserId !== userId) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Apenas o anotador dono da partida pode abrir sessão' }, { status: 403 });
  }
  if (match.state === 'FINISHED') return NextResponse.json({ error: 'MATCH_ALREADY_FINISHED' }, { status: 409 });
  return null;
}

export function buildSnapshotResponseFields(
  wasSuspended: boolean,
  snapshot: string | null | undefined,
  matchVersion: number,
  pointLogCount?: number,
  scoreState?: unknown,
): Record<string, unknown> {
  if (!wasSuspended || !snapshot) return { suspended: wasSuspended, previousState: null };
  const result = computeSnapshotStatus(snapshot, matchVersion, pointLogCount);
  const status: SnapshotStatus = result.snapshotStatus;
  return {
    suspended: true,
    previousState: JSON.parse(snapshot),
    snapshotStatus: status,
    snapshotPointCount: result.snapshotPointCount,
    bankPointCount: matchVersion,
    bankScoreState: scoreState ?? null,
  };
}
