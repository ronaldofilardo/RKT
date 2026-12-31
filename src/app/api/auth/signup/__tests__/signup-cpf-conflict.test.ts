jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findFirst: jest.fn(), create: jest.fn(), delete: jest.fn() },
    player: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));

jest.mock('@/services/terms-acceptance.service', () => ({
  recordTermsAcceptance: jest.fn().mockResolvedValue(undefined),
}));

import { prisma } from '@/lib/prisma';
import { PUBLIC_SIGNUP_CONFLICT_MESSAGE } from '../signup-conflict.constants';
import { handleSignupPlayerClaim } from '../signup-claim.logic';
import { signupPost } from '../signup-post.logic';

describe('signup CPF conflict & anti-enumeration (D1/D2)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('handleSignupPlayerClaim recusa com 409 genérico quando Player.cpfHash existe com birthDate diferente', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'p-1',
      identityStatus: 'PROVISIONAL',
      userId: null,
      birthDate: new Date('1990-05-10'),
      cpfLast2: '25',
    });

    await expect(
      handleSignupPlayerClaim({
        userId: 'u-1',
        name: 'Atleta',
        email: 'a@t.com',
        cpfRaw: '52998224725',
        birthDate: new Date('1995-01-01'),
      }),
    ).rejects.toMatchObject({ status: 409, message: PUBLIC_SIGNUP_CONFLICT_MESSAGE });
    expect(prisma.player.create).not.toHaveBeenCalled();
  });

  it('handleSignupPlayerClaim recusa menor com cpfHash já existente sem criar duplicado', async () => {
    (prisma.player.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'p-minor',
      identityStatus: 'PROVISIONAL',
      userId: null,
      birthDate: new Date('2015-01-01'),
      cpfLast2: '25',
    });

    await expect(
      handleSignupPlayerClaim({
        userId: 'u-2',
        name: 'Menor',
        email: 'm@t.com',
        cpfRaw: '52998224725',
        birthDate: new Date('2015-01-01'),
      }),
    ).rejects.toMatchObject({ status: 409, message: PUBLIC_SIGNUP_CONFLICT_MESSAGE });
    expect(prisma.player.create).not.toHaveBeenCalled();
  });

  it('signupPost captura P2002 de corrida via await e retorna 409 genérico', async () => {
    (prisma.user.findFirst as jest.Mock).mockResolvedValueOnce(null);
    (prisma.user.create as jest.Mock).mockRejectedValueOnce({ code: 'P2002', meta: { target: ['cpf'] } });

    const req = new Request('http://localhost/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Teste',
        identifier: '52998224725',
        password: 'Password@123',
        role: 'TREINADOR',
      }),
    });

    const res = await signupPost(req, 'iphash');
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body).toEqual({ error: 'CONFLICT', message: PUBLIC_SIGNUP_CONFLICT_MESSAGE });
  });
});
