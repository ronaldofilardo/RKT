import { NextRequest } from 'next/server';

const mockUserUpdate = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: { user: { update: (...a: unknown[]) => mockUserUpdate(...a) } },
}));
jest.mock('@/lib/access-handler', () => ({
  withAccessHandler: (_req: unknown, _act: unknown, _res: unknown, handler: (ctx: unknown) => Promise<Response>) =>
    handler({ user: { id: 'u-1' }, actor: { id: 'u-1' } }),
}));

describe('POST /api/auth/onboarding/complete', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('grava onboardedAt no usuário autenticado e retorna ISO string', async () => {
    const dt = new Date('2026-12-07T15:00:00.000Z');
    mockUserUpdate.mockResolvedValue({ onboardedAt: dt });

    const { POST } = await import('../route');
    const res = await POST(new NextRequest('http://localhost/api/auth/onboarding/complete', { method: 'POST' }));

    expect(res.status).toBe(200);
    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: 'u-1' },
      data: { onboardedAt: expect.any(Date) },
      select: { onboardedAt: true },
    });
    expect(await res.json()).toEqual({ data: { onboardedAt: '2026-12-07T15:00:00.000Z' } });
  });
});
