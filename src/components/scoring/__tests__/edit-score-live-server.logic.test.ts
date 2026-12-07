import { computeLiveEditServer } from '../edit-score-live-server.logic';

describe('computeLiveEditServer', () => {
  it.each([
    { p1Val: 0, p2Val: 0, expected: 'player1' },
    { p1Val: 1, p2Val: 0, expected: 'player2' },
    { p1Val: 1, p2Val: 1, expected: 'player1' },
  ])('simples alterna sacador em $p1Val-$p2Val → $expected', ({ p1Val, p2Val, expected }) => {
    const res = computeLiveEditServer({
      currentServer: 'player1',
      initialServer: 'player1',
      matchFormat: 'BEST_OF_3',
      completedSets: [],
      p1Val,
      p2Val,
      tiebreakP1Num: 0,
      tiebreakP2Num: 0,
      isMatchTiebreakSet: false,
    });
    expect(res.liveServer).toBe(expected);
  });

  it.each([
    { tb1: 0, tb2: 0, expected: 'player1' },
    { tb1: 1, tb2: 0, expected: 'player2' },
    { tb1: 2, tb2: 1, expected: 'player1' },
  ])('tiebreak 6-6 alterna sacador em $tb1-$tb2 → $expected', ({ tb1, tb2, expected }) => {
    const res = computeLiveEditServer({
      currentServer: 'player1',
      initialServer: 'player1',
      matchFormat: 'BEST_OF_3',
      completedSets: [],
      p1Val: 6,
      p2Val: 6,
      tiebreakP1Num: tb1,
      tiebreakP2Num: tb2,
      isMatchTiebreakSet: false,
    });
    expect(res.liveServer).toBe(expected);
  });

  it('match tiebreak alterna conforme regra ITF 1-2-2', () => {
    const res = computeLiveEditServer({
      currentServer: 'player1',
      initialServer: 'player1',
      matchFormat: 'BEST_OF_3_MATCH_TB',
      completedSets: [
        { p1Games: 6, p2Games: 4, isPartial: false },
        { p1Games: 4, p2Games: 6, isPartial: false },
      ],
      p1Val: 1,
      p2Val: 0,
      tiebreakP1Num: 1,
      tiebreakP2Num: 0,
      isMatchTiebreakSet: true,
    });
    expect(res.liveServer).toBe('player2');
  });

  it.each([
    { p1Val: 0, p2Val: 0, expectedSide: 'player1', expectedId: 'a1' },
    { p1Val: 1, p2Val: 0, expectedSide: 'player2', expectedId: 'b1' },
    { p1Val: 1, p2Val: 1, expectedSide: 'player1', expectedId: 'a2' },
    { p1Val: 2, p2Val: 1, expectedSide: 'player2', expectedId: 'b2' },
    { p1Val: 2, p2Val: 2, expectedSide: 'player1', expectedId: 'a1' },
  ])('duplas segue rotação A1→B1→A2→B2 em $p1Val-$p2Val', ({ p1Val, p2Val, expectedSide, expectedId }) => {
    const res = computeLiveEditServer({
      currentServer: 'player1',
      initialServer: 'player1',
      matchFormat: 'BEST_OF_3',
      completedSets: [],
      p1Val,
      p2Val,
      tiebreakP1Num: 0,
      tiebreakP2Num: 0,
      isMatchTiebreakSet: false,
      baselineGames: { player1: 0, player2: 0 },
      doubles: {
        serveOrder: { player1: ['a1', 'a2'], player2: ['b1', 'b2'] },
        serveIndex: { player1: 0, player2: 0 },
      },
    });
    expect(res.liveServer).toBe(expectedSide);
    expect(res.liveServerId).toBe(expectedId);
  });
});
