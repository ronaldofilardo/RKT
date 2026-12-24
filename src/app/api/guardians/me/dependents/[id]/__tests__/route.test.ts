import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';

const mockLinkFindFirst = jest.fn();
const mockPlayerUpdate = jest.fn();
const mockUserUpdate = jest.fn();
const mockInvalidateActor = jest.fn();
const mockWriteAuditLog = jest.fn(async () => undefined);

const mockTransaction = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianLink: { findFirst: (...args: unknown[]) => mockLinkFindFirst(...args) },
    player: { update: (...args: unknown[]) => mockPlayerUpdate(...args) },
    user: { update: (...args: unknown[]) => mockUserUpdate(...args) },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));
jest.mock('@/services/accessService', () => ({ invalidateActor: (...args: unknown[]) => mockInvalidateActor(...args) }));
jest.mock('@/services/audit-log.service', () => ({ writeAuditLog: (...args: unknown[]) => mockWriteAuditLog(...args) }));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(async (_req, _action, _res, handler: any) => handler({ user: { id: 'g-1' } })),
}));

import { PATCH } from '../route';
import { prisma } from '@/lib/prisma';

const req = (body: unknown) => new NextRequest('http://localhost/api/guardians/me/dependents/p-1', {
  method: 'PATCH',
  body: JSON.stringify(body),
});
const ctx = { params: Promise.resolve({ id: 'p-1' }) };
const minorBirth = new Date(new Date().getFullYear() - 13, 0, 1);

describe('PATCH /api/guardians/me/dependents/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTransaction.mockImplementation(async (cb: (tx: unknown) => unknown) => cb(prisma));
  });

  it.each([
    ['cpf nulo', { cpf: null, name: 'Novo Nome' }],
    ['cpf vazio', { cpf: '', name: 'Novo Nome' }],
    ['birthDate presente', { birthDate: '2010-01-01', name: 'Novo Nome' }],
  ])('bloqueia com 403 quando %s é enviado', async (_label, payload) => {
    const res = await PATCH(req(payload), ctx);
    expect(res.status).toBe(403);
    expect(mockLinkFindFirst).not.toHaveBeenCalled();
  });

  it('bloqueia com 403 quando não há GuardianLink ativa', async () => {
    mockLinkFindFirst.mockResolvedValue(null);
    const res = await PATCH(req({ name: 'Novo Nome' }), ctx);
    expect(res.status).toBe(403);
  });

  it('bloqueia com 403 quando o dependente atingiu a maioridade', async () => {
    mockLinkFindFirst.mockResolvedValue({
      player: { id: 'p-1', name: 'Pedro', nickname: null, birthDate: new Date(1995, 0, 1), userId: 'u-1' },
    });
    const res = await PATCH(req({ name: 'Pedro Silva' }), ctx);
    expect(res.status).toBe(403);
  });

  it('retorna 409 NICKNAME_TAKEN em conflito P2002', async () => {
    mockLinkFindFirst.mockResolvedValue({
      player: { id: 'p-1', name: 'Pedro', nickname: null, birthDate: minorBirth, userId: null },
    });
    mockTransaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Unique constraint', { code: 'P2002', clientVersion: '5.17.0', meta: { target: ['nickname'] } }),
    );
    const res = await PATCH(req({ nickname: 'ja.existe' }), ctx);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('NICKNAME_TAKEN');
  });

  it('atualiza nome e apelido, sincroniza User.name, invalida cache e grava AuditLog', async () => {
    mockLinkFindFirst.mockResolvedValue({
      player: { id: 'p-1', name: 'Pedro', nickname: 'pedro', birthDate: minorBirth, userId: 'u-dep' },
    });
    mockPlayerUpdate.mockResolvedValue({ id: 'p-1', name: 'Pedro Alves', nickname: 'pedro.alves' });
    mockUserUpdate.mockResolvedValue({ id: 'u-dep', name: 'Pedro Alves' });

    const res = await PATCH(req({ name: 'Pedro Alves', nickname: 'Pedro.Alves' }), ctx);
    expect(res.status).toBe(200);
    expect(mockUserUpdate).toHaveBeenCalledWith({ where: { id: 'u-dep' }, data: { name: 'Pedro Alves' } });
    expect(mockInvalidateActor).toHaveBeenCalledWith('u-dep');
    expect(mockWriteAuditLog).toHaveBeenCalledWith(expect.objectContaining({
      actorUserId: 'g-1',
      action: 'GUARDIAN_DEPENDENT_UPDATED',
      resourceId: 'p-1',
    }));
  });
});
