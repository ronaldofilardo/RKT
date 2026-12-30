import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { listExemptionsHistory } from './exemptions-history-query.logic';

export const dynamic = 'force-dynamic';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const HistoryQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(['ALL', 'ACTIVE', 'ENDING_CYCLE', 'EXPIRED_OR_EXHAUSTED', 'REVOKED', 'SUPERSEDED']).default('ALL'),
  layer: z.enum(['ALL', 'ACCESS_GRANT', 'FEE_DISCOUNT']).default('ALL'),
  reasonCode: z.string().trim().max(60).optional(),
  from: z.string().regex(DATE_RE).optional(),
  to: z.string().regex(DATE_RE).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(25),
});

export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'support:exemptions:manage', null, async () => {
    try {
      const sp = request.nextUrl.searchParams;
      const parsed = HistoryQuerySchema.safeParse({
        q: sp.get('q') || undefined,
        status: sp.get('status') || 'ALL',
        layer: sp.get('layer') || 'ALL',
        reasonCode: sp.get('reasonCode') || undefined,
        from: sp.get('from') || undefined,
        to: sp.get('to') || undefined,
        page: sp.get('page') || 1,
        pageSize: sp.get('pageSize') || 25,
      });
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Parâmetros de filtro inválidos.' }, { status: 400 });
      }
      const result = await listExemptionsHistory(parsed.data);
      return NextResponse.json(result);
    } catch (error) {
      logger.error('[SUPORTE EXEMPTIONS HISTORY GET]', error);
      return reportApiError(error);
    }
  });
}
