'use client';

import type { RefObject } from 'react';
import type { SetInputFormProps } from './edit-score-form';
import { EditScoreGamesGrid } from './edit-score-games-grid';
import { EditScoreGamePoints } from './edit-score-game-points';
import { computeGamePointsMinProgress } from './edit-score-game-points-floor.logic';

interface EditScoreSetColumnsProps {
  props: SetInputFormProps;
  p1InputRef: RefObject<HTMLInputElement>;
}

/** Colunas responsivas do set em edição: games do set e pontos no game atual lado a lado. */
export function EditScoreSetColumns({ props, p1InputRef }: EditScoreSetColumnsProps) {
  const showGamePoints = (props.partial || props.showGamePointsAtZero) && !props.isMatchTiebreakSet && !props.hasTiebreak;
  const { minP1, minP2 } = computeGamePointsMinProgress({
    p1Val: props.p1Val,
    p2Val: props.p2Val,
    floorCurrentSets: props.floorCurrentSets,
    currentGamePoints: props.currentGamePoints,
  });

  return (
    <div className={showGamePoints ? 'grid grid-cols-1 sm:grid-cols-2 gap-3 items-start' : ''}>
      <EditScoreGamesGrid
        matchFormat={props.matchFormat}
        currentServer={props.currentServer}
        playerNames={props.playerNames}
        p1Input={props.p1Input}
        p2Input={props.p2Input}
        p1Val={props.p1Val}
        p2Val={props.p2Val}
        floorCurrentSets={props.floorCurrentSets}
        isMatchTiebreakSet={props.isMatchTiebreakSet}
        p1InputRef={p1InputRef}
        onP1InputChange={props.onP1InputChange}
        onP2InputChange={props.onP2InputChange}
      />

      {showGamePoints && (
        <EditScoreGamePoints
          playerNames={props.playerNames}
          currentServer={props.currentServer}
          p1Points={props.p1Points}
          p2Points={props.p2Points}
          minP1Progress={minP1}
          minP2Progress={minP2}
          onP1PointsChange={props.onP1PointsChange}
          onP2PointsChange={props.onP2PointsChange}
        />
      )}
    </div>
  );
}
