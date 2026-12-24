jest.mock('@/lib/prisma', () => {
  const prismaMock = {
    playerCT: { findFirst: jest.fn() },
    guardianInvite: { updateMany: jest.fn(), create: jest.fn() },
    auditLog: { create: jest.fn() },
    user: { findUnique: jest.fn() },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock)),
  };
  return { prisma: prismaMock };
});

jest.mock('../../../_logic', () => ({
  getGestorCtId: jest.fn().mockResolvedValue('ct-1'),
  denyGestor: jest.fn(),
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _res, handler) => handler({ user: { id: 'gestor-1' } })),
}));

jest.mock('@/services/ct-billing-guard', () => ({
  assertCtWritable: jest.fn().mockResolvedValue(null),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { POST } from '../guardian-invite/route';

const mockPrisma = prisma as unknown as {
  playerCT: { findFirst: jest.Mock };
  guardianInvite: { updateMany: jest.Mock; create: jest.Mock };
  user: { findUnique: jest.Mock };
};

describe('POST /api/gestor/athletes/[id]/guardian-invite (A.4)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('revoga convites anteriores não usados, gera novo token e sinaliza conta existente do pai', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({
      player: {
        id: 'p-child-2',
        birthDate: new Date('2015-03-10T00:00:00Z'),
        guardianLinks: [],
        guardianInvites: [{ preGuardianName: 'Carlos Pai', preGuardianCpf: '52998224725', preGuardianPhone: '11999990000' }],
      },
    });
    mockPrisma.user.findUnique.mockResolvedValue({ passwordHash: '$2a$10$activeHashAlreadySet' });

    const req = new NextRequest('http://localhost/api/gestor/athletes/p-child-2/guardian-invite', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p-child-2' }) });

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.guardianNoticeToken).toBeTruthy();
    expect(json.guardianAlreadyHasAccount).toBe(true);
    expect(mockPrisma.guardianInvite.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { playerId: 'p-child-2', usedAt: null, revokedAt: null } }),
    );
    expect(mockPrisma.guardianInvite.create).toHaveBeenCalled();
  });

  it('retorna 409 se o menor já possuir responsável legal ativo', async () => {
    mockPrisma.playerCT.findFirst.mockResolvedValue({
      player: {
        id: 'p-child-2',
        birthDate: new Date('2015-03-10T00:00:00Z'),
        guardianLinks: [{ id: 'gl-1' }],
        guardianInvites: [],
      },
    });

    const req = new NextRequest('http://localhost/api/gestor/athletes/p-child-2/guardian-invite', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p-child-2' }) });

    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('MONOTUTELA_CONFLICT');
  });
});
