import { NextRequest } from 'next/server';

export const P1_ID = 'cjs5nqpr7000001l29u6qr9f1';
export const P2_ID = 'cjs5nqpr7000001l29u6qr9f2';
export const P1_PARTNER_ID = 'cjs5nqpr7000001l29u6qr9f3';
export const P2_PARTNER_ID = 'cjs5nqpr7000001l29u6qr9f4';
export const INTRUDER_ID = 'cjs5nqpr7000001l29u6qr9f9';

export const createDoublesMockTx = () => ({
  match: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  pointLog: {
    count: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    aggregate: jest.fn(),
  },
  matchScoreEdit: {
    create: jest.fn(),
  },
});

export const baseDoublesMatch = {
  id: 'match-doubles-1',
  state: 'IN_PROGRESS',
  format: 'BEST_OF_3',
  version: 1,
  matchType: 'DOUBLES',
  player1Id: P1_ID,
  player2Id: P2_ID,
  player1PartnerId: P1_PARTNER_ID,
  player2PartnerId: P2_PARTNER_ID,
  initialServerId: P1_ID,
  player1: { id: P1_ID, name: 'Player 1' },
  player2: { id: P2_ID, name: 'Player 2' },
  player1Partner: { id: P1_PARTNER_ID, name: 'Player 1 Partner' },
  player2Partner: { id: P2_PARTNER_ID, name: 'Player 2 Partner' },
  createdByUserId: 'user-annotator',
  openForAnnotation: false,
  doublesSetup: {
    serveOrder: { player1: [P1_ID, P1_PARTNER_ID], player2: [P2_ID, P2_PARTNER_ID] },
    receiveDeuce: { player1: P1_ID, player2: P2_ID },
    changes: [],
  },
  scoreState: {
    state: {
      sets: [],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 0, player2: 0 },
      startedAt: Date.now(),
      secondServe: false,
      doubles: {
        serveOrder: { player1: [P1_ID, P1_PARTNER_ID], player2: [P2_ID, P2_PARTNER_ID] },
        receiveDeuce: { player1: P1_ID, player2: P2_ID },
        serveIndex: { player1: 0, player2: 0 },
      },
    },
    history: [],
  },
};

export function makeDoublesReq(
  endpoint: string,
  method: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
) {
  return new NextRequest(`http://localhost:3000/api/matches/match-doubles-1/${endpoint}`, {
    method,
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}
