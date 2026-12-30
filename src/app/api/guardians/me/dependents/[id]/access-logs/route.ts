import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth-credentials.logic';
import { prisma } from '@/lib/prisma';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await getUserFromRequest(request);
    if (!auth?.id) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const { id: playerId } = await params;
    const link = await withMinorTenantTx(
      { userId: auth.id, activeArea: 'RESPONSAVEL' },
      (tx) =>
        tx.guardianLink.findFirst({
          where: { guardianUserId: auth.id, playerId, status: 'ACTIVE', revokedAt: null },
          include: {
            player: {
              select: {
                id: true,
                name: true,
                userId: true,
                user: { select: { id: true, email: true, mustChangePassword: true, createdAt: true } },
              },
            },
          },
        }),
    );

    if (!link) {
      const adult = typeof prisma.player?.findFirst === 'function'
        ? await prisma.player.findFirst({
            where: { id: playerId, createdByUserId: auth.id, guardianGate: 'FAMILY_ADULT' as any },
            select: { user: { select: { email: true, mustChangePassword: true, createdAt: true } } },
          })
        : null;
      if (!adult) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem tutela ativa sobre o menor.' }, { status: 403 });
      }
      // LGPD: adultos 18+ têm privacidade plena — nunca expor histórico de login/logout ao titular do plano.
      return NextResponse.json({
        account: adult.user
          ? { hasAccount: true, email: adult.user.email, mustChangePassword: adult.user.mustChangePassword, createdAt: adult.user.createdAt.toISOString() }
          : { hasAccount: false, email: null, mustChangePassword: true, createdAt: null },
        logs: [],
        adultPrivacyRestricted: true,
      });
    }

    const minorUser = link.player.user;
    if (!minorUser) {
      return NextResponse.json({
        account: { hasAccount: false, email: null, mustChangePassword: true, createdAt: null },
        logs: [],
      });
    }

    const rawLogs = await prisma.auditLog.findMany({
      where: {
        actorUserId: minorUser.id,
        action: { in: ['USER_LOGIN', 'USER_LOGOUT', 'ACCOUNT_ACTIVATED'] },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: { id: true, action: true, createdAt: true, meta: true },
    });

    const logs = rawLogs.map((l) => ({
      id: l.id,
      action: l.action,
      createdAt: l.createdAt.toISOString(),
      userAgent: (l.meta as Record<string, any>)?.userAgent ?? 'Aplicativo RKT',
    }));

    return NextResponse.json({
      account: {
        hasAccount: true,
        email: minorUser.email,
        mustChangePassword: minorUser.mustChangePassword,
        createdAt: minorUser.createdAt.toISOString(),
      },
      logs,
    });
  } catch (error) {
    logger.error('[GUARDIAN ACCESS LOGS GET]', error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
