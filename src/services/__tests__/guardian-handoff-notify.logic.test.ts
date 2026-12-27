import { notifyMinorWithoutGuardian } from '../guardian-handoff-notify.logic';

describe('notifyMinorWithoutGuardian', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');

  it('notifica gestores ativos e treinadores deduplicados', async () => {
    const createMany = jest.fn().mockResolvedValue({ count: 2 });
    const tx = {
      playerCT: { findMany: jest.fn().mockResolvedValue([{ ctId: 'ct-1' }]) },
      coachAthleteLink: { findMany: jest.fn().mockResolvedValue([{ coachUserId: 'u-coach' }, { coachUserId: 'u-gestor' }]) },
      membership: { findMany: jest.fn().mockResolvedValue([{ userId: 'u-gestor' }]) },
      notification: { createMany },
    } as never;

    const count = await notifyMinorWithoutGuardian(tx, { playerId: 'p-1', playerName: 'Menor', handoffInviteId: 'inv-1' }, now);
    expect(count).toBe(2);
    expect(createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({ recipientId: 'u-gestor', type: 'MINOR_WITHOUT_GUARDIAN' }),
          expect.objectContaining({ recipientId: 'u-coach', type: 'MINOR_WITHOUT_GUARDIAN' }),
        ]),
      }),
    );
  });

  it('retorna 0 sem chamar createMany quando não há destinatários', async () => {
    const createMany = jest.fn();
    const tx = {
      playerCT: { findMany: jest.fn().mockResolvedValue([]) },
      coachAthleteLink: { findMany: jest.fn().mockResolvedValue([]) },
      membership: { findMany: jest.fn() },
      notification: { createMany },
    } as never;

    const count = await notifyMinorWithoutGuardian(tx, { playerId: 'p-1', playerName: 'Menor', handoffInviteId: null }, now);
    expect(count).toBe(0);
    expect(createMany).not.toHaveBeenCalled();
  });
});
