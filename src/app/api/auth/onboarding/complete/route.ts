import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

export async function POST(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { onboardedAt: new Date() },
        select: { onboardedAt: true },
      });
      return NextResponse.json(
        { data: { onboardedAt: updated.onboardedAt?.toISOString() ?? null } },
        { status: 200 },
      );
    } catch (error) {
      logger.error('[AUTH ONBOARDING COMPLETE POST]', error);
      return reportApiError(error);
    }
  });
}
