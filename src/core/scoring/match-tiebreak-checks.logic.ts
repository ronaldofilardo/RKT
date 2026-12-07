import type { ScoringEngineConfig, ScoringState } from './types';

const DECISIVE_3RD_MT_FORMATS = new Set([
  'BEST_OF_3_MATCH_TB',
  'SHORT_SET_2V2_NO_AD',
  'BEST_OF_3_NO_AD',
]);

export function shouldStartMatchTiebreak(state: ScoringState, config: ScoringEngineConfig): boolean {
  const { player1, player2 } = state.setsWon;
  if (DECISIVE_3RD_MT_FORMATS.has(config.format)) {
    return player1 === 1 && player2 === 1 && state.sets.length === 2;
  }
  if (config.format === 'BEST_OF_5_MATCH_TB') {
    return player1 === 2 && player2 === 2 && state.sets.length === 4;
  }
  return false;
}

function countSetsBeforeLast(sets: ScoringState['sets']) {
  const previousSets = sets.slice(0, -1);
  return {
    p1Sets: previousSets.filter(s => s.player1 > s.player2).length,
    p2Sets: previousSets.filter(s => s.player2 > s.player1).length,
  };
}

export function isMatchTiebreakActive(state: ScoringState, config: ScoringEngineConfig): boolean {
  const format = config.format;
  if (format === 'MATCH_TB_10') return true;

  const currentSetNum = state.sets.length;
  const { p1Sets, p2Sets } = countSetsBeforeLast(state.sets);

  if (format === 'BEST_OF_5' && currentSetNum === 5 && p1Sets === 2 && p2Sets === 2) {
    return state.sets[4]?.isTiebreak === true;
  }
  if (format === 'BEST_OF_5_MATCH_TB' && currentSetNum === 5) {
    return p1Sets === 2 && p2Sets === 2;
  }
  if (DECISIVE_3RD_MT_FORMATS.has(format) && currentSetNum === 3) {
    return p1Sets === 1 && p2Sets === 1;
  }
  return false;
}
