import { logger } from '@/lib/logger';
import { ScoringEngine } from '@/core/scoring/engine';
import type { ScoringEngineConfig, ScoringState } from '@/core/scoring/types';
import type { MatchDataWithSequence, ScoreStateEnvelope } from './useScoringHandlers.match-fetch.types';

function parseScoreStateInput(raw: ScoringState | ScoreStateEnvelope | string) {
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw) as ScoringState | ScoreStateEnvelope;
  } catch (error) {
    logger.warn('[MATCH FETCH] Falha ao parsear scoreState string; seguindo com o valor original:', error);
    return raw;
  }
}

function hasAnyStartedScoring(envelope: ScoreStateEnvelope | null, targetObj: ScoringState): boolean {
  const hasHistory = Array.isArray(envelope?.history) && envelope.history.length > 0;
  const hasPoints = Boolean(targetObj.currentGame && (targetObj.currentGame.player1 > 0 || targetObj.currentGame.player2 > 0));
  const hasGames = (targetObj.sets ?? []).some((s) => (s.player1 || 0) > 0 || (s.player2 || 0) > 0);
  return hasHistory || hasPoints || hasGames;
}

/**
 * Restaura o engine a partir de `data.scoreState` quando não há replay de logs.
 * Abre o modal de setup quando não há servidor inicial nem pontuação para restaurar.
 */
export function restoreEngineFromScoreState(
  config: ScoringEngineConfig,
  data: MatchDataWithSequence,
  openRef: React.MutableRefObject<(modal: string, params?: Record<string, string>) => void>,
  engineRef: React.MutableRefObject<ScoringEngine | null>,
): void {
  if (!data.scoreState) {
    if (data.initialServerId) engineRef.current = new ScoringEngine(config);
    else openRef.current('setup');
    return;
  }

  const parsed = parseScoreStateInput(data.scoreState);
  const envelope = typeof parsed === 'object' && parsed !== null ? (parsed as ScoreStateEnvelope) : null;
  const targetObj = (envelope?.state ? envelope.state : (parsed as ScoringState))!;
  if (!targetObj.setsWon) targetObj.setsWon = { player1: 0, player2: 0 };

  if (data.initialServerId || hasAnyStartedScoring(envelope, targetObj)) {
    engineRef.current = ScoringEngine.fromSerialized(config, JSON.stringify(parsed));
  } else {
    openRef.current('setup');
  }
}
