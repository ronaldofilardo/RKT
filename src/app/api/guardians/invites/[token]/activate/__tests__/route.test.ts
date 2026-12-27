jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianInvite: { findUnique: jest.fn() },
    user: { findUnique: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  },
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password-123'),
}));

jest.mock('@/services/terms-layer1.service', () => ({
  hasAcceptedLayer1Terms: jest.fn().mockResolvedValue(false),
  recordLayer1TermsAcceptance: jest.fn().mockResolvedValue(undefined),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PLACEHOLDER_GUARDIAN_PASSWORD_HASH } from '../activate-validation.logic';
import { POST } from '../route';

describe('POST /api/guardians/invites/[token]/activate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validInvite = {
    id: 'inv-1',
    expiresAt: new Date(Date.now() + 100000),
    revokedAt: null,
    usedAt: new Date(),
    guardianUser: {
      id: 'user-guardian-1',
      name: 'Pai do Atleta',
      cpf: '52998224725',
      passwordHash: PLACEHOLDER_GUARDIAN_PASSWORD_HASH,
    },
  };

  it('retorna 404 se convite não existir ou estiver revogado', async () => {
    ((prisma as any).guardianInvite.findUnique as jest.Mock).mockResolvedValue(null);
    const req = new NextRequest('http://localhost/api/guardians/invites/tok-1/activate', {
      method: 'POST',
      body: JSON.stringify({ password: 'Password123' }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-1' }) });
    expect(res.status).toBe(404);
  });

  it('ativa conta em modo BASIC com canOperate: false', async () => {
    ((prisma as any).guardianInvite.findUnique as jest.Mock).mockResolvedValue(validInvite);
    ((prisma as any).user.update as jest.Mock).mockResolvedValue({ id: 'user-guardian-1' });

    const req = new NextRequest('http://localhost/api/guardians/invites/tok-1/activate', {
      method: 'POST',
      body: JSON.stringify({ password: 'SecretPassword123', accessMode: 'BASIC', acceptTerms: true }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-1' }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.canOperate).toBe(false);
    expect((prisma as any).user.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ canOperate: false, passwordHash: 'hashed-password-123' }) })
    );
  });

  it('ativa conta em modo SPECTATOR com canOperate: true', async () => {
    ((prisma as any).guardianInvite.findUnique as jest.Mock).mockResolvedValue(validInvite);
    ((prisma as any).user.update as jest.Mock).mockResolvedValue({ id: 'user-guardian-1' });

    const req = new NextRequest('http://localhost/api/guardians/invites/tok-1/activate', {
      method: 'POST',
      body: JSON.stringify({ password: 'SecretPassword123', accessMode: 'SPECTATOR', acceptTerms: true }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-1' }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.canOperate).toBe(true);
    expect((prisma as any).user.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ canOperate: true }) })
    );
  });

  it.each(['RESPONSAVEL_PRO', 'FAMILY'])('ativa conta em modo %s com canOperate: true', async (accessMode) => {
    ((prisma as any).guardianInvite.findUnique as jest.Mock).mockResolvedValue(validInvite);
    ((prisma as any).user.update as jest.Mock).mockResolvedValue({ id: 'user-guardian-1' });

    const req = new NextRequest('http://localhost/api/guardians/invites/tok-1/activate', {
      method: 'POST',
      body: JSON.stringify({ password: 'SecretPassword123', accessMode, acceptTerms: true }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-1' }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.accessMode).toBe(accessMode);
    expect(data.canOperate).toBe(true);
  });

  it('retorna 409 se o convite ainda não foi aceito (usedAt nulo)', async () => {
    ((prisma as any).guardianInvite.findUnique as jest.Mock).mockResolvedValue({
      ...validInvite,
      usedAt: null,
    });
    const req = new NextRequest('http://localhost/api/guardians/invites/tok-1/activate', {
      method: 'POST',
      body: JSON.stringify({ password: 'SecretPassword123', accessMode: 'BASIC', acceptTerms: true }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-1' }) });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('INVITE_NOT_ACCEPTED');
  });

  it('retorna 409 se o responsável já possui conta ativa (evita sobrescrita de senha)', async () => {
    ((prisma as any).guardianInvite.findUnique as jest.Mock).mockResolvedValue({
      ...validInvite,
      guardianUser: { ...validInvite.guardianUser, passwordHash: '$2a$10$realActiveHash' },
    });
    const req = new NextRequest('http://localhost/api/guardians/invites/tok-1/activate', {
      method: 'POST',
      body: JSON.stringify({ password: 'HijackedPassword', accessMode: 'BASIC' }),
    });
    const res = await POST(req, { params: Promise.resolve({ token: 'tok-1' }) });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('ACCOUNT_ALREADY_ACTIVE');
    expect((prisma as any).user.update).not.toHaveBeenCalled();
  });
});
