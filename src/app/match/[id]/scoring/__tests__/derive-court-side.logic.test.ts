import { deriveCourtSide, flipCourtSide } from '../derive-court-side.logic';

const base = {
  howEnded: null as null | 'ACE' | 'SERVE_FAULT' | 'WINNER',
  whereWinner: null as null | 'sacando' | 'devolvendo',
  step: 'how-ended' as 'how-ended' | 'details' | 'select-winner',
  winner: 'player1' as 'player1' | 'player2',
  currentServer: 'player1' as 'player1' | 'player2',
};

describe('deriveCourtSide', () => {
  it('ACE e falta de saque: sempre o lado do recebedor', () => {
    expect(deriveCourtSide({ ...base, howEnded: 'ACE' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, howEnded: 'SERVE_FAULT' })).toBe('receiver');
  });

  it('vencedor sacando ⇒ recebedor; vencedor devolvendo ⇒ sacador', () => {
    expect(deriveCourtSide({ ...base, whereWinner: 'sacando' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, whereWinner: 'devolvendo' })).toBe('server');
  });

  it('com vencedor escolhido (details): lado do perdedor', () => {
    expect(deriveCourtSide({ ...base, step: 'details', winner: 'player1', currentServer: 'player1' })).toBe('receiver');
    expect(deriveCourtSide({ ...base, step: 'details', winner: 'player2', currentServer: 'player1' })).toBe('server');
  });

  it('antes de "como terminou": default recebedor (não bloqueia o clique)', () => {
    expect(deriveCourtSide(base)).toBe('receiver');
  });
});

describe('flipCourtSide', () => {
  it('inverte server ⇄ receiver', () => {
    expect(flipCourtSide('server')).toBe('receiver');
    expect(flipCourtSide('receiver')).toBe('server');
  });
});
