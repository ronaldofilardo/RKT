import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { isProtectedTarget } from '@/app/api/support/access-requests/support-access.logic';
import { getProfiles } from '@/core/access';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withAccessHandler(request, 'support:account:assist', null, async ({ user, actor }) => {
    try {
      const resetReq = await prisma.passwordResetRequest.findUnique({
        where: { id },
        select: { id: true, userId: true, status: true },
      });
      if (!resetReq || resetReq.status !== 'PENDING') {
        return NextResponse.json({ error: 'REQUEST_NOT_FOUND' }, { status: 404 });
      }

      const isCallerAdmin = getProfiles(actor).includes('ADMIN');
      if (!isCallerAdmin && (await isProtectedTarget(resetReq.userId))) {
        return NextResponse.json(
          { error: 'TARGET_NOT_ELIGIBLE', message: 'Suporte não pode rejeitar reset para contas protegidas' },
          { status: 403 },
        );
      }

      const updated = await prisma.passwordResetRequest.updateMany({
        where: { id, status: 'PENDING' },
        data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null, issuedByUserId: user.id },
      });
      if (updated.count !== 1) {
        return NextResponse.json({ error: 'REQUEST_NOT_FOUND' }, { status: 404 });
      }

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          action: 'PASSWORD_RESET_REQUEST_REJECTED',
          resourceType: 'PasswordResetRequest',
          resourceId: id,
        },
      });

      return NextResponse.json({ message: 'Pedido rejeitado.' }, { status: 200 });
    } catch (error) {
      logger.error('[SUPPORT REJECT RESET POST]', error);
      return reportApiError(error);
    }
  });
}
