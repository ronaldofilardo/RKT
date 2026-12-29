import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { RevokeExemptionSchema } from '@/schemas/billing-exemption';
import { revokeBillingExemption } from '../../exemptions-revoke.logic';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'support:exemptions:manage', null, async ({ user }) => {
    try {
      const { id } = await context.params;
      const body = await validatedRequest(request, RevokeExemptionSchema);
      const item = await revokeBillingExemption(user.id, id, body);
      return NextResponse.json({ item }, { status: 200 });
    } catch (error) {
      logger.error('[SUPORTE EXEMPTION REVOKE POST]', error);
      return reportApiError(error);
    }
  });
}
