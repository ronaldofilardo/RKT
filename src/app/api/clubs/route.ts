import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { safeRevalidateTag } from '@/lib/server-cache.logic';
import { CLUBS_CACHE_TAG, listClubsCached } from '@/services/clubs-cache.logic';
import { can } from '@/core/access/can';
import { getProfiles } from '@/core/access/profiles';

const BodySchema = z.object({
  name: z.string().min(2).max(120),
  city: z.string().max(80).optional(),
  ctId: z.string().cuid().optional(),
});

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'report:view', null, async () => {
    try {
      const items = await listClubsCached();
      return NextResponse.json({ items }, { status: 200 });
    } catch (error) {
      logger.error('[CLUBS GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user, actor }) => {
    try {
      const body = await request.json();
      const parsed = BodySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }
      const profiles = getProfiles(actor);
      const isPlatform = user.role === 'ADMIN' || user.role === 'SUPORTE' || profiles.includes('ADMIN') || profiles.includes('SUPORTE');
      const allowedGestor = Boolean(parsed.data.ctId && can(actor, 'ct:members:manage', { ctId: parsed.data.ctId }).allow);
      if (!isPlatform && !allowedGestor) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Apenas o gestor do clube ou suporte/admin podem cadastrar clubes.' }, { status: 403 });
      }
      const club = await prisma.club.create({
        data: { name: parsed.data.name, city: parsed.data.city ?? null, ctId: parsed.data.ctId ?? null },
      });
      safeRevalidateTag(CLUBS_CACHE_TAG);
      return NextResponse.json(club, { status: 201 });
    } catch (error) {
      logger.error('[CLUB POST]', error);
      return reportApiError(error);
    }
  });
}
