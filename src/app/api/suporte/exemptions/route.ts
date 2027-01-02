import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { GrantExemptionSchema } from '@/schemas/billing-exemption';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';
import { grantBillingExemption } from './exemptions-grant.logic';
import { loadExemptionTargetProfile } from './exemptions-target-guard.logic';
import { loadExemptionFamilyLinks } from './exemptions-family-links.logic';
import { mapExemptionHistoryItem, type PrismaExemptionHistoryRow } from './history/exemptions-history-mapper.logic';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'support:exemptions:manage', null, async () => {
    try {
      const targetType = request.nextUrl.searchParams.get('targetType');
      const targetId = request.nextUrl.searchParams.get('targetId');
      if ((targetType !== 'CT' && targetType !== 'USER') || !targetId) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Informe targetType (CT|USER) e targetId.' }, { status: 400 });
      }
      const target = targetType === 'CT' ? { ctId: targetId } : { userId: targetId };
      // Executa loadTargetExemptionState antes de ler history para refletir EXHAUSTED + matchesUsedAtClose
      const state = await loadTargetExemptionState(target);
      const [rawHistory, targetProfile, familyLinks] = await Promise.all([
        prisma.billingExemption.findMany({
          where: target,
          orderBy: { grantedAt: 'desc' },
          take: 25,
          include: {
            ct: { select: { id: true, name: true, cnpj: true } },
            user: { select: { id: true, name: true, email: true } },
            grantedBy: { select: { name: true } },
            revokedBy: { select: { name: true } },
          },
        }),
        loadExemptionTargetProfile(targetType, targetId),
        targetType === 'USER' ? loadExemptionFamilyLinks(targetId) : Promise.resolve(null),
      ]);
      const history = (rawHistory as unknown as PrismaExemptionHistoryRow[]).map((row) => mapExemptionHistoryItem(row));
      return NextResponse.json({
        accessGrant: state.accessGrant,
        accessEvaluation: state.accessEvaluation,
        feeDiscount: state.feeDiscount,
        trialBlockedByExemption: state.trialBlockedByExemption,
        targetProfile,
        familyLinks,
        history,
      });
    } catch (error) {
      logger.error('[SUPORTE EXEMPTIONS GET]', error);
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  return withAccessHandler(request, 'support:exemptions:manage', null, async ({ user }) => {
    try {
      const body = await validatedRequest(request, GrantExemptionSchema);
      const items = await grantBillingExemption(user.id, body);
      return NextResponse.json({ items }, { status: 201 });
    } catch (error) {
      logger.error('[SUPORTE EXEMPTIONS POST]', error);
      return reportApiError(error);
    }
  });
}
