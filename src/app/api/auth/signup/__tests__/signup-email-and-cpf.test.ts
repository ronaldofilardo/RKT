import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { POST } from '../route';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findFirst: jest.fn(), create: jest.fn() },
    membership: { create: jest.fn() },
    player: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed-pass'),
}));

describe('POST /api/auth/signup com e-mail e CPF juntos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.user.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.player.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.auditLog.create as jest.Mock).mockResolvedValue({ id: 'al-1' });
    (prisma.user.create as jest.Mock).mockResolvedValue({ id: 'u-both', name: 'Atleta Completo' });
    (prisma.player.create as jest.Mock).mockResolvedValue({ id: 'p-both' });
  });

  it('grava e-mail e CPF limpo quando ambos são informados (e-mail + cpf)', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Atleta Completo',
        identifier: 'atleta@rkt.com',
        cpf: '529.982.247-25',
        password: 'password123',
        role: 'ATLETA',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'atleta@rkt.com',
          cpf: '52998224725',
        }),
      }),
    );
  });

  it('grava CPF e e-mail quando identifier é CPF e email complementar é enviado', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Atleta Completo',
        identifier: '529.982.247-25',
        email: 'Atleta@Rkt.com',
        password: 'password123',
        role: 'ATLETA',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'atleta@rkt.com',
          cpf: '52998224725',
        }),
      }),
    );
  });
});
