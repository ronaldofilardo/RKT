import { AUTH_USER_SELECT } from '../authenticate-select.logic';
import { authenticateUserDetailed } from '../authenticate';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { user: { findUnique: jest.fn() } },
}));

describe('AUTH_USER_SELECT em authenticateUserDetailed', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('expõe explicitamente apenas os campos necessários ao login', () => {
    expect(Object.keys(AUTH_USER_SELECT).sort()).toEqual([
      'athleteProfile',
      'cpf',
      'deletionRequestedAt',
      'deletionScheduledFor',
      'email',
      'id',
      'isActive',
      'mustChangePassword',
      'name',
      'onboardedAt',
      'passwordHash',
      'role',
      'sessionVersion',
    ]);
  });

  it('passa select: AUTH_USER_SELECT ao consultar usuário no Prisma', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    await authenticateUserDetailed('user@rkt.com', '12345678');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'user@rkt.com' },
      select: AUTH_USER_SELECT,
    });
  });
});
