const mockWithAccessHandler = jest.fn();
const mockFindMany = jest.fn();
const mockCreate = jest.fn();
const mockReportApiError = jest.fn();

jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (...args: unknown[]) => mockWithAccessHandler(...args),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    linkInvite: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));
jest.mock('@/lib/api.logic', () => ({
  reportApiError: (...args: unknown[]) => mockReportApiError(...args),
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

import { NextRequest, NextResponse } from 'next/server';
import { GET, POST } from '../route';

const GESTOR_ACTOR = {
  memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE', preset: null }],
};

function makePost(body: unknown) {
  return new NextRequest('http://localhost/api/link-invites', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

describe('/api/link-invites', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWithAccessHandler.mockImplementation((_req, _action, _resolver, handler) =>
      handler({ user: { id: 'u-1' }, actor: GESTOR_ACTOR }),
    );
    mockReportApiError.mockReturnValue(NextResponse.json({ error: 'INTERNAL' }, { status: 500 }));
  });

  it('GET lista convites do CT gerenciado pelo gestor', async () => {
    mockFindMany.mockResolvedValueOnce([{ id: 'inv-1' }]);
    const res = await GET(new NextRequest('http://localhost/api/link-invites?ctId=ct-1'));
    expect(res.status).toBe(200);
    expect(mockFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { ctId: 'ct-1' },
      take: 100,
    }));
  });

  it('POST retorna 400 para payload inválido', async () => {
    expect((await POST(makePost({ ctId: '', kind: 'INVALID' }))).status).toBe(400);
  });

  it('POST retorna 403 quando não-gestor tenta convidar GESTOR', async () => {
    mockWithAccessHandler.mockImplementationOnce((_req, _action, _resolver, handler) =>
      handler({ user: { id: 'u-1' }, actor: { memberships: [] } }),
    );
    expect((await POST(makePost({ ctId: 'ct-1', kind: 'GESTOR' }))).status).toBe(403);
  });

  it('POST retorna 201 com id, token e code ao criar convite', async () => {
    mockCreate.mockResolvedValueOnce({ id: 'inv-new' });
    const res = await POST(makePost({ ctId: 'ct-1', kind: 'ATLETA', expiresInDays: 7 }));
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.id).toBe('inv-new');
    expect(body.token).toBeTruthy();
    expect(body.code).toBeTruthy();
  });

  it('GET delega erro inesperado para reportApiError (500)', async () => {
    mockFindMany.mockRejectedValueOnce(new Error('boom'));
    const res = await GET(new NextRequest('http://localhost/api/link-invites'));
    expect(res.status).toBe(500);
    expect(mockReportApiError).toHaveBeenCalled();
  });
});
