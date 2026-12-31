jest.mock('@/lib/prisma', () => ({
  prisma: {
    matchAssignedCoach: { findMany: jest.fn() },
    match: { findMany: jest.fn() },
    notification: { findMany: jest.fn(), updateMany: jest.fn() },
  },
}));

import { prisma } from '@/lib/prisma';
import { markAllAssignedNotificationsRead } from '../finish-notify.logic';

describe('markAllAssignedNotificationsRead recipient scoping', () => {
  beforeEach(() => jest.clearAllMocks());

  it('não consulta Notification quando não há treinadores designados', async () => {
    (prisma.matchAssignedCoach.findMany as jest.Mock).mockResolvedValueOnce([]);
    (prisma.match.findMany as jest.Mock).mockResolvedValueOnce([]);

    await markAllAssignedNotificationsRead(['m-1']);
    expect(prisma.notification.findMany).not.toHaveBeenCalled();
  });

  it('filtra Notification por recipientId IN destinatários designados', async () => {
    (prisma.matchAssignedCoach.findMany as jest.Mock).mockResolvedValueOnce([{ coachId: 'c-1' }]);
    (prisma.match.findMany as jest.Mock).mockResolvedValueOnce([{ assignedCoachId: 'c-2' }]);
    (prisma.notification.findMany as jest.Mock).mockResolvedValueOnce([
      { id: 'n-1', payload: { matchId: 'm-1' } },
    ]);
    (prisma.notification.updateMany as jest.Mock).mockResolvedValueOnce({ count: 1 });

    await markAllAssignedNotificationsRead(['m-1']);

    expect(prisma.notification.findMany).toHaveBeenCalledWith({
      where: {
        recipientId: { in: ['c-1', 'c-2'] },
        type: 'ASSIGNED_TO_ANNOTATE',
        readAt: null,
      },
    });
    expect(prisma.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: ['n-1'] } } }),
    );
  });
});
