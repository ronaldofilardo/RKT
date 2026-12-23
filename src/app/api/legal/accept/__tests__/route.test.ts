jest.mock('@/lib/auth', () => ({ getUserFromRequestScoped: jest.fn() }));
jest.mock('@/services/terms-acceptance.service', () => ({ recordTermsAcceptance: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    legalAcceptance: { findFirst: jest.fn(), upsert: jest.fn() },
    membership: { findFirst: jest.fn() },
    trainingCenter: { findUnique: jest.fn() },
  },
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { GET, POST } from '../route';
import { getUserFromRequestScoped } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { hashIp } from '@/lib/hash-ip';

const USER = { id: 'user-1', role: 'PLAYER' };

describe('/api/legal/accept', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getUserFromRequestScoped as jest.Mock).mockResolvedValue(USER);
  });

  it('GET retorna 401 sem usuário autenticado', async () => {
    (getUserFromRequestScoped as jest.Mock).mockResolvedValue(null);
    const res = await GET(new NextRequest('http://localhost/api/legal/accept?documentKey=B3_RESPONSAVEL_v1'));
    expect(res.status).toBe(401);
  });

  it('GET retorna 400 para documentKey inválido', async () => {
    const res = await GET(new NextRequest('http://localhost/api/legal/accept?documentKey=INVALIDO'));
    expect(res.status).toBe(400);
  });

  it('GET retorna accepted false e currentVersion quando não há aceite vigente', async () => {
    (prisma.legalAcceptance.findFirst as jest.Mock).mockResolvedValue(null);
    const res = await GET(new NextRequest('http://localhost/api/legal/accept?documentKey=B3_RESPONSAVEL_v1'));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.accepted).toBe(false);
    expect(body.currentVersion).toBe('1.0');
  });

  it('POST retorna 400 para payload inválido', async () => {
    const req = new NextRequest('http://localhost/api/legal/accept', {
      method: 'POST',
      body: JSON.stringify({ documentKey: 'NAO_EXISTE', documentVersion: '1.0' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('POST retorna 400 VERSION_MISMATCH para versão divergente', async () => {
    const req = new NextRequest('http://localhost/api/legal/accept', {
      method: 'POST',
      body: JSON.stringify({ documentKey: 'B4_ANOTADOR_v1', documentVersion: '0.9' }),
    });
    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toBe('VERSION_MISMATCH');
  });

  it('POST grava aceite com ipHash (sem IP bruto) e user-agent', async () => {
    (prisma.legalAcceptance.upsert as jest.Mock).mockResolvedValue({ acceptedAt: new Date('2026-12-01T10:00:00Z') });
    const req = new NextRequest('http://localhost/api/legal/accept', {
      method: 'POST',
      headers: { 'x-forwarded-for': '200.10.20.30, 10.0.0.1', 'user-agent': 'VitestBrowser/1.0' },
      body: JSON.stringify({ documentKey: 'B4_ANOTADOR_v1', documentVersion: '1.0' }),
    });
    const res = await POST(req);
    const expectedHash = hashIp('200.10.20.30');
    expect(res.status).toBe(200);
    expect(prisma.legalAcceptance.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ userId: 'user-1', documentKey: 'B4_ANOTADOR_v1', ipHash: expectedHash, userAgent: 'VitestBrowser/1.0' }),
      }),
    );
  });

  it('POST A1_CLUBE_v1 exige GESTOR ativo e grava snapshot do representante legal', async () => {
    (prisma.membership.findFirst as jest.Mock).mockResolvedValue({ id: 'mem-1' });
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValue({ legalRepName: 'João Silva', legalRepCpf: '12345678900' });
    (prisma.legalAcceptance.upsert as jest.Mock).mockResolvedValue({ acceptedAt: new Date('2026-12-01T10:00:00Z') });
    const req = new NextRequest('http://localhost/api/legal/accept', {
      method: 'POST',
      body: JSON.stringify({ documentKey: 'A1_CLUBE_v1', documentVersion: '1.0', ctId: 'ct-1' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(prisma.legalAcceptance.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ ctId: 'ct-1', legalRepName: 'João Silva', legalRepCpf: '12345678900' }),
      }),
    );
  });
});
