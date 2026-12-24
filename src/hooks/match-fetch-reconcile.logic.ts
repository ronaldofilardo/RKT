import { buildEngineConfig } from '@/core/scoring/engine-config';
import type { HistoryEntry, ScoringState } from '@/core/scoring/types';
import type { MatchDataWithSequence, MatchFetchDeps, ScoreStateEnvelope } from './useScoringHandlers.match-fetch.types';
import { rehydrateEngineFromLogs } from './match-fetch-replay.logic';
import { restoreEngineFromScoreState } from './match-fetch-restore.logic';
import { syncRecentBadges } from './match-fetch-badges.logic';

export function reconcileFetchedEngine(
  data: MatchDataWithSequence,
  forceEngineReset: boolean,
  deps: Pick<MatchFetchDeps, 'engineRef' | 'openRef' | 'setScoreState' | 'setPointsHistory'>,
): void {
  const { engineRef, openRef, setScoreState, setPointsHistory } = deps;
  if (!forceEngineReset && engineRef.current) return;

  const config = buildEngineConfig(data);
  const previousHistory = engineRef.current?.getPointHistory?.() ?? [];
  let rehydratedViaLogs = false;

  if (Array.isArray(data.activeLogsSinceEdit) && data.activeLogsSinceEdit.length > 0) {
    const replayedEngine = rehydrateEngineFromLogs(config, data);
    if (replayedEngine) {
      engineRef.current = replayedEngine;
      rehydratedViaLogs = true;
    }
  }
  if (!rehydratedViaLogs) {
    restoreEngineFromScoreState(config, data, openRef, engineRef);
  }

  const serverHistoryLength = Array.isArray((data.scoreState as ScoreStateEnvelope | null)?.history)
    ? ((data.scoreState as ScoreStateEnvelope).history as HistoryEntry[]).length
    : 0;
  if (!rehydratedViaLogs && engineRef.current && previousHistory.length > serverHistoryLength) {
    engineRef.current.restorePointHistory(previousHistory);
  }

  setScoreState({
    type: 'RESYNCED_FROM_SERVER',
    payload: (engineRef.current?.getState() as ScoringState) ?? null,
  });

  if (forceEngineReset) syncRecentBadges(engineRef, data, setPointsHistory);
}
