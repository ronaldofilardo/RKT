jest.mock('@/lib/prisma', () => {
  const mock: Record<string, any> = {
    athleteClaim: { findUnique: jest.fn(), updateMany: jest.fn() },
    player: { findUnique: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
  };
  mock.$transaction = jest.fn(async (cb: (tx: Record<string, any>) => unknown) => cb(mock));
  return { prisma: mock };
});
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: jest.fn((_req: unknown, _perm: unknown, _ctx: unknown, handler: (arg: any) => unknown) =>
    handler({ user: { id: 'u-support' } }),
  ),
}));
jest.mock('@/services/player-merge.logic', () => ({
  mergePlayersInTx: jest.fn(),
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { mergePlayersInTx } from '@/services/player-merge.logic';
import { writeAuditLog } from '@/services/audit-log.service';
import { POST } from '../route';

const p = prisma as any;
const mockMergeInTx = mergePlayersInTx as jest.MockedFunction<any>;
const mockAudit = writeAuditLog as jest.MockedFunction<any>;

function makeReq(status: 'APPROVED' | 'REJECTED') {
  return new NextRequest('http://localhost/api/support/athlete-claims/c-1/decide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

describe('POST /api/support/athlete-claims/[id]/decide', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    p.$transaction.mockImplementation(async (cb: (tx: Record<string, any>) => unknown) => cb(prisma));
  });

  it('delega para mergePlayersInTx evitando P2002 quando usuário já possui Player', async () => {
    p.athleteClaim.findUnique.mockResolvedValueOnce({
      id: 'c-1', userId: 'u-ath', playerId: 'p-avulso', status: 'PENDING',
    });
    p.athleteClaim.updateMany.mockResolvedValueOnce({ count: 1 });
    p.player.findUnique.mockResolvedValueOnce({ id: 'p-own' });
    mockMergeInTx.mockResolvedValueOnce({
      sourceId: 'p-avulso', targetId: 'p-own', mergedIntoId: 'p-own', rewrittenMatches: 3,
    });

    const res = await POST(makeReq('APPROVED'), { params: Promise.resolve({ id: 'c-1' }) });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.mergedIntoId).toBe('p-own');
    expect(mockMergeInTx).toHaveBeenCalledWith(prisma, {
      sourceId: 'p-avulso',
      targetId: 'p-own',
      actorUserId: 'u-support',
      excludeClaimId: 'c-1',
    });
    expect(p.player.update).not.toHaveBeenCalled();
    expect(mockAudit).toHaveBeenCalledTimes(1);
  });

  it('promove identityStatus=CONFIRMED in-place quando usuário ainda não possui Player', async () => {
    p.athleteClaim.findUnique.mockResolvedValueOnce({
      id: 'c-2', userId: 'u-new', playerId: 'p-avulso', status: 'PENDING',
    });
    p.athleteClaim.updateMany.mockResolvedValueOnce({ count: 1 });
    p.player.findUnique.mockResolvedValueOnce(null);
    p.player.updateMany.mockResolvedValueOnce({ count: 1 });

    const res = await POST(makeReq('APPROVED'), { params: Promise.resolve({ id: 'c-2' }) });

    expect(res.status).toBe(200);
    expect(p.player.updateMany).toHaveBeenCalledWith({
      where: { id: 'p-avulso', userId: null, mergedIntoId: null },
      data: { userId: 'u-new', identityStatus: 'CONFIRMED' },
    });
    expect(mockMergeInTx).not.toHaveBeenCalled();
  });

  it('retorna 409 quando mergePlayersInTx bloqueia por partida IN_PROGRESS', async () => {
    p.athleteClaim.findUnique.mockResolvedValueOnce({
      id: 'c-3', userId: 'u-ath', playerId: 'p-avulso', status: 'PENDING',
    });
    p.athleteClaim.updateMany.mockResolvedValueOnce({ count: 1 });
    p.player.findUnique.mockResolvedValueOnce({ id: 'p-own' });
    mockMergeInTx.mockRejectedValueOnce(new Error('MERGE_MATCH_IN_PROGRESS'));

    const res = await POST(makeReq('APPROVED'), { params: Promise.resolve({ id: 'c-3' }) });

    expect(res.status).toBe(409);
  });
});
