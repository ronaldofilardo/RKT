import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

const UsersQuerySchema = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(200),
});

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'platform:users:manage', () => ({ targetsPlatform: false }), async () => {
    try {
      const parsed = UsersQuerySchema.safeParse({
        cursor: request.nextUrl.searchParams.get('cursor') ?? undefined,
        limit: request.nextUrl.searchParams.get('limit') ?? undefined,
      });
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }
      const { cursor, limit } = parsed.data;
      const raw = await prisma.user.findMany({
        select: { id: true, name: true, email: true, cpf: true, role: true, canOperate: true, isActive: true, createdAt: true },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      });
      const hasMore = raw.length > limit;
      const items = hasMore ? raw.slice(0, limit) : raw;
      const nextCursor = hasMore ? (items[items.length - 1]?.id ?? null) : null;

      // Cruza com Player para distinguir conta de atleta de conta avulsa de verdade.
      const players = await prisma.player.findMany({
        where: { userId: { in: items.map((i) => i.id) } },
        select: { userId: true, playerCts: { select: { id: true } } },
      });
      const byUser = new Map(players.filter((p) => p.userId).map((p) => [p.userId as string, p]));

      const shaped = items.map((u) => {
        const player = byUser.get(u.id);
        return { ...u, hasPlayer: Boolean(player), hasPlayerCt: Boolean(player?.playerCts.length) };
      });

      return NextResponse.json({ items: shaped, nextCursor }, { status: 200 });
    } catch (error) {
      logger.error('[USERS GET]', error);
      return reportApiError(error);
    }
  });
}
