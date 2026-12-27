const mockTx = require('./doublesTestKit').createDoublesMockTx();

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    $transaction: jest.fn((cb: any) => cb(mockTx)),
  },
}));

import { prisma } from '@/lib/prisma';
import { PATCH as statePATCH } from '../state/route';
import { POST as arrangementPOST } from '../arrangement/route';
import { makeAuthHeaders } from '@/test-helpers/auth';
import {
  INTRUDER_ID,
  P1_ID,
  P1_PARTNER_ID,
  P2_ID,
  P2_PARTNER_ID,
  baseDoublesMatch,
  makeDoublesReq,
} from './doublesTestKit';

const mockPrisma = prisma as any;
let ANNOTATOR_HEADERS: Record<string, string> = {};

beforeAll(async () => {
  ANNOTATOR_HEADERS = await makeAuthHeaders('user-annotator', 'ANNOTATOR');
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Doubles API — PATCH /state e POST /arrangement', () => {
  describe('PATCH /api/matches/[id]/state (Transição em Duplas)', () => {
    it('rejeita transição para IN_PROGRESS em duplas se doublesSetup estiver ausente', async () => {
      const scheduledMatch = { ...baseDoublesMatch, state: 'SCHEDULED', doublesSetup: null };
      mockPrisma.match.findFirst.mockResolvedValue(scheduledMatch);
      mockPrisma.match.findUnique.mockResolvedValue(scheduledMatch);

      const req = makeDoublesReq('state', 'PATCH', { state: 'IN_PROGRESS' }, ANNOTATOR_HEADERS);
      const res = await statePATCH(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
      expect(res.status).toBe(422);
      const data = await res.json();
      expect(data.error).toBe('DOUBLES_SETUP_REQUIRED');
    });

    it('aceita transição para IN_PROGRESS quando doublesSetup válido é fornecido no body', async () => {
      const scheduledMatch = { ...baseDoublesMatch, state: 'SCHEDULED', doublesSetup: null };
      mockPrisma.match.findFirst.mockResolvedValue(scheduledMatch);
      mockPrisma.match.findUnique.mockResolvedValue(scheduledMatch);
      mockTx.match.update.mockResolvedValue({ ...baseDoublesMatch, state: 'IN_PROGRESS', version: 2 });

      const req = makeDoublesReq('state', 'PATCH', {
        state: 'IN_PROGRESS',
        doublesSetup: {
          serveOrder: { player1: [P1_ID, P1_PARTNER_ID], player2: [P2_ID, P2_PARTNER_ID] },
          receiveDeuce: { player1: P1_ID, player2: P2_ID },
        },
      }, ANNOTATOR_HEADERS);
      const res = await statePATCH(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.state).toBe('IN_PROGRESS');
    });
  });

  describe('POST /api/matches/[id]/arrangement (Formação entre Sets)', () => {
    it('rejeita arrangement com atletas que não pertencem à dupla', async () => {
      mockPrisma.match.findUnique.mockResolvedValue(baseDoublesMatch);
      const req = makeDoublesReq('arrangement', 'POST', {
        version: 1,
        afterSet: 1,
        serveOrder: { player1: [P1_ID, INTRUDER_ID], player2: [P2_ID, P2_PARTNER_ID] },
        receiveDeuce: { player1: P1_ID, player2: P2_ID },
      }, ANNOTATOR_HEADERS);
      const res = await arrangementPOST(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toBe('INVALID_DOUBLES_ARRANGEMENT');
    });

    it('aceita novo arrangement válido e persiste com versão incrementada', async () => {
      mockPrisma.match.findUnique.mockResolvedValue(baseDoublesMatch);
      mockTx.match.update.mockResolvedValue({ ...baseDoublesMatch, version: 2 });
      const req = makeDoublesReq('arrangement', 'POST', {
        version: 1,
        afterSet: 1,
        serveOrder: { player1: [P1_PARTNER_ID, P1_ID], player2: [P2_ID, P2_PARTNER_ID] },
        receiveDeuce: { player1: P1_PARTNER_ID, player2: P2_ID },
      }, ANNOTATOR_HEADERS);
      const res = await arrangementPOST(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.version).toBe(2);
    });

    it('retorna 409 VERSION_CONFLICT se a versão não bater (conflito otimista)', async () => {
      mockPrisma.match.findUnique.mockResolvedValue({ ...baseDoublesMatch, version: 2 });
      mockTx.match.update.mockRejectedValueOnce({ code: 'P2025' });
      const req = makeDoublesReq('arrangement', 'POST', {
        version: 1,
        afterSet: 1,
        serveOrder: { player1: [P1_PARTNER_ID, P1_ID], player2: [P2_ID, P2_PARTNER_ID] },
        receiveDeuce: { player1: P1_ID, player2: P2_ID },
      }, ANNOTATOR_HEADERS);
      const res = await arrangementPOST(req, { params: Promise.resolve({ id: 'match-doubles-1' }) });
      expect(res.status).toBe(409);
      const data = await res.json();
      expect(data.error).toBe('VERSION_CONFLICT');
    });
  });
});
