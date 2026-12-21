import { NextRequest } from 'next/server';

const mockUserFindUnique = jest.fn();
const mockGetActor = jest.fn();
const mockAnonymize = jest.fn();
const mockBump = jest.fn();
const mockAuditCreate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: (...args: unknown[]) => mockUserFindUnique(...args) },
  },
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: (...args: unknown[]) => mockAuditCreate(...args),
}));
jest.mock('@/services/accessService', () => ({
  getActor: (...args: unknown[]) => mockGetActor(...args),
  bumpSessionVersion: (...args: unknown[]) => mockBump(...args),
}));
jest.mock('@/core/access/user-anonymize.logic', () => ({
  anonymizeUserAndPlayer: (...args: unknown[]) => mockAnonymize(...args),
}));
jest.mock('@/lib/auth-credentials.logic', () => ({
  getAccessUserFromRequest: jest.fn(),
}));

import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { POST } from '../route';

const mockGetUser = getAccessUserFromRequest as jest.Mock;

describe('POST /api/users/[id]/anonymize', () => {
  beforeEach(() => jest.clearAllMocks());

  it('bloqueia com 403 quando SUPORTE tenta anonimizar um ADMIN', async () => {
    mockGetUser.mockResolvedValue({ id: 'u-suporte', role: 'ANNOTATOR' });
    mockGetActor.mockResolvedValue({
      userId: 'u-suporte', isActive: true, canOperate: true,
      memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', ctId: null, status: 'ACTIVE' }],
      athletePlayerId: null, athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
    });
    mockUserFindUnique.mockResolvedValue({ role: 'ADMIN', memberships: [{ preset: 'ADMIN' }] });

    const req = new NextRequest('http://localhost/api/users/u-admin/anonymize', { method: 'POST' });
    const res = await POST(req, { params: Promise.resolve({ id: 'u-admin' }) });

    expect(res.status).toBe(403);
    expect(mockAnonymize).not.toHaveBeenCalled();
  });

  it('limpa cookies de sessão ao anonimizar a própria conta (isSelf)', async () => {
    mockGetUser.mockResolvedValue({ id: 'u-self', role: 'ANNOTATOR' });
    mockAnonymize.mockResolvedValue({ userId: 'u-self', playerId: 'p-1' });

    const req = new NextRequest('http://localhost/api/users/u-self/anonymize', { method: 'POST' });
    const res = await POST(req, { params: Promise.resolve({ id: 'u-self' }) });

    expect(res.status).toBe(200);
    expect(res.cookies.get('rkt_access_token')?.value).toBe('');
    expect(res.cookies.get('rkt_access_token')?.maxAge).toBe(0);
  });
});
