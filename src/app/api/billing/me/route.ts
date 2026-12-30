import { NextRequest, NextResponse } from 'next/server';
import { getAccessUserFromRequest } from '@/lib/auth';
import { buildSessionUnauthorizedResponse } from '@/lib/auth-cookies.logic';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { loadMyBillingPayload } from './my-billing.logic';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return buildSessionUnauthorizedResponse(request, 'UNAUTHORIZED', 'Autenticação necessária.');
    const payload = await loadMyBillingPayload(user);
    return NextResponse.json(payload);
  } catch (error) {
    logger.error('[BILLING ME GET]', error);
    return reportApiError(error);
  }
}
