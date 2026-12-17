import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAccessHandler } from '@/lib/access-handler';
import { prisma } from '@/lib/prisma';
import { canReadMatch } from '@/core/access';
import { getMatchAccess } from '@/services/match-access-service';
import { flexibleIdValidator } from '@/schemas/common';
import { logger } from '@/lib/logger';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, null, null, async ({ actor }) => {
    try {
      const parsed = ParamsSchema.safeParse(await params);
      if (!parsed.success) {
        return NextResponse.json({ error: 'INVALID_PARAMS' }, { status: 400 });
      }
      const { id } = parsed.data;
      const [match, matchAccess] = await Promise.all([
        prisma.match.findFirst({
          where: { id, deletedAt: null },
          select: { id: true, state: true, openForAnnotation: true },
        }),
        getMatchAccess(id),
      ]);

      if (!match || !matchAccess) {
        return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
      }
      if (!canReadMatch(actor, matchAccess)) {
        return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
      }

      return NextResponse.json(
        { data: match },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    } catch (error) {
      logger.error('[MATCH STATUS GET]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
