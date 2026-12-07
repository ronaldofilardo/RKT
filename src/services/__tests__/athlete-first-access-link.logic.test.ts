import { describe, it, expect, beforeEach } from '@jest/globals';

const mockPrisma = {
  linkInvite: { create: jest.fn() },
  passwordResetRequest: { updateMany: jest.fn(), create: jest.fn() },
  user: { update: jest.fn() },
};

jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));

describe('issueAthleteFirstAccessLink', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.passwordResetRequest.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.passwordResetRequest.create.mockResolvedValue({});
    mockPrisma.linkInvite.create.mockResolvedValue({});
    mockPrisma.user.update.mockResolvedValue({});
  });

  it('gera link e cria PasswordResetRequest para atleta particular (sem ctId)', async () => {
    const { issueAthleteFirstAccessLink } = await import('../athlete-first-access-link.logic');
    const res = await issueAthleteFirstAccessLink({
      userId: 'u-atleta-1',
      userEmail: 'atleta@teste.com',
      ctId: null,
      issuedByUserId: 'u-coach-1',
    });

    expect(res.token).toBeDefined();
    expect(res.expiresAt).toBeInstanceOf(Date);
    expect(mockPrisma.linkInvite.create).not.toHaveBeenCalled();
    expect(mockPrisma.passwordResetRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'u-atleta-1',
          status: 'LINK_ISSUED',
        }),
      }),
    );
    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'u-atleta-1' },
        data: expect.objectContaining({ mustChangePassword: true }),
      }),
    );
  });

  it('cria LinkInvite quando ctId é fornecido (atleta de clube)', async () => {
    const { issueAthleteFirstAccessLink } = await import('../athlete-first-access-link.logic');
    const res = await issueAthleteFirstAccessLink({
      userId: 'u-atleta-2',
      userEmail: 'atleta2@teste.com',
      ctId: 'ct-clube-1',
      issuedByUserId: 'u-coach-1',
    });

    expect(res.token).toBeDefined();
    expect(mockPrisma.linkInvite.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          ctId: 'ct-clube-1',
          kind: 'ATLETA',
        }),
      }),
    );
  });

  it('revoga LINK_ISSUED anteriores e cria novo registro preservando histórico', async () => {
    const { issueAthleteFirstAccessLink } = await import('../athlete-first-access-link.logic');

    await issueAthleteFirstAccessLink({
      userId: 'u-atleta-1',
      userEmail: 'atleta@teste.com',
      ctId: null,
    });

    expect(mockPrisma.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u-atleta-1', status: 'LINK_ISSUED' },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
    expect(mockPrisma.passwordResetRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: 'u-atleta-1', status: 'LINK_ISSUED' }),
      }),
    );
  });
});
