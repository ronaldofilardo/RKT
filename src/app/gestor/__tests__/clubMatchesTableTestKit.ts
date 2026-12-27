export const makeMatch = (
  id: string,
  state: string,
  format = 'BEST_OF_3',
  scoreState?: unknown
) => ({
  id,
  state,
  format,
  createdAt: '2026-10-29T10:00:00Z',
  startedAt: null,
  finishedAt: null,
  createdByUserId: 'u1',
  player1: { id: 'p1', name: 'Ana' },
  player2: { id: 'p2', name: 'Bia' },
  createdByUser: { id: 'u1', name: 'Coach', email: 'c@x.com' },
  scoreState,
});
