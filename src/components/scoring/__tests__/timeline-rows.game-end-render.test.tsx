/**
 * @jest-environment jsdom
 */
import { screen } from '@testing-library/react';
import { makeTimelinePoint, renderSetGroup } from './timelineRowsGameEndTestKit';

describe('SetGroup — exibição do placar final após finalizar o game', () => {
  it('renderiza linha de término de game com placar final e detalhes', () => {
    const p1 = makeTimelinePoint({ pointNumber: 1, gameScore: { player1: 0, player2: 0 }, gamesScore: { player1: 0, player2: 0 } });
    const p2 = makeTimelinePoint({ pointNumber: 2, gameScore: { player1: 1, player2: 0 }, gamesScore: { player1: 0, player2: 0 } });
    const p3 = makeTimelinePoint({ pointNumber: 3, gameScore: { player1: 2, player2: 0 }, gamesScore: { player1: 0, player2: 0 } });
    const p4 = makeTimelinePoint({
      pointNumber: 4,
      gameScore: { player1: 3, player2: 0 },
      gamesScore: { player1: 0, player2: 0 },
      winner: 'PLAYER_1',
      server: 'player1',
    });
    const p5 = makeTimelinePoint({ pointNumber: 5, gameScore: { player1: 0, player2: 0 }, gamesScore: { player1: 1, player2: 0 } });

    renderSetGroup([p1, p2, p3, p4, p5]);

    const gameEndRow = screen.getByTestId('game-end-1-4');
    expect(gameEndRow).toBeInTheDocument();
    expect(gameEndRow.textContent).toContain('Fim do Game');
    expect(gameEndRow.textContent).toContain('1x0');
    expect(gameEndRow.textContent).toContain('Carlos Alcaraz');
    expect(gameEndRow.textContent).toContain('Confirmou o saque');
  });

  it('renderiza quebra de saque na linha de fim de game quando aplicável', () => {
    const p1 = makeTimelinePoint({
      pointNumber: 4,
      server: 'player1',
      winner: 'PLAYER_2',
      gameScore: { player1: 0, player2: 3 },
      gamesScore: { player1: 0, player2: 0 },
    });
    const p2 = makeTimelinePoint({
      pointNumber: 5,
      server: 'player2',
      winner: 'PLAYER_2',
      gameScore: { player1: 0, player2: 0 },
      gamesScore: { player1: 0, player2: 1 },
    });

    renderSetGroup([p1, p2]);

    const gameEndRow = screen.getByTestId('game-end-1-4');
    expect(gameEndRow.textContent).toContain('Quebra de saque');
    expect(gameEndRow.textContent).toContain('0x1');
    expect(gameEndRow.textContent).toContain('Jannik Sinner');
  });

  it('na entrada do tiebreak separa "Fim do Game" do banner "Tie-break" com o placar 9x9', () => {
    const lastGamePoint = makeTimelinePoint({
      pointNumber: 9,
      server: 'player1',
      winner: 'PLAYER_2',
      gameScore: { player1: 2, player2: 3 },
      gamesScore: { player1: 9, player2: 8 },
    });
    const firstTiebreakPoint = makeTimelinePoint({
      pointNumber: 10,
      isTiebreak: true,
      type: 'ACE',
      gameScore: { player1: 0, player2: 0 },
      gamesScore: { player1: 9, player2: 9 },
    });

    renderSetGroup([lastGamePoint, firstTiebreakPoint]);

    const gameEndRows = screen.getAllByTestId('game-end-1-9');
    expect(gameEndRows).toHaveLength(1);
    const gameEndRow = gameEndRows[0];
    expect(gameEndRow.textContent).toContain('Fim do Game');
    expect(gameEndRow.textContent).not.toContain('Início do Tie break');
    expect(gameEndRow.textContent).toContain('9x9');
    expect(gameEndRow.textContent).not.toContain('9x8');
    expect(gameEndRow.textContent).toContain('Jannik Sinner');
    expect(gameEndRow.textContent).toContain('Quebra de saque');

    const bannerLabel = screen.getByText(/Tie-break/);
    const bannerRow = bannerLabel.closest('tr');
    expect(bannerRow).not.toBeNull();
    expect(bannerRow).not.toBe(gameEndRow);
    expect(bannerRow?.textContent).toContain('Tie-break');
    expect(bannerRow?.textContent).toContain('9x9 games');
  });
});
