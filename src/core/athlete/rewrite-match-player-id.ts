export interface RewriteResult<T> {
  value: T;
  changed: boolean;
}

export interface MatchParticipantsRef {
  player1Id: string;
  player2Id: string;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
}

/**
 * Detecta auto-colisão: se sourceId e targetId já ocupam posições na mesma partida,
 * mesclá-los produziria um atleta jogando contra si mesmo ou como próprio parceiro.
 */
export function hasPlayerIdConflict(
  match: MatchParticipantsRef,
  sourceId: string,
  targetId: string,
): boolean {
  const ids = [
    match.player1Id,
    match.player2Id,
    match.player1PartnerId ?? null,
    match.player2PartnerId ?? null,
  ];
  return ids.includes(sourceId) && ids.includes(targetId);
}

/**
 * Substitui de forma determinística e imutável todas as ocorrências exatas de
 * `sourceId` por `targetId` em estruturas JSON (doublesSetup, scoreState,
 * PointLog.annotations, MatchScoreEdit snapshots).
 */
export function replacePlayerIdDeep<T>(
  value: T,
  sourceId: string,
  targetId: string,
): RewriteResult<T> {
  if (!sourceId || sourceId === targetId || value === null || value === undefined) {
    return { value, changed: false };
  }
  if (typeof value === 'string') {
    return value === sourceId
      ? { value: targetId as unknown as T, changed: true }
      : { value, changed: false };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const res = replacePlayerIdDeep(item, sourceId, targetId);
      if (res.changed) changed = true;
      return res.value;
    });
    return { value: (changed ? next : value) as unknown as T, changed };
  }
  if (typeof value === 'object') {
    let changed = false;
    const next: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      const res = replacePlayerIdDeep(entry, sourceId, targetId);
      if (res.changed) changed = true;
      next[key] = res.value;
    }
    return { value: (changed ? next : value) as unknown as T, changed };
  }
  return { value, changed: false };
}

/**
 * Reescreve snapshots JSON serializados como string (ex.: MatchAnnotationSession).
 */
export function replacePlayerIdInJsonString(
  raw: string | null | undefined,
  sourceId: string,
  targetId: string,
): RewriteResult<string | null> {
  if (!raw || !raw.includes(sourceId) || sourceId === targetId) {
    return { value: raw ?? null, changed: false };
  }
  try {
    const parsed = JSON.parse(raw);
    const res = replacePlayerIdDeep(parsed, sourceId, targetId);
    if (!res.changed) return { value: raw, changed: false };
    return { value: JSON.stringify(res.value), changed: true };
  } catch {
    return { value: raw, changed: false };
  }
}
