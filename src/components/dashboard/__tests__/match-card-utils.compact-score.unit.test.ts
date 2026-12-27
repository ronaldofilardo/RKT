import React from 'react';
import { formatCompactSetScore } from '@/components/dashboard/match-card.logic';

describe('formatCompactSetScore', () => {
  it('retorna games para set normal sem tiebreak', () => {
    expect(
      formatCompactSetScore({ player1: 6, player2: 4 }, 'player1'),
    ).toBe('6');
  });

  it('retorna games com superscript quando tiebreak está em andamento (6x6)', () => {
    const el = formatCompactSetScore(
      { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 3, player2: 2 } },
      'player1',
      false,
    );
    expect(React.isValidElement(el)).toBe(true);
    const element = el as React.ReactElement;
    expect(element.props.children[0]).toBe(6);
    expect(element.props.children[1].props.children).toBe(3);
  });

  it('vencedor do tiebreak resolvido mostra so games (sem elemento)', () => {
    const result = formatCompactSetScore(
      { player1: 7, player2: 6, isTiebreak: true, tiebreakScore: { player1: 7, player2: 3 } },
      'player1',
    );
    expect(result).toBe('7');
  });

  it('perdedor do tiebreak resolvido mostra games com superscript', () => {
    const el = formatCompactSetScore(
      { player1: 7, player2: 6, isTiebreak: true, tiebreakScore: { player1: 7, player2: 3 } },
      'player2',
    );
    expect(React.isValidElement(el)).toBe(true);
    const element = el as React.ReactElement;
    expect(element.props.children[0]).toBe(6);
    expect(element.props.children[1].props.children).toBe(3);
  });

  it('Match Tiebreak decisivo retorna apenas o placar do TB (string, sem sobrescrito)', () => {
    const result = formatCompactSetScore(
      { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 10, player2: 8 } },
      'player1',
      true,
    );
    expect(result).toBe('10');
  });

  it('retorna apenas pontos do próprio jogador quando é decisive match tiebreak e perde', () => {
    expect(
      formatCompactSetScore(
        { player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 8, player2: 10 } },
        'player1',
        true,
      ),
    ).toBe('8');
  });

  it('retorna games com superscript com default false para isDecisiveMatchTiebreak', () => {
    const el = formatCompactSetScore(
      { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 4 } },
      'player1',
    );
    expect(React.isValidElement(el)).toBe(true);
    const element = el as React.ReactElement;
    expect(element.props.children[0]).toBe(6);
    expect(element.props.children[1].props.children).toBe(5);
  });

  it('retorna "0" para set vazio sem tiebreak', () => {
    expect(formatCompactSetScore({ player1: 0, player2: 0 }, 'player1')).toBe('0');
  });
});
