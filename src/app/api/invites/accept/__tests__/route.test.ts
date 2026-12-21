import { createHash } from 'crypto';
import { NextRequest } from 'next/server';

const mockFindFirst = jest.fn();
const mockUpdateMany = jest.fn();
const mockMembershipCreate = jest.fn();
const mockUserUpdate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    linkInvite: { findFirst: (...args: unknown[]) => mockFindFirst(...args) },
    player: { findFirst: jest.fn() },
    $transaction: jest.fn((cb: (tx: unknown) => unknown) =>
      cb({
        linkInvite: { updateMany: (...args: unknown[]) => mockUpdateMany(...args) },
        membership: { create: (...args: unknown[]) => mockMembershipCreate(...args) },
        user: { update: (...args: unknown[]) => mockUserUpdate(...args) },
      }),
    ),
  },
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _cap: unknown, _res: unknown, handler: (ctx: unknown) => unknown) =>
    handler({ user: { id: 'u-1' } }),
}));

import { POST } from '../route';

describe('POST /api/invites/accept — código obrigatório e TOCTOU', () => {
  beforeEach(() => jest.clearAllMocks());

  const codeHash = createHash('sha256').update('123456').digest('hex');

  it('retorna 400 INVALID_CODE quando code é omitido e invite.codeHash está preenchido', async () => {
    mockFindFirst.mockResolvedValue({ id: 'inv-1', kind: 'TREINADOR', ctId: 'ct-1', codeHash });
    const req = new NextRequest('http://localhost/api/invites/accept', {
      method: 'POST',
      body: JSON.stringify({ token: 'tok-valid-12345' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('INVALID_CODE');
    expect(mockUpdateMany).not.toHaveBeenCalled();
  });

  it('retorna 409 quando convite já foi consumido em corrida (count=0)', async () => {
    mockFindFirst.mockResolvedValue({ id: 'inv-1', kind: 'TREINADOR', ctId: 'ct-1', codeHash });
    mockUpdateMany.mockResolvedValue({ count: 0 });
    const req = new NextRequest('http://localhost/api/invites/accept', {
      method: 'POST',
      body: JSON.stringify({ token: 'tok-valid-12345', code: '123456' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(409);
    expect(mockMembershipCreate).not.toHaveBeenCalled();
  });
});
