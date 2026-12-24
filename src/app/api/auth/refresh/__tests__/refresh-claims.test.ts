jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'usr-123', role: 'ANNOTATOR', isActive: true, sessionVersion: 0, mustChangePassword: true,
      }),
    },
  },
}));
jest.mock('@/services/accessService', () => ({
  getActor: jest.fn().mockResolvedValue({
    userId: 'usr-123',
    isActive: true,
    canOperate: true,
    memberships: [
      { kind: 'TREINADOR', ctId: 'ct-abc', status: 'ACTIVE', preset: null },
      { kind: 'TREINADOR', ctId: null, status: 'ACTIVE', preset: null },
    ],
    athletePlayerId: null,
    athleteCtIds: [],
    guardianOfPlayerIds: [],
    followedPlayerIds: [],
  }),
}));

import { NextRequest } from 'next/server';
import { POST } from '../route';
import { SignJWT, jwtVerify } from 'jose';
import { invalidateSessionCache } from '@/lib/session-version.logic';

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
const secretKey = new TextEncoder().encode(JWT_SECRET);

describe('/api/auth/refresh - Preservação e Reload de Claims', () => {
  beforeEach(() => invalidateSessionCache());

  it('recarrega usuário/vínculos do banco e preserva contexto/áreas válidas', async () => {
    const originalToken = await new SignJWT({
      sub: 'usr-123',
      role: 'ANNOTATOR',
      sv: 0,
      mcp: true,
      cx: 'ct-abc',
      ax: 'TREINADOR_CLUBE',
      ct: 'ct-abc',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('2h')
      .sign(secretKey);

    const req = new NextRequest(new URL('http://localhost/api/auth/refresh'), {
      method: 'POST',
      headers: { authorization: `Bearer ${originalToken}` },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.accessToken).toBeUndefined();
    const newToken = res.cookies.get('rkt_access_token')?.value;
    expect(newToken).toBeTruthy();
    const { payload } = await jwtVerify(newToken!, secretKey);

    expect(payload.sub).toBe('usr-123');
    expect(payload.role).toBe('ANNOTATOR');
    expect(payload.sv).toBe(0);
    expect(payload.mcp).toBe(true);
    expect(payload.mk).toBe('TREINADOR');
    expect(payload.cx).toBe('ct-abc');
    expect(payload.ax).toBe('TREINADOR_CLUBE');
    expect(payload.ct).toBe('ct-abc');
    expect(payload.ars).toEqual(expect.arrayContaining(['TREINADOR_CLUBE', 'TREINADOR_AVULSO']));
  });

  it('rejeita com 401 token sem sv (fail-closed)', async () => {
    const legacyToken = await new SignJWT({ sub: 'usr-123', role: 'TREINADOR' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('2h')
      .sign(secretKey);

    const req = new NextRequest(new URL('http://localhost/api/auth/refresh'), {
      method: 'POST',
      headers: { authorization: `Bearer ${legacyToken}` },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });
});
