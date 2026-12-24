import { NextRequest } from 'next/server';

const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();

jest.mock('@/lib/prisma', () => {
  const prismaMock = {
    guardianLink: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock)),
  };
  return { prisma: prismaMock };
});
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _cap: unknown, _res: unknown, handler: (ctx: unknown) => unknown) =>
    handler({
      user: { id: 'u-caller' },
      actor: {
        userId: 'u-caller', isActive: true, canOperate: true,
        memberships: [{ kind: 'GESTOR', preset: null, ctId: 'ct-1', status: 'ACTIVE' }],
        athletePlayerId: null, athleteCtIds: [], guardianOfPlayerIds: [], followedPlayerIds: [],
      },
    }),
}));

import { PATCH } from '../route';

describe('PATCH /api/guardians/link/[id]', () => {
  beforeEach(() => jest.clearAllMocks());

  it('bloqueia com 403 quando menor tenta auto-revogar sua própria tutela', async () => {
    mockFindUnique.mockResolvedValue({
      id: 'gl-1',
      guardianUserId: 'u-parent',
      player: { userId: 'u-caller', birthDate: new Date('2015-01-01') },
    });
    const req = new NextRequest('http://localhost/api/guardians/link/gl-1', { method: 'PATCH' });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'gl-1' }) });
    expect(res.status).toBe(403);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('bloqueia com 403 quando GESTOR tenta revogar vínculo de tutela', async () => {
    mockFindUnique.mockResolvedValue({
      id: 'gl-1',
      guardianUserId: 'u-parent',
      player: { userId: 'u-minor', birthDate: new Date('2015-01-01') },
    });
    const req = new NextRequest('http://localhost/api/guardians/link/gl-1', { method: 'PATCH' });
    const res = await PATCH(req, { params: Promise.resolve({ id: 'gl-1' }) });
    expect(res.status).toBe(403);
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});
