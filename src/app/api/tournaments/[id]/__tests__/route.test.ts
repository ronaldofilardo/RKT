const mockWithAccessHandler = jest.fn();
const mockTransaction = jest.fn();
const mockTournamentFindUnique = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    tournament: { findUnique: (...args: unknown[]) => mockTournamentFindUnique(...args) },
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { PATCH } from '../route';

function callPatch(id: string, body: unknown) {
  return PATCH(new NextRequest(`http://localhost/api/tournaments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }), { params: Promise.resolve({ id }) });
}

describe('PATCH /api/tournaments/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _resolver, handler) => handler({}));
  });

  it('retorna 400 para payload vazio', async () => {
    expect((await callPatch('t-1', {})).status).toBe(400);
  });

  it('atualiza torneio e propaga novo nome para matches', async () => {
    const update = jest.fn().mockResolvedValue({ id: 't-1', name: 'Novo Nome' });
    const updateMany = jest.fn().mockResolvedValue({ count: 2 });
    mockTransaction.mockImplementationOnce((fn) => fn({ tournament: { update }, match: { updateMany } }));
    const res = await callPatch('t-1', { name: 'Novo Nome' });
    expect(res.status).toBe(200);
    expect(updateMany).toHaveBeenCalledWith({
      where: { tournamentId: 't-1' },
      data: { tournamentName: 'Novo Nome' },
    });
  });

  it('atualiza status sem tocar em matches', async () => {
    const update = jest.fn().mockResolvedValue({ id: 't-1', status: 'ARCHIVED' });
    const updateMany = jest.fn();
    mockTransaction.mockImplementationOnce((fn) => fn({ tournament: { update }, match: { updateMany } }));
    const res = await callPatch('t-1', { status: 'ARCHIVED' });
    expect(res.status).toBe(200);
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('retorna 409 em P2002 (nome duplicado)', async () => {
    const err = new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: '5.17.0' });
    mockTransaction.mockRejectedValueOnce(err);
    expect((await callPatch('t-1', { name: 'Dup' })).status).toBe(409);
  });
});
