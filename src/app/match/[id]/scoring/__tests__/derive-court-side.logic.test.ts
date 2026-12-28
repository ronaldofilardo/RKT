import { deriveCourtSide, flipCourtSide } from '../derive-court-side.logic';

const base = {
  howEnded: null as null | 'ACE' | 'SERVE_FAULT' | 'WINNER' | 'ERRO_FORCADO' | 'ERRO_NAO_FORCADO',
  whereWinner: null as null | 'sacando' | 'devolvendo',
  step: 'how-ended' as 'how-ended' | 'details' | 'select-winner',
  winner: 'player1' as 'player1' | 'player2',
  currentServer: 'player1' as 'player1' | 'player2',
};

describe('deriveCourtSide', () => {
  it('ACE e falta OUT abrem no recebedor; falta NET abre no sacador', () => {
    expect(deriveCourtSide({ ...base, howEnded: 'ACE' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, howEnded: 'SERVE_FAULT', faultType: 'out' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, howEnded: 'SERVE_FAULT', faultType: 'net' })).toBe('server');
  });

  it('WINNER com vencedor conhecido: quadra do perdedor', () => {
    expect(deriveCourtSide({ ...base, howEnded: 'WINNER', step: 'details', winner: 'player1', currentServer: 'player1' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, howEnded: 'WINNER', step: 'details', winner: 'player2', currentServer: 'player1' })).toBe('server');
  });

  it('EF/ENF com vencedor conhecido: quadra do vencedor (erro fora), mesmo com sacando/devolvendo', () => {
    expect(deriveCourtSide({ ...base, howEnded: 'ERRO_NAO_FORCADO', whereWinner: 'sacando', step: 'details', winner: 'player1', currentServer: 'player1' })).toBe('server');
    expect(deriveCourtSide({ ...base, howEnded: 'ERRO_FORCADO', whereWinner: 'devolvendo', step: 'details', winner: 'player2', currentServer: 'player1' })).toBe('receiver');
  });

  it('fallback legado por whereWinner, details genérico e default recebedor', () => {
    expect(deriveCourtSide({ ...base, whereWinner: 'sacando' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, whereWinner: 'devolvendo' })).toBe('server');
    expect(deriveCourtSide({ ...base, step: 'details', winner: 'player1', currentServer: 'player1' })).toBe('receiver');
    expect(deriveCourtSide(base)).toBe('receiver');
  });
});

describe('flipCourtSide', () => {
  it('inverte server ⇄ receiver', () => {
    expect(flipCourtSide('server')).toBe('receiver');
    expect(flipCourtSide('receiver')).toBe('server');
  });
});
