import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { formatZodMessage } from '@/lib/api-response.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { AddDependentSchema } from '@/schemas/guardian-dependent';
import { getGuardianDependents } from './dependents-read.logic';
import { reconcileGuardianMajority } from './emancipation.logic';
import { createGuardianDependent } from './dependents-create.logic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user, actor }) => {
    try {
      const { accountClosedByMajority } = await reconcileGuardianMajority(user.id);
      const dependents = accountClosedByMajority ? [] : await getGuardianDependents(user.id);
      return NextResponse.json({
        ok: true,
        dependents,
        canOperate: accountClosedByMajority ? false : Boolean(actor.canOperate),
        accountClosedByMajority,
      });
    } catch (error) {
      logger.error('[GUARDIAN DEPENDENTS GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user, actor }) => {
    try {
      const body = await request.json().catch(() => null);
      const parsed = AddDependentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'VALIDATION_ERROR', message: formatZodMessage(parsed.error), details: parsed.error.flatten() },
          { status: 400 },
        );
      }

      const result = await createGuardianDependent({
        guardianUserId: user.id,
        canOperate: Boolean(actor.canOperate),
        input: parsed.data,
        ipHash: hashIp(extractClientIp(request)),
        userAgent: request.headers.get('user-agent') ?? null,
      });
      if (!result.ok) {
        return NextResponse.json({ error: result.error, message: result.message }, { status: result.status });
      }

      return NextResponse.json({
        ok: true,
        playerId: result.playerId,
        ...(result.adultBeneficiary ? {
          adultBeneficiary: true,
          firstAccessToken: result.firstAccessToken,
          expiresAt: result.expiresAt,
          recipientName: result.recipientName,
        } : {}),
      }, { status: 201 });
    } catch (error) {
      logger.error('[GUARDIAN DEPENDENTS POST]', error);
      return reportApiError(error);
    }
  });
}
