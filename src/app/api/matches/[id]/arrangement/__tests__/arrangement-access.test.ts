import { NextRequest } from 'next/server';

const mockMatchFindFirst = jest.fn();
const mockGetMatchAccess = jest.fn();
const mockUpdateArrangementTransaction = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: { findFirst: (...args: unknown[]) => mockMatchFindFirst(...args) },
  },
}));
jest.mock('@/services/match-access-service', () => ({
  getMatchAccess: (...args: unknown[]) => mockGetMatchAccess(...args),
}));
jest.mock('@/services/ct-billing-guard', () => ({
  assertCtWritable: jest.fn().mockResolvedValue(null),
}));
jest.mock('../arrangement-transaction.logic', () => ({
  updateArrangementTransaction: (...args: unknown[]) => mockUpdateArrangementTransaction(...args),
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(async (req: NextRequest, _perm: unknown, _res: unknown, handler: (ctx: unknown) => Promise<Response>) => {
    const userId = req.headers.get('x-test-user') ?? 'owner-1';
    return handler({
      user: { id: userId, role: 'ANNOTATOR' },
      actor: { userId, isActive: true, canOperate: true, memberships: [], athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [] },
    });
  }),
}));

import { POST } from '../route';

const baseMatch = {
  id: 'match-1', state: 'IN_PROGRESS', matchType: 'DOUBLES', ctId: null,
  createdByUserId: 'owner-1', isTemplate: false, isPublicTemplate: false,
  player1Id: 'p1', player1PartnerId: 'p1b', player2Id: 'p2', player2PartnerId: 'p2b',
  player1: { id: 'p1' }, player1Partner: { id: 'p1b' }, player2: { id: 'p2' }, player2Partner: { id: 'p2b' },
  scoreState: { state: { doubles: { serveIndex: { player1: 1, player2: 0 } } }, history: [] },
};

const baseBody = {
  afterSet: 0, version: 1,
  serveOrder: { player1: ['p1', 'p1b'], player2: ['p2', 'p2b'] },
  receiveDeuce: { player1: 'p1', player2: 'p2' },
};

function makeReq(body: Record<string, unknown>, user = 'owner-1') {
  return new NextRequest('http://localhost/api/matches/match-1/arrangement', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-test-user': user },
    body: JSON.stringify(body),
  });
}

describe('POST /api/matches/[id]/arrangement — serveIndex & anti-IDOR', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMatchFindFirst.mockResolvedValue(baseMatch);
    mockGetMatchAccess.mockResolvedValue({ createdByUserId: 'owner-1', ctId: null, isTemplate: false, isOfficialClubAnnotation: false, annotatorUserIds: [], participantPlayerIds: ['p1', 'p2', 'p1b', 'p2b'], participantCtIds: [] });
    mockUpdateArrangementTransaction.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
  });

  it('preserva serveIndex explícito enviado pelo cliente', async () => {
    const res = await POST(makeReq({ ...baseBody, serveIndex: { player1: 1, player2: 1 } }), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);
    expect(mockUpdateArrangementTransaction).toHaveBeenCalledWith('match-1', baseMatch, expect.anything(), expect.objectContaining({ serveIndex: { player1: 1, player2: 1 } }));
  });

  it('preserva serveIndex do scoreState envelopado quando omitido no body', async () => {
    const res = await POST(makeReq(baseBody), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(200);
    expect(mockUpdateArrangementTransaction).toHaveBeenCalledWith('match-1', baseMatch, expect.anything(), expect.objectContaining({ serveIndex: { player1: 1, player2: 0 } }));
  });

  it('bloqueia (403) outro usuário tentando alterar arranjo alheio', async () => {
    const res = await POST(makeReq(baseBody, 'intruder-1'), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
    expect(mockUpdateArrangementTransaction).not.toHaveBeenCalled();
  });

  it('bloqueia (403) alteração de arranjo em cartaz/template', async () => {
    mockMatchFindFirst.mockResolvedValue({ ...baseMatch, isPublicTemplate: true });
    const res = await POST(makeReq(baseBody), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(403);
  });

  it('bloqueia (409) alteração de arranjo em partida FINISHED', async () => {
    mockMatchFindFirst.mockResolvedValue({ ...baseMatch, state: 'FINISHED' });
    const res = await POST(makeReq(baseBody), { params: Promise.resolve({ id: 'match-1' }) });
    expect(res.status).toBe(409);
  });
});
