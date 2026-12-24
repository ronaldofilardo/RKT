const mockWithAccessHandler = jest.fn();
const mockFindMany = jest.fn();
const mockCreate = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    tournament: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { GET, POST } from '../route';

function callGet(id: string) {
  return GET(new NextRequest(`http://localhost/api/cts/${id}/tournaments`), { params: Promise.resolve({ id }) });
}

function callPost(id: string, body: unknown) {
  return POST(new NextRequest(`http://localhost/api/cts/${id}/tournaments`, {
    method: 'POST',
    body: JSON.stringify(body),
  }), { params: Promise.resolve({ id }) });
}

describe('/api/cts/[id]/tournaments', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _resolver, handler) =>
      handler({ user: { id: 'u-1' } }),
    );
  });

  it('GET lista torneios ativos do CT', async () => {
    mockFindMany.mockResolvedValueOnce([{ id: 't-1', name: 'Open' }]);
    const res = await callGet('ct-1');
    expect(res.status).toBe(200);
    expect((await res.json()).items).toEqual([{ id: 't-1', name: 'Open' }]);
  });

  it('POST retorna 400 para nome inválido', async () => {
    expect((await callPost('ct-1', { name: 'A' })).status).toBe(400);
  });

  it('POST retorna 201 ao criar torneio', async () => {
    mockCreate.mockResolvedValueOnce({ id: 't-1', name: 'Copa' });
    const res = await callPost('ct-1', { name: 'Copa' });
    expect(res.status).toBe(201);
    expect((await res.json()).id).toBe('t-1');
  });

  it('POST retorna 409 em P2002 (torneio duplicado)', async () => {
    const err = new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: '5.17.0' });
    mockCreate.mockRejectedValueOnce(err);
    expect((await callPost('ct-1', { name: 'Copa' })).status).toBe(409);
  });

  it('POST retorna 500 em erro inesperado', async () => {
    mockCreate.mockRejectedValueOnce(new Error('db down'));
    expect((await callPost('ct-1', { name: 'Copa' })).status).toBe(500);
  });
});
