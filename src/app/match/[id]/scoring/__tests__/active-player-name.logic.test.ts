import { resolveActivePlayerName } from '../active-player-name.logic';
import type { ScoringPageState } from '../use-scoring-page-chrome';

const doublesMatch = {
  player1: { id: 'p1', name: 'Ana' },
  player1Partner: { id: 'p1b', name: 'Bia' },
  player2: { id: 'p2', name: 'Caio' },
  player2Partner: { id: 'p2b', name: 'Davi' },
} as NonNullable<ScoringPageState['match']>;

describe('resolveActivePlayerName', () => {
  it('resolve parceiros de duplas pelo id ativo', () => {
    expect(resolveActivePlayerName(doublesMatch, 'p1b', 'Ana')).toBe('Bia');
    expect(resolveActivePlayerName(doublesMatch, 'p2b', 'Caio')).toBe('Davi');
  });

  it('retorna fallback quando id está ausente ou não encontrado', () => {
    expect(resolveActivePlayerName(doublesMatch, null, 'Ana')).toBe('Ana');
    expect(resolveActivePlayerName(doublesMatch, 'unknown', 'Caio')).toBe('Caio');
  });
});
