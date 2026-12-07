import { NextRequest } from 'next/server';

const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    matchAnnotationSession: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
  },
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

function makeReq(user = 'owner-1') {
  return new NextRequest('http://localhost/api/matches/match-1/sessions/sess-1/renew', {
    method: 'POST',
    headers: { 'x-test-user': user },
  });
}

describe('POST /api/matches/[id]/sessions/[sessionId]/renew — anti-IDOR', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdate.mockResolvedValue({ id: 'sess-1' });
  });

  it('retorna 404 quando session.matchId diverge do matchId da rota', async () => {
    mockFindUnique.mockResolvedValue({ id: 'sess-1', matchId: 'other-match', annotatorUserId: 'owner-1', isActive: true });
    const res = await POST(makeReq('owner-1'), { params: Promise.resolve({ id: 'match-1', sessionId: 'sess-1' }) });
    expect(res.status).toBe(404);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('retorna 403 quando outro anotador tenta renovar a sessão', async () => {
    mockFindUnique.mockResolvedValue({ id: 'sess-1', matchId: 'match-1', annotatorUserId: 'owner-1', isActive: true });
    const res = await POST(makeReq('intruder-1'), { params: Promise.resolve({ id: 'match-1', sessionId: 'sess-1' }) });
    expect(res.status).toBe(403);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('retorna 409 quando a sessão está inativa', async () => {
    mockFindUnique.mockResolvedValue({ id: 'sess-1', matchId: 'match-1', annotatorUserId: 'owner-1', isActive: false });
    const res = await POST(makeReq('owner-1'), { params: Promise.resolve({ id: 'match-1', sessionId: 'sess-1' }) });
    expect(res.status).toBe(409);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('renova (204) sessão ativa pertencente ao dono e à partida', async () => {
    mockFindUnique.mockResolvedValue({ id: 'sess-1', matchId: 'match-1', annotatorUserId: 'owner-1', isActive: true });
    const res = await POST(makeReq('owner-1'), { params: Promise.resolve({ id: 'match-1', sessionId: 'sess-1' }) });
    expect(res.status).toBe(204);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
  });
});
