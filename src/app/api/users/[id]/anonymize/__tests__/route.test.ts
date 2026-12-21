import { NextRequest } from 'next/server';

const mockUserFindUnique = jest.fn();
const mockGetActor = jest.fn();
const mockAnonymize = jest.fn();
const mockBump = jest.fn();
const mockAuditCreate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: { user: { findUnique: (...args: unknown[]) => mockUserFindUnique(...args) } },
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
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const postReq = (id: string) => new NextRequest(`http://localhost/api/users/${id}/anonymize`, { method: 'POST' });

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

    const res = await POST(postReq('u-admin'), params('u-admin'));
    expect(res.status).toBe(403);
    expect(mockAnonymize).not.toHaveBeenCalled();
  });

  it('limpa cookies de sessão ao anonimizar a própria conta adulta (isSelf)', async () => {
    mockGetUser.mockResolvedValue({ id: 'u-self', role: 'ANNOTATOR' });
    mockUserFindUnique.mockResolvedValue({
      role: 'ANNOTATOR', memberships: [], athleteProfile: { birthDate: new Date(1990, 0, 1) }, guardianLinks: [],
    });
    mockAnonymize.mockResolvedValue({ userId: 'u-self', playerId: 'p-1' });

    const res = await POST(postReq('u-self'), params('u-self'));
    expect(res.status).toBe(200);
    expect(res.cookies.get('rkt_access_token')?.value).toBe('');
    expect(res.cookies.get('rkt_access_token')?.maxAge).toBe(0);
  });

  it.each([
    ['ADMIN', { role: 'ADMIN', memberships: [], athleteProfile: null, guardianLinks: [] }, 403],
    ['SUPORTE', { role: 'ANNOTATOR', memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ACTIVE', ct: null }], athleteProfile: null, guardianLinks: [] }, 403],
    ['atleta menor', { role: 'ANNOTATOR', memberships: [], athleteProfile: { birthDate: null }, guardianLinks: [] }, 403],
    ['treinador só de clube', { role: 'ANNOTATOR', memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', preset: null, status: 'ACTIVE', ct: { status: 'ACTIVE' } }], athleteProfile: null, guardianLinks: [] }, 403],
    ['GESTOR com CT ativo', { role: 'ANNOTATOR', memberships: [{ kind: 'GESTOR', preset: null, status: 'ACTIVE', ct: { status: 'ACTIVE' } }], athleteProfile: null, guardianLinks: [] }, 409],
    ['RESPONSAVEL com dependente ativo', { role: 'ANNOTATOR', memberships: [], athleteProfile: null, guardianLinks: [{ id: 'gl-1' }] }, 409],
  ])('bloqueia auto-anonimização de %s', async (_label, dbUser, expectedStatus) => {
    mockGetUser.mockResolvedValue({ id: 'u-self', role: dbUser.role });
    mockUserFindUnique.mockResolvedValue(dbUser);

    const res = await POST(postReq('u-self'), params('u-self'));
    expect(res.status).toBe(expectedStatus);
    expect(mockAnonymize).not.toHaveBeenCalled();
  });
});
