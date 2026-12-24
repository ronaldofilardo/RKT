import { logger } from '@/lib/logger';
import type { MatchDataWithSequence, MatchFetchDeps } from './useScoringHandlers.match-fetch.types';
import { reconcileFetchedEngine } from './match-fetch-reconcile.logic';

export type { ScoreStateEnvelope, PointLogAnnotations, ActiveLogSummary, MatchDataWithSequence, MatchFetchDeps } from './useScoringHandlers.match-fetch.types';
export { rehydrateEngineFromLogs } from './match-fetch-replay.logic';
export { restoreEngineFromScoreState } from './match-fetch-restore.logic';
export { syncRecentBadges } from './match-fetch-badges.logic';

export function createMatchFetchService(deps: MatchFetchDeps) {
  const {
    matchId, tokenRef, matchVersionRef, pointSequenceRef, engineRef,
    openRef, setMatch, setScoreState, setPointsHistory, setIsLoading, setError,
  } = deps;

  const fetchMatch = async (forceEngineReset = false) => {
    try {
      const res = await fetch(`/api/matches/${matchId}`, {
        headers: { authorization: `Bearer ${tokenRef.current}` },
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        if (res.status === 403 && errorData.error === 'READ_ONLY_MODE') {
          setError(errorData.message || 'Esta partida está congelada. O clube está em modo consulta.');
          setIsLoading(false);
          return;
        }
        throw new Error(errorData.error || `Erro ao buscar partida: ${res.status}`);
      }
      const data = (await res.json()) as MatchDataWithSequence;

      if (typeof data.version === 'number') {
        if (matchVersionRef.current !== null && data.version < matchVersionRef.current) {
          logger.warn(`[fetchMatch] Ignoring old data (v${data.version} < v${matchVersionRef.current})`);
          setIsLoading(false);
          return;
        }
        matchVersionRef.current = data.version;
      }

      setMatch(data);
      if (data.lastPointSequence !== undefined) pointSequenceRef.current = data.lastPointSequence;
      else if (typeof data.version === 'number') pointSequenceRef.current = data.version;

      reconcileFetchedEngine(data, forceEngineReset, { engineRef, openRef, setScoreState, setPointsHistory });
      setIsLoading(false);
    } catch (err) {
      logger.error('[fetchMatch]', err);
      setError('Erro ao carregar partida');
      setIsLoading(false);
    }
  };

  return { fetchMatch };
}
