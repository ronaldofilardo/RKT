import { prisma } from '@/lib/prisma';
import { getGestorAthletesList } from '../athletes-get.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: { playerCT: { findMany: jest.fn() } },
}));

describe('getGestorAthletesList (ENDED)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('filtra status ENDED e mascara dados civis conforme LGPD', async () => {
    (prisma.playerCT.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'pct-1',
        status: 'ENDED',
        since: new Date('2025-01-10T00:00:00.000Z'),
        endedAt: new Date('2026-03-01T00:00:00.000Z'),
        endedReason: 'SELF_UNLINK',
        player: {
          id: 'p-1',
          name: 'Ana Silva',
          cpf: '12345678901',
          cpfLast2: '01',
          email: 'ana@example.com',
          user: { id: 'u-1', name: 'Ana Silva', cpf: '12345678901', email: 'ana@example.com', mustChangePassword: false },
          guardianLinks: [{ relation: 'MAE', confirmedAt: new Date(), guardian: { name: 'Maria', cpf: '99988877766', email: 'm@example.com', mustChangePassword: false } }],
          guardianInvites: [{ preGuardianPhone: '11999999999' }],
          consentRecords: [{ id: 'c-1' }],
        },
      },
    ]);

    const res = await getGestorAthletesList('ct-1', 50, 0, 'ENDED');
    expect(prisma.playerCT.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ctId: 'ct-1', status: 'ENDED' } }),
    );
    expect(res.items[0].clubStatus).toBe('ENDED');
    expect(res.items[0].player.name).toBe('Ana Silva');
    expect(res.items[0].player.cpf).toBeNull();
    expect(res.items[0].player.email).toBeNull();
    expect(res.items[0].player.guardianCpf).toBeNull();
    expect(res.items[0].player.guardianPhone).toBeNull();
    expect(res.items[0].player.user).toBeNull();
  });
});
