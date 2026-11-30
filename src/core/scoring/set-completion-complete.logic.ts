import type { ScoringEngineConfig, ScoringState, SetScore } from './types';
import { createEmptyGame } from './engine.state';
import { getSetsToWin, getInitialGames, createEmptySetForFormat } from './format-rules';
import { DECISIVE_MATCH_TB_FORMATS, getMatchWinner, createMatchTiebreakSet, isMatchTiebreakSet } from './set-completion-rules.logic';

export function completeSet(
  setWinner: 'player1' | 'player2',
  _finalSet: SetScore,
  newSets: SetScore[],
  newServer: 'player1' | 'player2',
  state: ScoringState,
  config: ScoringEngineConfig,
): ScoringState {
  const setsWon = {
    ...state.setsWon,
    [setWinner]: state.setsWon[setWinner] + 1,
  };

  const setsToWin = getSetsToWin(config);
  const matchWinner = getMatchWinner(setsWon, setsToWin);

  state.sets = newSets;
  state.setsWon = setsWon;
  state.server = newServer;

  if (matchWinner) {
    state.isFinished = true;
    state.winner = matchWinner;
    state.currentGame = createEmptyGame();
    return state;
  }

  const isDecisiveMatchTbFormat = DECISIVE_MATCH_TB_FORMATS.has(config.format);
  const setsPlayed = setsWon.player1 + setsWon.player2;
  const shouldStartMatchTiebreak = isDecisiveMatchTbFormat && isMatchTiebreakSet(config.format, setsPlayed + 1);

  if (shouldStartMatchTiebreak) {
    newSets.push(createMatchTiebreakSet());
  } else if (getInitialGames(config.format) > 0) {
    newSets.push(createEmptySetForFormat(config.format));
  }

  state.currentGame = createEmptyGame();
  return state;
}

export function completeSetWithTiebreak(
  setWinner: 'player1' | 'player2',
  tbScore: { player1: number; player2: number },
  newServer: 'player1' | 'player2',
  state: ScoringState,
  config: ScoringEngineConfig,
): ScoringState {
  const currentSetIndex = state.sets.length - 1;
  const currentSet = state.sets[currentSetIndex];
  const newSet: SetScore = {
    ...currentSet,
    player1: setWinner === 'player1' ? currentSet.player1 + 1 : currentSet.player1,
    player2: setWinner === 'player2' ? currentSet.player2 + 1 : currentSet.player2,
    isTiebreak: false,
    tiebreakScore: tbScore,
  };
  const newSets = [...state.sets];
  newSets[currentSetIndex] = newSet;
  return completeSet(setWinner, newSet, newSets, newServer, state, config);
}
