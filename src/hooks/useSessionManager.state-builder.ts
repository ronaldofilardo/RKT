import type { ScoringState, DoublesArrangement } from "@/core/scoring/types";
import type { TennisFormat } from "@/core/scoring/types";
import type { SetEditData } from "@/core/scoring/edit-score-domain";
import { isMatchTiebreakSet, calculateSetsWon } from "./use-session-manager.logic";
import { getMatchFormatRules } from "@/lib/matchConfig";
import { buildNextEmptySet, isLastSetEditFinalized } from "./useSessionManager.state-builder.sets";
import { buildCurrentGame } from "./useSessionManager.state-builder.game";

interface BuildNewStateOptions {
  setResults: SetEditData[];
  server: "player1" | "player2";
  format: TennisFormat;
  partialSet?: SetEditData;
  doubles?: DoublesArrangement;
  startedAt?: number | null;
}

function buildSetScoreItem(
  set: SetEditData,
  idx: number,
  setResults: SetEditData[],
  format: TennisFormat,
): ScoringState["sets"][number] {
  const isMatchTiebreak = isMatchTiebreakSet(idx, setResults, format);
  if (isMatchTiebreak) {
    const tb = set.tiebreakScore ?? { player1: set.p1Games, player2: set.p2Games };
    const p1Won = !set.isPartial && tb.player1 >= 10 && tb.player1 - tb.player2 >= 2;
    const p2Won = !set.isPartial && tb.player2 >= 10 && tb.player2 - tb.player1 >= 2;
    const baseGames = format === "BEST_OF_5" ? set.p1Games : 0;
    return {
      player1: p1Won ? baseGames + 1 : baseGames,
      player2: p2Won ? baseGames + 1 : baseGames,
      isTiebreak: true,
      tiebreakScore: tb,
    };
  }

  return {
    player1: set.p1Games,
    player2: set.p2Games,
    isTiebreak: Boolean(set.isPartial && set.tiebreakScore != null),
    tiebreakScore: set.tiebreakScore ?? null,
  };
}

export function buildNewScoringState(options: BuildNewStateOptions): ScoringState {
  const { setResults, server, format, partialSet } = options;
  
  const setsWon = calculateSetsWon(setResults, format);
  const { setsToWin } = getMatchFormatRules(format);
  const winner =
    setsWon.player1 >= setsToWin
      ? "player1"
      : setsWon.player2 >= setsToWin
        ? "player2"
        : null;
  const isFinished = winner !== null;

  const builtSets = setResults.map((set, idx) =>
    buildSetScoreItem(set, idx, setResults, format),
  );

  // Correção bug do "set atual" (2026-08-13): garantia da invariante
  // "último item do array `sets[]` = set em andamento".
  // O motor (engine.flow.ts onGameWon/completeSet) preserva essa
  // invariante ao vivo ao empurrar um novo set vazio após completar um.
  // Mas `buildNewScoringState` só espe-lhava os `setResults` confirmados
  // no modal; se o usuário confirmou um set finalizado como último item
  // (sem adicionar o próximo), o array ficava com set finalizado ao final,
  // levando `ScoreboardCard.tsx:27` (posicional) e `engine.state.ts:35`
  // (loadState que só copia) a tratar o set finalizado como "atual".
  // Solução: se `!isFinished` E o último setResults é finalizado (não
  // parcial e com vencedor determinável), empurrar novo set vazio.
  if (!isFinished && builtSets.length > 0) {
    const lastIdx = setResults.length - 1;
    const lastEditSet = setResults[lastIdx];
    const lastIsFinalized = isLastSetEditFinalized(lastEditSet, format, setResults, lastIdx);
    if (lastIsFinalized) {
      builtSets.push(buildNextEmptySet(format, setsWon, builtSets.length));
    }
  }

  return {
    sets: builtSets,
    currentGame: buildCurrentGame(setResults, format, partialSet),
    server,
    setsWon,
    isFinished,
    winner,
    startedAt: options.startedAt ?? Date.now(),
    secondServe: false,
    ...(options.doubles ? { doubles: options.doubles } : {}),
  };
}
