import { filterActiveAssignedNotifications } from '../assigned-filter.logic';
import { prisma } from '@/lib/prisma';
import type { Notification } from '@prisma/client';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: {
      findMany: jest.fn(),
    },
    notification: {
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
  },
}));

describe('filterActiveAssignedNotifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mantém partidas em andamento ou agendadas', async () => {
    const notifs = [
      { id: 'n1', payload: { matchId: 'm1' } },
      { id: 'n2', payload: { matchId: 'm2' } },
    ] as unknown as Notification[];

    (prisma.match.findMany as jest.Mock)
      .mockResolvedValueOnce([
        { id: 'm1', state: 'SCHEDULED' },
        { id: 'm2', state: 'IN_PROGRESS' },
      ])
      .mockResolvedValueOnce([]); // sem derivados finalizados

    const result = await filterActiveAssignedNotifications(notifs, 'user-coach-1');
    expect(result).toHaveLength(2);
    expect(result.map((r) => r.id)).toEqual(['n1', 'n2']);
  });

  it('remove partidas finalizadas (FINISHED) e canceladas (CANCELLED)', async () => {
    const notifs = [
      { id: 'n1', payload: { matchId: 'm1' } },
      { id: 'n2', payload: { matchId: 'm2' } },
    ] as unknown as Notification[];

    (prisma.match.findMany as jest.Mock)
      .mockResolvedValueOnce([
        { id: 'm1', state: 'FINISHED' },
        { id: 'm2', state: 'IN_PROGRESS' },
      ])
      .mockResolvedValueOnce([]);

    const result = await filterActiveAssignedNotifications(notifs, 'user-coach-1');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('n2');
    expect(prisma.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ['n1'] } } }),
    );
  });

  it('remove partida se o treinador já finalizou sua anotação derivada', async () => {
    const notifs = [
      { id: 'n1', payload: { matchId: 'm1' } },
    ] as unknown as Notification[];

    (prisma.match.findMany as jest.Mock)
      .mockResolvedValueOnce([
        { id: 'm1', state: 'IN_PROGRESS' },
      ])
      .mockResolvedValueOnce([
        { sourceMatchId: 'm1', state: 'FINISHED' },
      ]);

    const result = await filterActiveAssignedNotifications(notifs, 'user-coach-1');
    expect(result).toHaveLength(0);
    expect(prisma.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ['n1'] } } }),
    );
  });

  it('oculta designações de clube quando contexto ativo é PARTICULAR', async () => {
    const notifs = [
      { id: 'n1', payload: { matchId: 'm1' } },
    ] as unknown as Notification[];

    const result = await filterActiveAssignedNotifications(notifs, 'user-coach-1', 'PARTICULAR');
    expect(result).toHaveLength(0);
    expect(prisma.match.findMany).not.toHaveBeenCalled();
    expect(prisma.notification.updateMany).not.toHaveBeenCalled();
  });

  it('filtra designações apenas para o CT ativo sem marcar outros CTs como lidos', async () => {
    const notifs = [
      { id: 'n1', payload: { matchId: 'm1' } },
      { id: 'n2', payload: { matchId: 'm2' } },
    ] as unknown as Notification[];

    (prisma.match.findMany as jest.Mock)
      .mockResolvedValueOnce([
        { id: 'm1', state: 'SCHEDULED', ctId: 'ct-1' },
        { id: 'm2', state: 'SCHEDULED', ctId: 'ct-2' },
      ])
      .mockResolvedValueOnce([]);

    const result = await filterActiveAssignedNotifications(notifs, 'user-coach-1', 'ct-1');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('n1');
    expect(prisma.notification.updateMany).not.toHaveBeenCalled();
  });

  it('mantém designações ativas no contexto RESPONSAVEL mesmo quando a partida pertence a um CT', async () => {
    const notifs = [{ id: 'n-resp', payload: { matchId: 'm-ct' } }] as unknown as Notification[];
    (prisma.match.findMany as jest.Mock)
      .mockResolvedValueOnce([{ id: 'm-ct', state: 'SCHEDULED', ctId: 'ct-1' }])
      .mockResolvedValueOnce([]);

    const result = await filterActiveAssignedNotifications(notifs, 'user-resp-1', 'RESPONSAVEL');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('n-resp');
  });
});
