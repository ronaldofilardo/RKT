jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findFirst: jest.fn() },
    $transaction: jest.fn((cb: (tx: unknown) => unknown) => cb({})),
  },
}));

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req, _perm, _res, handler) =>
    handler({ user: { id: 'guardian-1' }, actor: { canOperate: true } }),
  ),
}));

jest.mock('@/services/accessService', () => ({
  invalidateActor: jest.fn(),
}));

jest.mock('@/app/api/auth/signup/signup-guardian-tutela.logic', () => {
  const actual = jest.requireActual('@/app/api/auth/signup/signup-guardian-tutela.logic');
  return {
    ...actual,
    createGuardianTutelaBundle: jest.fn(),
  };
});

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  createGuardianTutelaBundle,
  GuardianSignupError,
} from '@/app/api/auth/signup/signup-guardian-tutela.logic';
import { POST } from '../route';

describe('POST /api/guardians/me/dependents — 2º+ dependente com ECA separado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validBody = {
    minorName: 'Lucas Segundo Filho',
    minorBirthDate: '2016-06-15',
    relationship: 'PAI',
    purposes: ['DATA', 'STATS'],
    declaration: true,
  };

  it('cadastra novo dependente com consentimentos individuais e retorna 201', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue(null);
    (createGuardianTutelaBundle as jest.Mock).mockResolvedValue({ playerId: 'p-child-2' });

    const req = new NextRequest('http://localhost/api/guardians/me/dependents', {
      method: 'POST',
      body: JSON.stringify(validBody),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, playerId: 'p-child-2' });
    expect(createGuardianTutelaBundle).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        guardianUserId: 'guardian-1',
        profile: expect.objectContaining({ minorName: 'Lucas Segundo Filho', purposes: ['DATA', 'STATS'] }),
      }),
    );
  });

  it('retorna 409 MONOTUTELA_CONFLICT se menor já possuir responsável ativo', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValue(null);
    (createGuardianTutelaBundle as jest.Mock).mockRejectedValue(
      new GuardianSignupError(409, 'MONOTUTELA_CONFLICT', 'Este menor já possui um responsável legal ativo.'),
    );

    const req = new NextRequest('http://localhost/api/guardians/me/dependents', {
      method: 'POST',
      body: JSON.stringify(validBody),
    });
    const res = await POST(req);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('MONOTUTELA_CONFLICT');
  });

  it('rejeita cadastro sem consentimento DATA obrigatório (400)', async () => {
    const req = new NextRequest('http://localhost/api/guardians/me/dependents', {
      method: 'POST',
      body: JSON.stringify({ ...validBody, purposes: ['BROADCAST'] }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
