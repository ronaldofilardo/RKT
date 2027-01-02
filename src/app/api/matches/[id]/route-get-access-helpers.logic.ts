import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canDiscoverMatchTemplate, type Actor } from '@/core/access';

export interface LoadedMatchForGet {
  id: string;
  state?: string;
  player1Id: string;
  player2Id: string;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  createdByUserId?: string | null;
  ctId?: string | null;
  isTemplate?: boolean;
  isPublicTemplate?: boolean;
  sourceMatchId?: string | null;
  eventScope?: 'PUBLIC' | 'PRIVATE_CLUB' | 'PRIVATE_COACH' | 'PRIVATE_PLAYERS' | 'PRIVATE_PERSONAL';
  isOfficialClubAnnotation?: boolean;
  annotationSessions?: Array<{ annotatorUserId: string }>;
}

export async function resolveTemplateGetAccess(
  actor: Actor,
  match: LoadedMatchForGet,
  participantPlayerIds: string[],
): Promise<{ ok: true; isTemplate: true; myAnnotationId: string | null } | { ok: false; response: NextResponse }> {
  const scope = match.eventScope ?? (match.isPublicTemplate ? 'PUBLIC' : 'PRIVATE_PERSONAL');
  const canDiscover = canDiscoverMatchTemplate(actor, {
    eventScope: scope,
    createdByUserId: match.createdByUserId,
    ctId: match.ctId,
    participantPlayerIds,
  });
  if (!canDiscover) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'FORBIDDEN', message: 'Você não tem acesso a este cartaz' },
        { status: 403 },
      ),
    };
  }
  const existing = prisma.match.findFirst
    ? await prisma.match.findFirst({
        where: {
          sourceMatchId: match.id,
          createdByUserId: actor.userId,
          deletedAt: null,
          state: { not: 'CANCELLED' },
        },
        select: { id: true },
      })
    : null;
  return { ok: true, isTemplate: true, myAnnotationId: existing?.id ?? null };
}
