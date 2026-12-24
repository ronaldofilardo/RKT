const mockWithAccessHandler = jest.fn();
const mockLinkFindUnique = jest.fn();
const mockLinkUpdateMany = jest.fn();
const mockAuditCreate = jest.fn();
const mockInvalidateActor = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/services/accessService', () => ({
  invalidateActor: (...args: unknown[]) => mockInvalidateActor(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: {
      findUnique: (...args: unknown[]) => mockLinkFindUnique(...args),
      updateMany: (...args: unknown[]) => mockLinkUpdateMany(...args),
    },
    auditLog: { create: (...args: unknown[]) => mockAuditCreate(...args) },
  },
}));

import { NextRequest } from 'next/server';
import { PATCH, DELETE } from '../route';

function callPatch(id: string, body: unknown) {
  return PATCH(new NextRequest(`http://localhost/api/coach-athlete-links/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }), { params: Promise.resolve({ id }) });
}

function callDelete(id: string) {
  return DELETE(new NextRequest(`http://localhost/api/coach-athlete-links/${id}`, { method: 'DELETE' }), {
    params: Promise.resolve({ id }),
  });
}

describe('/api/coach-athlete-links/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _resolver, handler) =>
      handler({ user: { id: 'u-1' } }),
    );
  });

  it('PATCH retorna 400 para status inválido', async () => {
    const res = await callPatch('l-1', { status: 'INVALID' });
    expect(res.status).toBe(400);
  });

  it('PATCH retorna 404 quando solicitação não está PENDING', async () => {
    mockLinkFindUnique.mockResolvedValueOnce({ coachUserId: 'c-1', playerId: 'p-1', status: 'ACTIVE' });
    const res = await callPatch('l-1', { status: 'ACTIVE' });
    expect(res.status).toBe(404);
  });

  it('PATCH retorna 409 em corrida já decidida', async () => {
    mockLinkFindUnique.mockResolvedValueOnce({ coachUserId: 'c-1', playerId: 'p-1', status: 'PENDING' });
    mockLinkUpdateMany.mockResolvedValueOnce({ count: 0 });
    const res = await callPatch('l-1', { status: 'ACTIVE' });
    expect(res.status).toBe(409);
  });

  it('PATCH retorna 200, registra auditoria e invalida actor', async () => {
    mockLinkFindUnique.mockResolvedValueOnce({ coachUserId: 'c-1', playerId: 'p-1', status: 'PENDING' });
    mockLinkUpdateMany.mockResolvedValueOnce({ count: 1 });
    const res = await callPatch('l-1', { status: 'ACTIVE' });
    expect(res.status).toBe(200);
    expect(mockAuditCreate).toHaveBeenCalled();
    expect(mockInvalidateActor).toHaveBeenCalledWith('c-1');
  });

  it('DELETE retorna 404 quando vínculo ativo não existe', async () => {
    mockLinkUpdateMany.mockResolvedValueOnce({ count: 0 });
    const res = await callDelete('l-1');
    expect(res.status).toBe(404);
  });

  it('DELETE retorna 200 e encerra vínculo ativo', async () => {
    mockLinkUpdateMany.mockResolvedValueOnce({ count: 1 });
    mockLinkFindUnique.mockResolvedValueOnce({ playerId: 'p-1' });
    const res = await callDelete('l-1');
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toEqual({ ended: true });
    expect(mockInvalidateActor).toHaveBeenCalledWith('u-1');
  });
});
