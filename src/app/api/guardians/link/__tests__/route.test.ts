import { NextRequest } from 'next/server';

const mockPlayerFindUnique = jest.fn();
const mockLinkFindFirst = jest.fn();
const mockLinkCreate = jest.fn();

jest.mock('@/lib/prisma', () => {
  const prismaMock = {
    player: { findUnique: (...args: unknown[]) => mockPlayerFindUnique(...args) },
    guardianLink: {
      findFirst: (...args: unknown[]) => mockLinkFindFirst(...args),
      create: (...args: unknown[]) => mockLinkCreate(...args),
    },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock)),
  };
  return { prisma: prismaMock };
});
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _cap: unknown, _res: unknown, handler: (ctx: unknown) => unknown) =>
    handler({
      user: { id: 'u-parent' },
      actor: {
        userId: 'u-parent', isActive: true, canOperate: true,
        memberships: [], athletePlayerId: null, athleteCtIds: [],
        guardianOfPlayerIds: [], followedPlayerIds: [],
      },
    }),
}));

import { POST } from '../route';

describe('POST /api/guardians/link', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna 409 se já existir responsável legal ativo (monotutela)', async () => {
    mockPlayerFindUnique.mockResolvedValue({ userId: 'u-minor' });
    mockLinkFindFirst.mockResolvedValue({ id: 'gl-active' });
    const req = new NextRequest('http://localhost/api/guardians/link', {
      method: 'POST',
      body: JSON.stringify({ playerId: 'p-1', relation: 'PAI' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(409);
    expect(mockLinkCreate).not.toHaveBeenCalled();
  });

  it('cria vínculo explicitamente como INVITED (nunca ACTIVE)', async () => {
    mockPlayerFindUnique.mockResolvedValue({ userId: 'u-minor' });
    mockLinkFindFirst.mockResolvedValue(null);
    mockLinkCreate.mockResolvedValue({ id: 'gl-new', status: 'INVITED' });
    const req = new NextRequest('http://localhost/api/guardians/link', {
      method: 'POST',
      body: JSON.stringify({ playerId: 'p-1', relation: 'MAE' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(mockLinkCreate).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'INVITED' }) }),
    );
  });
});
