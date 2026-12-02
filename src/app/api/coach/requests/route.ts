import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { isMinor } from '@/core/access/age';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'coach:athlete:list', null, async ({ user }) => {
    try {
      const particular = await prisma.membership.findFirst({
        where: { userId: user.id, kind: 'TREINADOR', ctId: null, status: 'ACTIVE' },
        select: { id: true },
      });
      if (!particular) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Apenas treinadores particulares.' }, { status: 403 });
      }

      const items = await prisma.coachAthleteLink.findMany({
        where: {
          coachUserId: user.id,
          status: 'PENDING',
          initiatedBy: { in: ['ATHLETE', 'GUARDIAN'] },
        },
        include: {
          player: {
            select: {
              id: true,
              name: true,
              birthDate: true,
              age: true,
              gender: true,
              guardianLinks: {
                where: { status: 'ACTIVE', revokedAt: null },
                select: { relation: true, guardian: { select: { name: true, email: true } } },
                take: 1,
              },
              consentRecords: {
                where: { revokedAt: null },
                select: { purpose: true },
              },
            },
          },
        },
        orderBy: { requestedAt: 'desc' },
      });

      const formatted = items.map((link) => {
        const minor = isMinor(link.player.birthDate ?? null);
        return {
          id: link.id,
          playerId: link.playerId,
          playerName: link.player.name,
          age: link.player.age,
          isMinor: minor,
          isSelfRequest: !minor && link.initiatedBy === 'ATHLETE',
          relation: link.player.guardianLinks[0]?.relation ?? 'Solicitação direta',
          guardianName: link.player.guardianLinks[0]?.guardian?.name ?? 'Conta Pessoal',
          consents: {
            DATA: link.player.consentRecords.some((c) => c.purpose === 'DATA'),
            BROADCAST: link.player.consentRecords.some((c) => c.purpose === 'BROADCAST'),
            STATS: link.player.consentRecords.some((c) => c.purpose === 'STATS'),
          },
          requestedAt: link.requestedAt.toISOString(),
        };
      });

      return NextResponse.json({ count: formatted.length, items: formatted });
    } catch (error) {
      logger.error('[COACH REQUESTS GET]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
