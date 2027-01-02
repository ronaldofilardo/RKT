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
    handler({ user: { id: 'u-parent' } }),
}));

import { POST } from '../route';

describe('POST /api/guardians/link/[id]/confirm', () => {
  beforeEach(() => jest.clearAllMocks());

  it('ativa o vínculo (status ACTIVE) e grava confirmedAt ao confirmar', async () => {
    mockFindUnique.mockResolvedValue({
      id: 'gl-1',
      guardianUserId: 'u-parent',
      status: 'INVITED',
      player: { userId: 'u-minor' },
    });
    mockUpdate.mockResolvedValue({ id: 'gl-1', status: 'ACTIVE', confirmedAt: new Date() });

    const req = new NextRequest('http://localhost/api/guardians/link/gl-1/confirm', { method: 'POST' });
    const res = await POST(req, { params: Promise.resolve({ id: 'gl-1' }) });

    expect(res.status).toBe(200);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: 'gl-1' },
      data: { confirmedAt: expect.any(Date), status: 'ACTIVE' },
    });
  });
});
