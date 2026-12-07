import { logger } from '../lib/logger';
import { applyDoublesStartUpdates } from './match-service-transition-doubles.logic';

export { ALLOWED_MATCH_FIELDS, sanitizeMatchUpdate, buildMatchUpdateData, buildFinishUpdateData } from './match-service-update-fields';
export { resolvePersistedScoreState, recordScoreEditSegment, buildManualEditScoreState } from './match-service-score-state.logic';
export type { AllowedField } from './match-service-update-fields';

type ExistingMatch = {
  matchType?: string | null;
  player1Id: string;
  player2Id: string;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  scoreState: unknown;
  startedAt?: Date | string | null;
  scheduledAt?: Date | string | null;
  doublesSetup?: unknown;
} | null;

function parseScoreObject(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw) as Record<string, unknown>; } catch { return null; }
  }
  return typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
}

function resolveFinishedWinnerId(scoreState: unknown, existingMatch?: ExistingMatch): string | undefined {
  if (!existingMatch) return undefined;
  const parsed = parseScoreObject(scoreState);
  if (!parsed) return undefined;
  const target = (parsed.state && typeof parsed.state === 'object' ? parsed.state : parsed) as { winner?: unknown };
  if (target.winner === 'player1') return existingMatch.player1Id;
  if (target.winner === 'player2') return existingMatch.player2Id;
  return undefined;
}

function applyInProgressDates(updateData: Record<string, unknown>, existingMatch?: ExistingMatch): void {
  if (!existingMatch?.startedAt) updateData.startedAt = new Date();
  if (!existingMatch?.scheduledAt) updateData.scheduledAt = new Date();
  updateData.finishedAt = null;
  updateData.winnerId = null;
}

function applyInitialServerScoreUpdate(updateData: Record<string, unknown>, existingMatch: NonNullable<ExistingMatch>, initialServerId: string): void {
  try {
    const parsed = typeof existingMatch.scoreState === 'string'
      ? JSON.parse(existingMatch.scoreState)
      : JSON.parse(JSON.stringify(existingMatch.scoreState));
    const target = parsed.state ?? parsed;
    const isPlayer2 = initialServerId === existingMatch.player2Id || initialServerId === existingMatch.player2PartnerId;
    target.server = isPlayer2 ? 'player2' : 'player1';
    updateData.scoreState = parsed;
  } catch (error) {
    logger.warn('[MATCH UPDATE] Falha ao reparsar scoreState existente para troca de servidor inicial:', error);
  }
}

export function buildTransitionUpdateData(
  newState: string,
  initialServerId?: string,
  scoreState?: unknown,
  existingMatch?: ExistingMatch,
  doublesSetupInput?: unknown,
): Record<string, unknown> {
  const updateData: Record<string, unknown> = { state: newState, version: { increment: 1 } };
  if (newState === 'IN_PROGRESS') {
    applyInProgressDates(updateData, existingMatch);
    applyDoublesStartUpdates(updateData, existingMatch ?? null, doublesSetupInput, initialServerId, scoreState);
  }
  if (newState === 'FINISHED') {
    updateData.finishedAt = new Date();
    const winnerId = resolveFinishedWinnerId(scoreState ?? existingMatch?.scoreState, existingMatch);
    if (winnerId) updateData.winnerId = winnerId;
  }
  if (initialServerId) updateData.initialServerId = initialServerId;
  if (scoreState) {
    updateData.scoreState = scoreState;
  } else if (initialServerId && existingMatch?.scoreState && !updateData.scoreState) {
    applyInitialServerScoreUpdate(updateData, existingMatch, initialServerId);
  }
  return updateData;
}
