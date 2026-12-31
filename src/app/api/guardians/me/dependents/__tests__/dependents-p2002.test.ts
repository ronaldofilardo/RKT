import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    player: { findFirst: jest.fn() },
    $transaction: jest.fn(),
  },
}));

jest.mock('@/services/accessService', () => ({ invalidateActor: jest.fn() }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _a: unknown, _r: unknown, fn: (ctx: unknown) => unknown) =>
    fn({ user: { id: 'g-1', role: 'ANNOTATOR' } }),
  ),
}));
jest.mock('@/lib/db/minor-tenant-dal', () => ({
  withMinorTenantTx: jest.fn(async (_ctx: unknown, fn: (tx: unknown) => unknown) =>
    fn({
      guardianLink: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'gl-1',
          player: { id: 'p-1', name: 'Filho', cpf: '52998224725', userId: null },
        }),
      },
    }),
  ),
}));
jest.mock('../[id]/provision-account/provision-account.logic', () => ({
  provisionDependentUserTx: jest.fn(),
}));

import { prisma } from '@/lib/prisma';
import { createGuardianDependent } from '../dependents-create.logic';
import { provisionDependentUserTx } from '../[id]/provision-account/provision-account.logic';
import { POST } from '../[id]/provision-account/route';

describe('guardians dependents & provision-account P2002', () => {
  beforeEach(() => jest.clearAllMocks());

  it('createGuardianDependent mapeia P2002 de guardian_links para MONOTUTELA_CONFLICT', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValueOnce(null);
    (prisma.$transaction as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: 'guardian_links_one_active_per_player_idx' },
    });

    const res = await createGuardianDependent({
      guardianUserId: 'g-1',
      canOperate: false,
      input: {
        minorName: 'Filho',
        minorBirthDate: new Date('2015-01-01'),
        minorCpf: '52998224725',
        relationship: 'PAI',
        purposes: ['DATA'],
        declaration: true,
        termsVersion: '2.0',
      },
      ipHash: 'h',
      userAgent: null,
    });

    expect(res).toEqual({
      ok: false,
      status: 409,
      error: 'MONOTUTELA_CONFLICT',
      message: 'Este menor já possui um responsável legal ativo.',
    });
  });

  it('provision-account retorna 409 CPF_ALREADY_IN_USE em P2002 de cpf', async () => {
    (provisionDependentUserTx as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: ['cpf'] },
    });

    const req = new NextRequest('http://localhost/api/guardians/me/dependents/p-1/provision-account', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p-1' }) });
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body).toEqual({ error: 'CPF_ALREADY_IN_USE', message: 'Este CPF já está cadastrado em outra conta.' });
  });

  it('provision-account retorna 409 EMAIL_ALREADY_IN_USE em P2002 de email', async () => {
    (provisionDependentUserTx as jest.Mock).mockRejectedValueOnce({
      code: 'P2002',
      meta: { target: ['email'] },
    });

    const req = new NextRequest('http://localhost/api/guardians/me/dependents/p-1/provision-account', {
      method: 'POST',
      body: JSON.stringify({ email: 'dup@t.com' }),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p-1' }) });
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body).toEqual({ error: 'EMAIL_ALREADY_IN_USE', message: 'Este e-mail já está cadastrado em outra conta.' });
  });
});
