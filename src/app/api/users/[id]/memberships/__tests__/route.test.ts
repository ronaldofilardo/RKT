import { NextRequest } from 'next/server';

const mockFindMany = jest.fn();
const mockGetActor = jest.fn();

jest.mock('@/lib/session-version.logic', () => ({
  isSessionCurrent: jest.fn().mockResolvedValue(true),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: { membership: { findMany: (...args: unknown[]) => mockFindMany(...args) } },
}));
jest.mock('@/services/accessService', () => ({
  getActor: (...args: unknown[]) => mockGetActor(...args),
}));

import { GET } from '../route';
import { makeAuthHeadersSync } from '@/test-helpers/auth';

describe('GET /api/users/[id]/memberships', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindMany.mockResolvedValue([{ id: 'm-1', userId: 'u-self', kind: 'GESTOR', ctId: 'ct-1' }]);
  });

  it('retorna 403 quando usuário comum tenta ler memberships de terceiro', async () => {
    mockGetActor.mockResolvedValue({
      userId: 'u-attacker', isActive: true, canOperate: true,
      memberships: [], athletePlayerId: null, athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const req = new NextRequest('http://localhost:3000/api/users/u-victim/memberships', {
      headers: makeAuthHeadersSync('u-attacker', 'ANNOTATOR'),
    });
    const res = await GET(req, { params: Promise.resolve({ id: 'u-victim' }) });
    expect(res.status).toBe(403);
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it('permite ao titular ler suas próprias memberships', async () => {
    const req = new NextRequest('http://localhost:3000/api/users/u-self/memberships', {
      headers: makeAuthHeadersSync('u-self', 'ANNOTATOR'),
    });
    const res = await GET(req, { params: Promise.resolve({ id: 'u-self' }) });
    expect(res.status).toBe(200);
    expect((await res.json()).items).toHaveLength(1);
  });

  it('permite ADMIN ler memberships de qualquer usuário', async () => {
    mockGetActor.mockResolvedValue({
      userId: 'u-admin', isActive: true, canOperate: true,
      memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' }],
      athletePlayerId: null, athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    const req = new NextRequest('http://localhost:3000/api/users/u-victim/memberships', {
      headers: makeAuthHeadersSync('u-admin', 'ADMIN'),
    });
    const res = await GET(req, { params: Promise.resolve({ id: 'u-victim' }) });
    expect(res.status).toBe(200);
  });
});
