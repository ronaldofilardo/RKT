import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../_logic';
import { loadGestorBillingPayload } from './gestor-billing.logic';

export const dynamic = 'force-dynamic';

/** Retorna situação financeira, assinatura ativa e últimas 12 faturas do clube. */
export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const payload = await loadGestorBillingPayload(ctId);
      if (!payload) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
      return NextResponse.json(payload);
    } catch (error) {
      logger.error('[GESTOR BILLING GET]', error);
      return reportApiError(error);
    }
  });
}
