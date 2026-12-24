import type { NewMatchState } from './useNewMatchState';

function validateDoublesPlayers(state: NewMatchState): string[] {
  const missing: string[] = [];
  if (!state.selectedP1) missing.push('Jogador 1 (Dupla 1)');
  if (!state.selectedP1Partner) missing.push('Parceiro 1 (Dupla 1)');
  if (!state.selectedP2) missing.push('Jogador 2 (Dupla 2)');
  if (!state.selectedP2Partner) missing.push('Parceiro 2 (Dupla 2)');
  if (missing.length === 0) {
    const unique = new Set([state.selectedP1!.id, state.selectedP1Partner!.id, state.selectedP2!.id, state.selectedP2Partner!.id]);
    if (unique.size < 4) missing.push('Os 4 jogadores devem ser atletas diferentes');
  }
  return missing;
}

function validateSinglesPlayers(state: NewMatchState): string[] {
  const missing: string[] = [];
  if (!state.selectedP1) missing.push('Jogador 1');
  if (!state.selectedP2) missing.push('Jogador 2');
  if (state.selectedP1 && state.selectedP2 && state.selectedP1.id === state.selectedP2.id) {
    missing.push('Jogador 1 e Jogador 2 devem ser diferentes');
  }
  return missing;
}

export function getMissingFields(state: NewMatchState): string[] {
  const missing: string[] = [];
  if (!state.sportType) missing.push('Esporte');
  if (!state.format) missing.push('Modo de Jogo');
  if (state.sportType === 'TENNIS' && !state.courtType) missing.push('Tipo de Quadra');
  return [
    ...missing,
    ...(state.matchType === 'DOUBLES' ? validateDoublesPlayers(state) : validateSinglesPlayers(state)),
  ];
}
