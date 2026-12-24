import { NextRequest } from 'next/server';

const mockPlayerCtFindFirst = jest.fn();
const mockCoachLinkFindFirst = jest.fn();

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    playerCT: { findFirst: (...args: unknown[]) => mockPlayerCtFindFirst(...args) },
    coachAthleteLink: { findFirst: (...args: unknown[]) => mockCoachLinkFindFirst(...args) },
  },
}));

jest.mock('@/services/playerService', () => ({
  getPlayerById: jest.fn(),
  updatePlayer: jest.fn(),
  deletePlayer: jest.fn(),
  countPlayerActiveMatches: jest.fn(),
}));

jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

import { GET } from '@/app/api/players/[id]/route';
import { getPlayerById } from '@/services/playerService';
import { getActor } from '@/services/accessService';
import { makeAuthHeadersSync } from '@/test-helpers/auth';

const mockGetPlayer = getPlayerById as jest.MockedFunction<typeof getPlayerById>;
const mockGetActor = getActor as jest.MockedFunction<typeof getActor>;

const baseActor = (overrides: Record<string, unknown> = {}) => ({
  userId: 'attacker-1',
  isActive: true,
  canOperate: true,
  memberships: [],
  athletePlayerId: null,
  athleteCtIds: [],
  guardianOfPlayerIds: [],
  followedPlayerIds: [],
  ...overrides,
});

const getReq = (id = 'victim-player', userId = 'attacker-1') =>
  new NextRequest(`http://localhost:3000/api/players/${id}`, {
    method: 'GET',
    headers: makeAuthHeadersSync(userId, 'ANNOTATOR'),
  });

describe('GET /api/players/[id] anti-IDOR', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPlayerCtFindFirst.mockResolvedValue(null);
    mockCoachLinkFindFirst.mockResolvedValue(null);
    mockGetActor.mockResolvedValue(baseActor() as any);
  });

  it('bloqueia com 403 acesso cross-tenant a menor sem vínculo', async () => {
    mockGetPlayer.mockResolvedValue({
      id: 'victim-player', name: 'Menor Privado', userId: 'u-minor', birthDate: new Date('2015-05-10'), poolVisible: false,
    } as any);
    const res = await GET(getReq(), { params: Promise.resolve({ id: 'victim-player' }) });
    expect(res.status).toBe(403);
  });

  it('bloqueia com 403 acesso a menor mesmo com poolVisible=true', async () => {
    mockGetPlayer.mockResolvedValue({
      id: 'victim-player', name: 'Menor Pool', userId: 'u-minor', birthDate: new Date('2014-01-01'), poolVisible: true,
    } as any);
    const res = await GET(getReq(), { params: Promise.resolve({ id: 'victim-player' }) });
    expect(res.status).toBe(403);
  });

  it('retorna projeção pública sem PII para adulto com poolVisible=true', async () => {
    mockGetPlayer.mockResolvedValue({
      id: 'adult-pool', name: 'Nome Privado', nickname: 'aceking', userId: 'u-adult',
      birthDate: new Date('1990-01-01'), club: 'CT A', poolVisible: true, ranking: 10,
    } as any);
    const res = await GET(getReq('adult-pool'), { params: Promise.resolve({ id: 'adult-pool' }) });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.nickname).toBe('aceking');
    expect(body.name).toBeUndefined();
    expect(body.birthDate).toBeUndefined();
    expect(body.userId).toBeUndefined();
  });

  it('permite leitura completa para gestor do mesmo CT ativo', async () => {
    mockGetActor.mockResolvedValue(baseActor({
      userId: 'gestor-1',
      memberships: [{ kind: 'GESTOR', status: 'ACTIVE', ctId: 'ct-1', preset: null }],
    }) as any);
    mockPlayerCtFindFirst.mockResolvedValue({ id: 'pct-1' });
    mockGetPlayer.mockResolvedValue({ id: 'p-ct1', name: 'Atleta CT1', userId: 'u-p1', birthDate: new Date('2012-01-01') } as any);
    const res = await GET(getReq('p-ct1', 'gestor-1'), { params: Promise.resolve({ id: 'p-ct1' }) });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.name).toBe('Atleta CT1');
  });

  it('permite leitura completa para responsável legal ativo', async () => {
    mockGetActor.mockResolvedValue(baseActor({ userId: 'pai-1', guardianOfPlayerIds: ['p-minor'] }) as any);
    mockGetPlayer.mockResolvedValue({ id: 'p-minor', name: 'Filho Menor', userId: 'u-minor', birthDate: new Date('2014-06-01') } as any);
    const res = await GET(getReq('p-minor', 'pai-1'), { params: Promise.resolve({ id: 'p-minor' }) });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.name).toBe('Filho Menor');
  });
});