import { NextRequest } from 'next/server';

const mockGetMatchAccess = jest.fn();
const mockGetSessionWithMatch = jest.fn();
const mockCreateEndorsement = jest.fn();

jest.mock('@/services/match-access-service', () => ({
  getMatchAccess: (...args: unknown[]) => mockGetMatchAccess(...args),
}));
jest.mock('@/services/sessionService', () => ({
  getSessionWithMatch: (...args: unknown[]) => mockGetSessionWithMatch(...args),
  createEndorsement: (...args: unknown[]) => mockCreateEndorsement(...args),
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(async (req: NextRequest, _perm: unknown, _res: unknown, handler: (ctx: unknown) => Promise<Response>) => {
    const userId = req.headers.get('x-test-user') ?? 'coach-1';
    return handler({
      user: { id: userId, role: 'ANNOTATOR' },
      actor: { userId, isActive: true, canOperate: true, memberships: [{ ctId: 'ct-1', kind: 'GESTOR', status: 'ACTIVE' }], athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [] },
    });
  }),
}));

import { POST } from '../route';

const params = Promise.resolve({ id: 'match-1', sessionId: 'sess-1' });

function makeReq(user = 'coach-1') {
  return new NextRequest('http://localhost/api/matches/match-1/sessions/sess-1/endorse', {
    method: 'POST',
    headers: { 'x-test-user': user },
  });
}

describe('POST /api/matches/[id]/sessions/[sessionId]/endorse — anti-IDOR e P2002', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionWithMatch.mockResolvedValue({ id: 'sess-1', matchId: 'match-1', annotatorUserId: 'annotator-1', isActive: false });
  });

  it('bloqueia (403) usuário sem permissão de leitura na partida', async () => {
    mockGetMatchAccess.mockResolvedValue({ createdByUserId: 'annotator-1', ctId: 'ct-other', isTemplate: false, isOfficialClubAnnotation: false, annotatorUserIds: [], participantPlayerIds: [], participantCtIds: [] });
    const res = await POST(makeReq('intruder-1'), { params });
    expect(res.status).toBe(403);
    expect(mockCreateEndorsement).not.toHaveBeenCalled();
  });

  it('permite (201) gestor do mesmo CT endossar sessão inativa', async () => {
    mockGetMatchAccess.mockResolvedValue({ createdByUserId: 'annotator-1', ctId: 'ct-1', isTemplate: false, isOfficialClubAnnotation: false, annotatorUserIds: [], participantPlayerIds: [], participantCtIds: [] });
    mockCreateEndorsement.mockResolvedValue({ id: 'end-1' });
    const res = await POST(makeReq('coach-1'), { params });
    expect(res.status).toBe(201);
  });

  it('retorna 409 ALREADY_ENDORSED em violação de unicidade P2002', async () => {
    mockGetMatchAccess.mockResolvedValue({ createdByUserId: 'annotator-1', ctId: 'ct-1', isTemplate: false, isOfficialClubAnnotation: false, annotatorUserIds: [], participantPlayerIds: [], participantCtIds: [] });
    mockCreateEndorsement.mockRejectedValue({ code: 'P2002' });
    const res = await POST(makeReq('coach-1'), { params });
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toBe('ALREADY_ENDORSED');
  });
});
