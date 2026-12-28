'use client';

import { MatchSummary, SetsSummary } from './edit-score-summary';
import { EditScoreSetInputSection } from './edit-score-set-input-section';
import { EditScoreServerSection } from './EditScoreServerSection';
import type { EditScoreModalContentProps } from './edit-score-modal.types';
import { computeLiveEditServer } from './edit-score-live-server.logic';
import {
  getAllCompletedSets,
  computeCompletedSetValidationErrors,
  buildEditableCompletedSets,
} from './edit-score-modal.logic';

/** Área rolável do modal: erros, sets completados, resumo, formulário e nota. */
export function EditScoreModalContent({
  matchFormat, playerNames, currentServer, initialServer, currentSets, completedSets, floorCurrentSets, currentGamePoints,
  effectiveFloorTiebreak, confirmError, floorValidationError, doubles, state, setState,
  calculations, canConfirmSet, handlers,
}: EditScoreModalContentProps) {
  const { matchState } = calculations;
  const { p1SetsWon, p2SetsWon, setsToWin } = matchState;

  const effectivePlayerNames = {
    p1: doubles?.player1PartnerName ? `${playerNames.p1} / ${doubles.player1PartnerName}` : playerNames.p1,
    p2: doubles?.player2PartnerName ? `${playerNames.p2} / ${doubles.player2PartnerName}` : playerNames.p2,
  };

  const allCompletedSets = getAllCompletedSets(state.editableCompletedSets, completedSets, state.newSets);
  const completedSetValidationErrors = computeCompletedSetValidationErrors(allCompletedSets, matchFormat);
  const editableCompletedSets = buildEditableCompletedSets(allCompletedSets, completedSetValidationErrors);
  const hasErrors = Boolean(confirmError || floorValidationError);
  const { liveServer, liveServerId } = computeLiveEditServer({
    currentServer,
    initialServer,
    matchFormat,
    completedSets: allCompletedSets,
    p1Val: calculations.validation.p1Val,
    p2Val: calculations.validation.p2Val,
    tiebreakP1Num: Number(state.tiebreakP1) || 0,
    tiebreakP2Num: Number(state.tiebreakP2) || 0,
    tiebreakComplete: calculations.tiebreakValidation.tiebreakComplete,
    isMatchTiebreakSet: calculations.validation.isMatchTiebreakSet,
    baselineGames: state.newSets.length === 0 ? currentSets : undefined,
    doubles,
  });
  const effectiveServer = state.serverOverridden ? state.nextServer : liveServer;
  const effectiveServerId = state.serverOverridden ? state.targetServerId : liveServerId;

  return (
    <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 space-y-2.5">
      {hasErrors && (
        <div role="alert" className="p-4 bg-telemetry-error/10 border border-telemetry-error/30 text-telemetry-error dark:text-red-300 rounded-lg text-sm">
          {confirmError || floorValidationError}
        </div>
      )}

      <SetsSummary
        title="Sets Completados"
        sets={editableCompletedSets}
        playerNames={effectivePlayerNames}
        startIndex={0}
      />

      <MatchSummary p1SetsWon={p1SetsWon} p2SetsWon={p2SetsWon} setsToWin={setsToWin}
        playerNames={effectivePlayerNames} />

      <EditScoreSetInputSection
        matchFormat={matchFormat} playerNames={effectivePlayerNames} currentServer={effectiveServer}
        floorCurrentSets={floorCurrentSets} currentGamePoints={currentGamePoints}
        effectiveFloorTiebreak={effectiveFloorTiebreak} floorValidationError={floorValidationError}
        state={state} setState={setState} calculations={calculations}
        canConfirmSet={canConfirmSet} handlers={handlers}
      />

      <EditScoreServerSection
        currentServer={currentServer} selectedServer={effectiveServer}
        selectedServerId={effectiveServerId} playerNames={playerNames} doubles={doubles}
        onSelectServer={(server, serverId) => setState((prev) => ({
          ...prev, nextServer: server, targetServerId: serverId, serverOverridden: true,
        }))}
      />
    </div>
  );
}
