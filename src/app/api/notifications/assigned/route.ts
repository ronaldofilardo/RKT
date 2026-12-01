import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { prisma } from '@/lib/prisma';
import { reportApiError } from '@/lib/api.logic';
import { logger } from '@/lib/logger';
import { filterActiveAssignedNotifications } from './assigned-filter.logic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ actor }) => {
    try {
      if (
        actor.activeContextId === 'PARTICULAR' ||
        actor.activeArea === 'TREINADOR_AVULSO' ||
        actor.activeArea === 'ATLETA'
      ) {
        return NextResponse.json([]);
      }

      const notifications = await prisma.notification.findMany({
        where: {
          recipientId: actor.userId,
          type: 'ASSIGNED_TO_ANNOTATE',
          readAt: null,
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });

      const activeNotifications = await filterActiveAssignedNotifications(
        notifications,
        actor.userId,
        actor.activeContextId,
      );
      return NextResponse.json(activeNotifications);
    } catch (error) {
      logger.error('[NOTIFICATIONS ASSIGNED GET]', error);
      return reportApiError(error);
    }
  });
}
