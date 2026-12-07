/** @jest-environment jsdom */
import React from 'react';
import { render } from '@testing-library/react';
import type { TimelinePoint } from '@/core/scoring/types';
import { TimelineTable } from '../timeline-table';
import { getGameEndInfo, isSetDecidingPoint } from '../timeline-game-end';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1, winner: 'PLAYER_1', type: 'WINNER', server: 'player1',
    isFirstServe: true, isSecondServe: false,
    gameScore: { player1: 0, player2: 0 }, gamesScore: { player1: 0, player2: 0 },
    setNumber: 1, isBreakPoint: false, isGameBall: false, isSetBall: false,
    rallyLength: 3, rallyDetails: null, pointDetails: {} as any,
    ...overrides,
  };
}

describe('Onda 2 Fatia 2 — Alinhamento 24/25 colunas e timeline-game-end', () => {
  it('mantém 25 células no MT decisivo de BEST_OF_3_MATCH_TB alinhado ao cabeçalho de 25 colunas', () => {
    const points = [
      makePoint({ setNumber: 1, pointNumber: 1, gamesScore: { player1: 6, player2: 4 } }),
      makePoint({ setNumber: 3, pointNumber: 2, isTiebreak: true, gameScore: { player1: 1, player2: 0 } }),
    ];
    const grouped = [{ setNumber: 1, points: [points[0]] }, { setNumber: 3, points: [points[1]] }];
    const { container } = render(
      <TimelineTable groupedBySet={grouped} points={points} hasActiveFilters={false} filteredCount={2} matchId="m1" player1Name="Ana" player2Name="Bia" format="BEST_OF_3_MATCH_TB" />,
    );
    const headerCols = Array.from(container.querySelectorAll('thead tr:first-child th')).reduce((sum, th) => sum + Number(th.getAttribute('colspan') ?? 1), 0);
    const rows = Array.from(container.querySelectorAll('tbody tr'));
    const mtRow = rows[rows.length - 1];
    expect(headerCols).toBe(25);
    expect(mtRow.querySelectorAll('td')).toHaveLength(25);
  });

  it('mantém 24 colunas em MATCH_TB_10 incluindo FinalResultRow', () => {
    const points = [makePoint({ setNumber: 1, pointNumber: 1, isTiebreak: true, gameScore: { player1: 10, player2: 8 } })];
    const { container } = render(
      <TimelineTable groupedBySet={[{ setNumber: 1, points }]} points={points} hasActiveFilters={false} filteredCount={1} matchId="m1" player1Name="Ana" player2Name="Bia" format="MATCH_TB_10" showFinalResult scoreState={{ sets: [{ player1: 1, player2: 0, isTiebreak: true, tiebreakScore: { player1: 10, player2: 8 } }] }} />,
    );
    const headerCols = Array.from(container.querySelectorAll('thead tr:first-child th')).reduce((sum, th) => sum + Number(th.getAttribute('colspan') ?? 1), 0);
    const finalCells = Array.from(container.querySelectorAll('tbody tr:last-child td'));
    const totalColSpan = finalCells.reduce((sum, td) => sum + Number(td.getAttribute('colspan') ?? 1), 0);
    expect(headerCols).toBe(24);
    expect(totalColSpan).toBe(24);
  });

  it('reconhece ponto decisivo No-Ad (3-3 + isGameBall) e suprime gameEnd em segmentBreak', () => {
    const noAdDeciding = makePoint({ gameScore: { player1: 3, player2: 3 }, gamesScore: { player1: 5, player2: 4 }, isGameBall: true, isSetBall: true });
    expect(isSetDecidingPoint(noAdDeciding)).toBe(true);

    const beforeEdit = makePoint({ pointNumber: 1, gamesScore: { player1: 1, player2: 0 } });
    const afterEdit = makePoint({ pointNumber: 2, gamesScore: { player1: 3, player2: 1 }, segmentBreak: { editedAt: '2026-01-01', previousLabel: '1/0', newLabel: '3/1' } });
    expect(getGameEndInfo(beforeEdit, afterEdit, false)).toBeNull();
  });
});
