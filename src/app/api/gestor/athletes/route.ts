import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { formatZodMessage } from '@/lib/api-response.logic';
import { getPrismaUniqueTarget } from '@/lib/prisma-error.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { AthleteCreateSchema } from '@/lib/validators/athlete-create.schema';
import { getGestorCtId, denyGestor } from '../_logic';
import { createAthleteByGestor } from '../athletes-logic';
import { getGestorAthletesList, type AthleteListFilter } from './athletes-get.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { checkCtSeatQuotaWarning } from '@/services/ct-seat-quota.logic';

export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const limit = Number(request.nextUrl.searchParams.get('limit') ?? 50);
      const offset = Number(request.nextUrl.searchParams.get('offset') ?? 0);
      const rawStatus = request.nextUrl.searchParams.get('status');
      const filter: AthleteListFilter =
        rawStatus === 'INACTIVE' || rawStatus === 'ALL' || rawStatus === 'ENDED' ? rawStatus : 'ACTIVE';
      const page = await getGestorAthletesList(ctId, limit, offset, filter);
      return NextResponse.json({ items: page.items, hasMore: page.hasMore, nextOffset: page.nextOffset }, { status: 200 });
    } catch (error) {
      logger.error('[GESTOR ATHLETES GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const blocked = await assertCtWritable(ctId);
      if (blocked) return blocked;

      const body = await request.json().catch(() => null);
      const parsed = AthleteCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: formatZodMessage(parsed.error), details: parsed.error.flatten() }, { status: 400 });
      }

      const result = await createAthleteByGestor({
        ...parsed.data,
        ctId,
        issuedByUserId: user.id,
      });

      if (result.conflict) {
        return NextResponse.json({
          error: 'CONFLICT', message: result.message, inviteKind: result.inviteKind,
          canLinkExisting: 'canLinkExisting' in result ? result.canLinkExisting : undefined,
          existingUserName: 'existingUserName' in result ? result.existingUserName : undefined,
        }, { status: 409 });
      }

      const quotaWarning = await checkCtSeatQuotaWarning(ctId, 'ATHLETE');
      if ('isExistingUser' in result && result.isExistingUser) {
        return NextResponse.json({
          message: 'Atleta vinculado com sucesso ao clube. Como já possui conta no RKT, o acesso permanece com a senha atual.',
          userId: result.userId, playerId: result.playerId, isExistingUser: true,
          ...(quotaWarning ? { quotaWarning } : {}),
        }, { status: 201 });
      }

      return NextResponse.json({
        message: 'Atleta criado com sucesso.',
        userId: result.userId,
        playerId: result.playerId,
        tempPassword: result.tempPassword,
        linkExpiresAt: result.linkExpiresAt,
        isExistingUser: false,
        isMinor: result.isMinor,
        guardianNoticeToken: result.guardianNoticeToken,
        guardianName: result.guardianName,
        ...(quotaWarning ? { quotaWarning } : {}),
      }, { status: 201 });
    } catch (error) {
      const uniqueTarget = getPrismaUniqueTarget(error);
      if (uniqueTarget?.includes('email')) {
        return NextResponse.json({ error: 'CONFLICT', message: 'Este e-mail já está cadastrado em outra conta.' }, { status: 409 });
      }
      if (uniqueTarget?.includes('cpf')) {
        return NextResponse.json({ error: 'CONFLICT', message: 'Este CPF já está cadastrado no sistema.' }, { status: 409 });
      }
      logger.error('[GESTOR ATHLETES POST]', error);
      return reportApiError(error);
    }
  });
}
