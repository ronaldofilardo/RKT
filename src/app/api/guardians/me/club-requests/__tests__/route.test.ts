jest.mock('@/lib/prisma', () => {
  const prismaMock = {
    playerCT: { findFirst: jest.fn(), update: jest.fn() },
    guardianLink: { findFirst: jest.fn() },
    consentRecord: { findFirst: jest.fn() },
    membership: { findMany: jest.fn().mockResolvedValue([]) },
    coachAthleteLink: { createMany: jest.fn() },
    auditLog: { create: jest.fn() },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock)),
  };
  return { prisma: prismaMock };
});

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _res, handler) => handler({ user: { id: 'guardian-1' } })),
}));

jest.mock('@/services/accessService', () => ({
  invalidateActor: jest.fn(),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PUT } from '../[linkId]/route';

const mockPrisma = prisma as unknown as {
  playerCT: { findFirst: jest.Mock; update: jest.Mock };
  guardianLink: { findFirst: jest.Mock };
  consentRecord: { findFirst: jest.Mock };
};

describe('PUT /api/guardians/me/club-requests/[linkId] (A.5)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 403 se o usuário logado não tiver tutela ativa sobre o menor (anti-IDOR)', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({ id: 'pct-1', ctId: 'ct-1', playerId: 'p-1', player: {} });
    mockPrisma.guardianLink.findFirst.mockResolvedValue(null);

    const req = new NextRequest('http://localhost/api/guardians/me/club-requests/pct-1', {
      method: 'PUT',
      body: JSON.stringify({ decision: 'ACCEPT' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ linkId: 'pct-1' }) });
    expect(res.status).toBe(403);
    expect(mockPrisma.playerCT.update).not.toHaveBeenCalled();
  });

  it('retorna 403 DATA_CONSENT_REQUIRED se faltar consentimento DATA do filho específico', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({ id: 'pct-1', ctId: 'ct-1', playerId: 'p-1', player: {} });
    mockPrisma.guardianLink.findFirst.mockResolvedValue({ id: 'gl-1' });
    mockPrisma.consentRecord.findFirst.mockResolvedValue(null);

    const req = new NextRequest('http://localhost/api/guardians/me/club-requests/pct-1', {
      method: 'PUT',
      body: JSON.stringify({ decision: 'ACCEPT' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ linkId: 'pct-1' }) });
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe('DATA_CONSENT_REQUIRED');
  });

  it('aprova solicitação do clube promovendo PlayerCT para ACTIVE quando DATA está ativo', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({ id: 'pct-1', ctId: 'ct-1', playerId: 'p-1', player: { userId: 'u-child' } });
    mockPrisma.guardianLink.findFirst.mockResolvedValue({ id: 'gl-1' });
    mockPrisma.consentRecord.findFirst.mockResolvedValue({ id: 'cr-1' });

    const req = new NextRequest('http://localhost/api/guardians/me/club-requests/pct-1', {
      method: 'PUT',
      body: JSON.stringify({ decision: 'ACCEPT' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ linkId: 'pct-1' }) });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, status: 'ACTIVE' });
    expect(mockPrisma.playerCT.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'pct-1' }, data: expect.objectContaining({ status: 'ACTIVE' }) }),
    );
  });

  it('recusa solicitação do clube marcando PlayerCT como REJECTED', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({ id: 'pct-1', ctId: 'ct-1', playerId: 'p-1', player: {} });
    mockPrisma.guardianLink.findFirst.mockResolvedValue({ id: 'gl-1' });

    const req = new NextRequest('http://localhost/api/guardians/me/club-requests/pct-1', {
      method: 'PUT',
      body: JSON.stringify({ decision: 'REJECT' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ linkId: 'pct-1' }) });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, status: 'REJECTED' });
  });
});
