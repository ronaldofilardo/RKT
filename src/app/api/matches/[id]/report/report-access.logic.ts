import { NextResponse } from 'next/server';
import { can, canReadMatch, type Actor, type MatchAccess } from '@/core/access';

/**
 * Guards de acesso do relatório: 404 inexistente, 410 cancelada e 403
 * sem vínculo de leitura autorizado.
 * Retorna `null` quando o acesso é permitido.
 */
export function checkReportAccess(
  actor: Actor | null,
  match: { state: string; sourceMatchId?: string | null; isOfficialClubAnnotation?: boolean; visibility?: string | null } | null,
  matchAccess: MatchAccess | null,
): NextResponse | null {
  if (!match) {
    return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
  }

  if (match.state === 'CANCELLED') {
    return NextResponse.json(
      { error: 'MATCH_CANCELLED', message: 'Partida cancelada ou removida' },
      { status: 410 },
    );
  }

  if (!matchAccess) {
    return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
  }

  const allowParticipantSanitizedReport = !match.sourceMatchId || Boolean(match.isOfficialClubAnnotation);
  const canRead = canReadMatch(actor, matchAccess, {
    allowParticipantClubGestor: match.visibility !== 'PRIVATE' || Boolean(match.sourceMatchId && match.isOfficialClubAnnotation),
    allowParticipantSanitizedReport,
  });
  if (!can(actor, 'report:view').allow || !canRead) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  return null;
}

/**
 * D2=A: remove notas textuais, metadados de áudio e cópias de `note` dentro de
 * `rawAnnotations` e `segmentBreak` quando o visualizador não tem `canReadMatchComments`.
 */
export function stripPrivateReportPointNotes<T extends object>(point: T): T {
  const {
    note: _n,
    hasAudioNote: _a,
    audioNoteMime: _m,
    audioNoteDuration: _d,
    rawAnnotations,
    segmentBreak,
    ...rest
  } = point as Record<string, unknown>;

  const cleanRaw =
    rawAnnotations && typeof rawAnnotations === 'object'
      ? (({ note: _rn, ...r }) => r)(rawAnnotations as Record<string, unknown>)
      : rawAnnotations;
  const cleanBreak =
    segmentBreak && typeof segmentBreak === 'object'
      ? (({ note: _bn, ...b }) => b)(segmentBreak as Record<string, unknown>)
      : segmentBreak;

  return {
    ...rest,
    ...(rawAnnotations !== undefined ? { rawAnnotations: cleanRaw } : {}),
    ...(segmentBreak !== undefined ? { segmentBreak: cleanBreak } : {}),
  } as T;
}
