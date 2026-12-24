import { NextRequest, NextResponse } from 'next/server';
import { POST } from '../route';
import { withAccessHandler } from '@/lib/access-handler';
import * as authCredentials from '@/lib/auth-credentials.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/auth-credentials.logic');
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(
    async (req: NextRequest, _perm: unknown, _ctx: unknown, handler: (ctx: { user: unknown }) => Promise<Response>) => {
      const user = await authCredentials.getUserFromRequest(req);
      return handler({ user });
    },
  ),
}));
jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hash-123'),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianLink: { findFirst: jest.fn() },
    $transaction: jest.fn(),
  },
}));
jest.mock('@/lib/db/minor-tenant-dal', () => ({
  withMinorTenantTx: jest.fn((_ctx: unknown, fn: (tx: unknown) => unknown) => fn(prisma)),
}));

describe('POST /api/guardians/me/dependents/[id]/provision-account', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 401 se não autenticado', async () => {
    (withAccessHandler as jest.Mock).mockResolvedValueOnce(
      NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }),
    );
    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', { method: 'POST' });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(401);
  });

  it('retorna 403 se usuário não tem tutela ativa', async () => {
    (authCredentials.getUserFromRequest as jest.Mock).mockResolvedValue({ id: 'g1' });
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', { method: 'POST' });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(403);
  });

  it('retorna 409 se conta já foi habilitada anteriormente', async () => {
    (authCredentials.getUserFromRequest as jest.Mock).mockResolvedValue({ id: 'g1' });
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'gl-1',
      player: { id: 'p1', name: 'Junior', userId: 'user-already-exists' },
    });

    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', { method: 'POST' });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(409);
  });

  it('cria credencial temporária e retorna 200 com login e senha', async () => {
    (authCredentials.getUserFromRequest as jest.Mock).mockResolvedValue({ id: 'g1' });
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'gl-1',
      player: { id: 'p1', name: 'Junior Silva', cpf: '12345678909', userId: null },
    });

    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const mockTx = {
        user: { create: jest.fn().mockResolvedValue({ id: 'u-new', email: 'junior@rkt.local' }) },
        player: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        auditLog: { create: jest.fn().mockResolvedValue({}) },
      };
      return callback(mockTx);
    });

    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', {
      method: 'POST',
      body: JSON.stringify({ email: 'junior@rkt.local' }),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.identifier).toBe('junior@rkt.local');
    expect(json.tempPassword).toBeDefined();
  });

  it('normaliza CPF formatado ao criar usuário do dependente', async () => {
    (authCredentials.getUserFromRequest as jest.Mock).mockResolvedValue({ id: 'g1' });
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'gl-1',
      player: { id: 'p1', name: 'Junior Silva', cpf: '123.456.789-00', userId: null },
    });

    const userCreateMock = jest.fn().mockResolvedValue({ id: 'u-new', email: '12345678900@rkt.local' });
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const mockTx = {
        user: { create: userCreateMock },
        player: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        auditLog: { create: jest.fn().mockResolvedValue({}) },
        accessEvent: { create: jest.fn().mockResolvedValue({}) },
      };
      return callback(mockTx);
    });

    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(200);
    expect(userCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ cpf: '12345678900', email: '12345678900@rkt.local' }),
      }),
    );
  });

  it('retorna 400 quando e-mail é inválido (Zod)', async () => {
    (authCredentials.getUserFromRequest as jest.Mock).mockResolvedValue({ id: 'g1' });
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'gl-1',
      player: { id: 'p1', name: 'Junior Silva', cpf: '12345678909', userId: null },
    });
    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', {
      method: 'POST',
      body: JSON.stringify({ email: 'email-invalido' }),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(400);
  });

  it('retorna 409 em corrida quando player.userId já foi preenchido (count=0)', async () => {
    (authCredentials.getUserFromRequest as jest.Mock).mockResolvedValue({ id: 'g1' });
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({
      id: 'gl-1',
      player: { id: 'p1', name: 'Junior Silva', cpf: '12345678909', userId: null },
    });
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const mockTx = {
        user: { create: jest.fn().mockResolvedValue({ id: 'u-new', email: 'junior@rkt.local' }) },
        player: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        auditLog: { create: jest.fn() },
      };
      return callback(mockTx);
    });
    const req = new NextRequest('http://localhost:3000/api/guardians/me/dependents/p1/provision-account', {
      method: 'POST',
      body: JSON.stringify({ email: 'junior@rkt.local' }),
    });
    const res = await POST(req, { params: Promise.resolve({ id: 'p1' }) });
    expect(res.status).toBe(409);
  });
});
