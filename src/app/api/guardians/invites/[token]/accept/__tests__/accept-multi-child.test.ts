jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianInvite: { findUnique: jest.fn() },
    guardianLink: { findFirst: jest.fn() },
    user: { findUnique: jest.fn(), create: jest.fn() },
    $transaction: jest.fn(),
  },
}));

jest.mock('@/lib/auth-credentials.logic', () => ({
  getAccessUserFromRequest: jest.fn(),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { POST } from '../route';

const mockGetUser = getAccessUserFromRequest as jest.MockedFunction<typeof getAccessUserFromRequest>;

describe('POST /api/guardians/invites/[token]/accept — multi-filhos & DATA obrigatório', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validInvite = {
    id: 'inv-2',
    playerId: 'p-child-2',
    expiresAt: new Date(Date.now() + 86400000),
    revokedAt: null,
    usedAt: null,
    preGuardianCpfHash: null,
    player: { id: 'p-child-2', userId: 'u-child-2', name: 'Segundo Filho' },
  };

  it('rejeita aceite sem o consentimento obrigatório DATA (ECA Digital)', async () => {
    mockGetUser.mockResolvedValue({ id: 'u-parent', role: 'ANNOTATOR' });
    (prisma.guardianInvite.findUnique as jest.Mock).mockResolvedValue(validInvite);
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue(null);

    const req = new NextRequest('http://localhost/api/guardians/invites/tok-2/accept', {
      method: 'POST',
      body: JSON.stringify({ relationship: 'PAI', purposes: ['BROADCAST'] }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-2' }) });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('VALIDATION_ERROR');
  });

  it('retorna alreadyHasActiveAccount=true ao aceitar 2º filho com responsável já ativo', async () => {
    mockGetUser.mockResolvedValue({ id: 'u-parent', role: 'ANNOTATOR' });
    (prisma.guardianInvite.findUnique as jest.Mock).mockResolvedValue(validInvite);
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ passwordHash: '$2a$10$existingActiveHash' });

    const txMock = {
      guardianInvite: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      guardianLink: { findFirst: jest.fn().mockResolvedValue(null), create: jest.fn() },
      player: { update: jest.fn() },
      consentRecord: { create: jest.fn() },
      consentEvent: { create: jest.fn() },
      termsVersion: { upsert: jest.fn().mockResolvedValue({ id: 'tv-1' }) },
      termsAcceptance: { findFirst: jest.fn().mockResolvedValue(null), create: jest.fn(), upsert: jest.fn() },
      auditLog: { findFirst: jest.fn().mockResolvedValue(null), create: jest.fn() },
      $executeRaw: jest.fn().mockResolvedValue(1),
    };
    (prisma.$transaction as jest.Mock).mockImplementation(async (cb: (tx: typeof txMock) => unknown) => cb(txMock));

    const req = new NextRequest('http://localhost/api/guardians/invites/tok-2/accept', {
      method: 'POST',
      body: JSON.stringify({ relationship: 'MAE', purposes: ['DATA'], declaration: true }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-2' }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.alreadyHasActiveAccount).toBe(true);
    expect(txMock.guardianLink.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ guardianUserId: 'u-parent', playerId: 'p-child-2' }),
      }),
    );
  });
});
