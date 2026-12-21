import { describe, it, expect, beforeEach } from '@jest/globals';
import { NextRequest } from 'next/server';

const mockWriteAuditLog = jest.fn(async () => undefined);
const mockInvalidateActor = jest.fn();
const mockGetReadOnlyReason = jest.fn(async () => null);

let mockActorContext: any = {
  user: { id: 'user-1', role: 'ANNOTATOR' },
  actor: { userId: 'user-1', athletePlayerId: null, memberships: [] },
};

const mockPrisma: any = {
  player: { findUnique: jest.fn(), update: jest.fn() },
  user: { update: jest.fn() },
  $transaction: jest.fn(async (cb: any) => cb(mockPrisma)),
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: (...args: unknown[]) => mockWriteAuditLog(...args),
}));
jest.mock('@/services/accessService', () => ({
  invalidateActor: (...args: unknown[]) => mockInvalidateActor(...args),
}));
jest.mock('@/services/user-personal-data-guard.service', () => ({
  CLUB_ONLY_EDIT_MESSAGE: 'Seus dados cadastrais são gerenciados pelo clube. Solicite alterações ao gestor.',
  getUserPersonalDataReadOnlyReason: (...args: unknown[]) => mockGetReadOnlyReason(...args),
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn(async (_req, _action, _res, handler: any) => handler(mockActorContext)),
}));

describe('PATCH /api/users/profile', () => {
  let PATCH: any;

  beforeEach(async () => {
    mockWriteAuditLog.mockClear();
    mockInvalidateActor.mockClear();
    mockGetReadOnlyReason.mockReset();
    mockGetReadOnlyReason.mockResolvedValue(null);
    mockPrisma.player.findUnique = jest.fn();
    mockPrisma.player.update = jest.fn();
    mockPrisma.user.update = jest.fn();
    mockPrisma.$transaction = jest.fn(async (cb: any) => cb(mockPrisma));
    mockActorContext = {
      user: { id: 'user-1', role: 'ANNOTATOR' },
      actor: { userId: 'user-1', athletePlayerId: null, memberships: [] },
    };
    PATCH = (await import('../route')).PATCH;
  });

  it('bloqueia perfil ADMIN e SUPORTE com 403', async () => {
    mockActorContext = {
      user: { id: 'u-adm', role: 'ADMIN' },
      actor: { userId: 'u-adm', athletePlayerId: null, memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', status: 'ACTIVE' }] },
    };
    const res = await PATCH(new NextRequest('http://localhost/api/users/profile', { method: 'PATCH', body: JSON.stringify({ name: 'Admin' }) }));
    expect(res.status).toBe(403);
  });

  it('bloqueia atleta sem birthDate (isMinor(null) === true)', async () => {
    mockActorContext = { user: { id: 'u-null', role: 'ANNOTATOR' }, actor: { userId: 'u-null', athletePlayerId: 'p-null', memberships: [] } };
    mockPrisma.player.findUnique.mockResolvedValue({ birthDate: null });
    const res = await PATCH(new NextRequest('http://localhost/api/users/profile', { method: 'PATCH', body: JSON.stringify({ name: 'Nome Novo' }) }));
    expect(res.status).toBe(403);
  });

  it('retorna 403 se o usuário for um atleta menor de 18 anos', async () => {
    const minorBirthDate = new Date();
    minorBirthDate.setFullYear(minorBirthDate.getFullYear() - 15);
    mockActorContext = { user: { id: 'user-minor', role: 'ANNOTATOR' }, actor: { userId: 'user-minor', athletePlayerId: 'p-minor', memberships: [] } };
    mockPrisma.player.findUnique.mockResolvedValue({ birthDate: minorBirthDate });
    const res = await PATCH(new NextRequest('http://localhost/api/users/profile', { method: 'PATCH', body: JSON.stringify({ name: 'Nome Novo' }) }));
    expect(res.status).toBe(403);
    expect((await res.json()).message).toContain('menores de 18 anos');
  });

  it('permite atualização de nome para adulto, invalida cache e grava AuditLog', async () => {
    mockActorContext = { user: { id: 'user-adult', role: 'ANNOTATOR' }, actor: { userId: 'user-adult', athletePlayerId: 'p-adult', memberships: [] } };
    mockPrisma.player.findUnique.mockResolvedValue({ birthDate: new Date(1995, 5, 10) });
    const res = await PATCH(new NextRequest('http://localhost/api/users/profile', { method: 'PATCH', body: JSON.stringify({ name: 'Nome Atualizado' }) }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, name: 'Nome Atualizado' });
    expect(mockInvalidateActor).toHaveBeenCalledWith('user-adult');
    expect(mockWriteAuditLog).toHaveBeenCalledWith(expect.objectContaining({ actorUserId: 'user-adult', action: 'USER_PROFILE_UPDATED' }));
  });

  it('valida tamanho mínimo do nome', async () => {
    const res = await PATCH(new NextRequest('http://localhost/api/users/profile', { method: 'PATCH', body: JSON.stringify({ name: 'A' }) }));
    expect(res.status).toBe(400);
  });

  it('bloqueia conta vinculada somente a clube/CT com 403', async () => {
    mockGetReadOnlyReason.mockResolvedValue('CLUB_ONLY');
    const res = await PATCH(new NextRequest('http://localhost/api/users/profile', { method: 'PATCH', body: JSON.stringify({ name: 'Nome Novo' }) }));
    expect(res.status).toBe(403);
    expect((await res.json()).message).toContain('clube');
  });
});
