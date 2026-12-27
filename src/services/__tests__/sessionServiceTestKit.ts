export function createMockTx() {
  return {
    matchAnnotationSession: {
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      findMany: jest.fn(),
    },
  };
}

export function createPrismaMockFactory() {
  const tx = createMockTx();
  return {
    prisma: {
      $transaction: jest.fn((fn: any) => fn(tx)),
      matchAnnotationSession: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        findFirst: jest.fn(),
      },
      annotationEndorsement: {
        create: jest.fn(),
      },
      match: {
        findUnique: jest.fn(),
      },
    },
  };
}

export function makeSuspendedSession(
  id: string,
  matchId: string,
  matchState: string,
  player1Id: string,
  player2Id: string
) {
  return {
    id,
    annotatorUserId: 'user-1',
    status: 'ABANDONED',
    isActive: false,
    matchStateSnapshot: '{"sets":[]}',
    match: {
      id: matchId,
      state: matchState,
      player1: { id: player1Id, name: player1Id.toUpperCase() },
      player2: { id: player2Id, name: player2Id.toUpperCase() },
    },
  };
}
