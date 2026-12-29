jest.mock('@/lib/prisma', () => {
  const mock: Record<string, any> = {
    player: { findUnique: jest.fn(), update: jest.fn() },
    athleteClaim: { findFirst: jest.fn(), findUnique: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
    auditLog: { findFirst: jest.fn() },
  };
  mock.$transaction = jest.fn(async (cb: (tx: Record<string, any>) => unknown) => cb(mock));
  return { prisma: mock };
});
jest.mock('@/lib/auth-credentials.logic', () => ({
  getAccessUserFromRequest: jest.fn(),
}));
jest.mock('@/services/player-merge.logic', () => ({
  mergePlayersInTx: jest.fn(),
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { mergePlayersInTx } from '@/services/player-merge.logic';
import { writeAuditLog } from '@/services/audit-log.service';
import { POST as linkPoolPost } from '../link-pool/route';
import { POST as respondPost } from '../[id]/respond/route';

const p = prisma as any;
const mockAuth = getAccessUserFromRequest as jest.MockedFunction<any>;
const mockMergeInTx = mergePlayersInTx as jest.MockedFunction<any>;
const mockAudit = writeAuditLog as jest.MockedFunction<any>;

function makeJsonReq(url: string, body: Record<string, unknown>) {
  return new NextRequest(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/athlete-claims/link-pool e /[id]/respond', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    p.$transaction.mockImplementation(async (cb: (tx: Record<string, any>) => unknown) => cb(prisma));
  });

  it('cria AthleteClaim PENDING quando criador vincula avulso a atleta poolVisible=true', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-creator' });
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'p-avulso', name: 'Carlos', userId: null, mergedIntoId: null, createdByUserId: 'u-creator', identityStatus: 'PROVISIONAL', birthDate: null, age: null })
      .mockResolvedValueOnce({ id: 'p-target', name: 'Carlos Silva', userId: 'u-target', mergedIntoId: null, poolVisible: true, birthDate: new Date('1995-05-10'), age: 30 });
    p.athleteClaim.findFirst.mockResolvedValueOnce(null);
    p.athleteClaim.create.mockResolvedValueOnce({ id: 'claim-1', userId: 'u-target', playerId: 'p-avulso', status: 'PENDING' });

    const res = await linkPoolPost(makeJsonReq('http://localhost/api/athlete-claims/link-pool', {
      avulsoPlayerId: 'p-avulso',
      targetPlayerId: 'p-target',
    }));

    expect(res.status).toBe(201);
    expect(p.athleteClaim.create).toHaveBeenCalledWith({
      data: { userId: 'u-target', playerId: 'p-avulso', status: 'PENDING' },
    });
    expect(mockAudit).toHaveBeenCalledTimes(1);
  });

  it('bloqueia link-pool com 403 se o solicitante não for o criador do avulso', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-intruder' });
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'p-avulso', name: 'Carlos', userId: null, mergedIntoId: null, createdByUserId: 'u-creator', identityStatus: 'PROVISIONAL', birthDate: null, age: null })
      .mockResolvedValueOnce({ id: 'p-target', name: 'Carlos Silva', userId: 'u-target', mergedIntoId: null, poolVisible: true, birthDate: new Date('1995-05-10'), age: 30 });

    const res = await linkPoolPost(makeJsonReq('http://localhost/api/athlete-claims/link-pool', {
      avulsoPlayerId: 'p-avulso',
      targetPlayerId: 'p-target',
    }));

    expect(res.status).toBe(403);
  });

  it('bloqueia link-pool com 404 se o atleta destino tiver poolVisible=false (D1=B)', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-creator' });
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'p-avulso', name: 'Carlos', userId: null, mergedIntoId: null, createdByUserId: 'u-creator', identityStatus: 'PROVISIONAL', birthDate: null, age: null })
      .mockResolvedValueOnce({ id: 'p-target', name: 'Carlos Privado', userId: 'u-target', mergedIntoId: null, poolVisible: false, birthDate: new Date('1995-05-10'), age: 30 });

    const res = await linkPoolPost(makeJsonReq('http://localhost/api/athlete-claims/link-pool', {
      avulsoPlayerId: 'p-avulso',
      targetPlayerId: 'p-target',
    }));

    expect(res.status).toBe(404);
  });

  it('bloqueia link-pool com 403 ECA quando atleta destino é menor de idade', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-creator' });
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'p-avulso', name: 'Joao', userId: null, mergedIntoId: null, createdByUserId: 'u-creator', identityStatus: 'PROVISIONAL', birthDate: null, age: null })
      .mockResolvedValueOnce({ id: 'p-minor', name: 'Joao Jr', userId: 'u-minor', mergedIntoId: null, poolVisible: true, birthDate: new Date('2015-01-01'), age: 11 });

    const res = await linkPoolPost(makeJsonReq('http://localhost/api/athlete-claims/link-pool', {
      avulsoPlayerId: 'p-avulso',
      targetPlayerId: 'p-minor',
    }));

    expect(res.status).toBe(403);
  });

  it('bloqueia auto-aprovação em /respond se claim não veio de link-pool (anti-spoofing)', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-target' });
    p.athleteClaim.findUnique.mockResolvedValueOnce({ id: 'claim-self', userId: 'u-target', playerId: 'p-avulso', status: 'PENDING' });
    p.auditLog.findFirst.mockResolvedValueOnce(null);

    const res = await respondPost(
      makeJsonReq('http://localhost/api/athlete-claims/claim-self/respond', { status: 'APPROVED' }),
      { params: Promise.resolve({ id: 'claim-self' }) },
    );

    expect(res.status).toBe(403);
    expect(mockMergeInTx).not.toHaveBeenCalled();
  });

  it('aprova vínculo em /respond executando mergePlayersInTx quando atleta já possui Player', async () => {
    mockAuth.mockResolvedValueOnce({ id: 'u-target' });
    p.athleteClaim.findUnique.mockResolvedValueOnce({ id: 'claim-1', userId: 'u-target', playerId: 'p-avulso', status: 'PENDING' });
    p.auditLog.findFirst.mockResolvedValueOnce({ id: 'audit-origin' });
    p.athleteClaim.updateMany.mockResolvedValueOnce({ count: 1 });
    p.player.findUnique.mockResolvedValueOnce({ id: 'p-target' });
    mockMergeInTx.mockResolvedValueOnce({ sourceId: 'p-avulso', targetId: 'p-target', mergedIntoId: 'p-target', rewrittenMatches: 2 });

    const res = await respondPost(
      makeJsonReq('http://localhost/api/athlete-claims/claim-1/respond', { status: 'APPROVED' }),
      { params: Promise.resolve({ id: 'claim-1' }) },
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ id: 'claim-1', status: 'APPROVED', mergedIntoId: 'p-target' });
    expect(mockMergeInTx).toHaveBeenCalledWith(prisma, {
      sourceId: 'p-avulso',
      targetId: 'p-target',
      actorUserId: 'u-target',
      excludeClaimId: 'claim-1',
    });
  });
});
