import { NextRequest, NextResponse } from 'next/server';
import { auditAccessQuerySchema } from '@/schemas/audit-query';
import { listAuditAccess } from '@/services/audit-access-read.service';
import { maybeLogAuditViewed, withAuditReadGuard } from '../audit-route-guard.logic';

/**
 * GET /api/admin/audit/access
 * Acessos e sessões (`AccessEvent`), somente leitura com resumo por tipo de evento.
 */
export async function GET(request: NextRequest) {
  return withAuditReadGuard(request, auditAccessQuerySchema, async (ctx, query) => {
    await maybeLogAuditViewed(request, ctx, 'AccessEvent', {
      cursor: query.cursor,
      hasSensitiveFilter: Boolean(query.userId),
      initial: query.initial === '1',
      meta: {
        event: query.event ?? null,
        userId: query.userId ?? null,
      },
    });
    const data = await listAuditAccess(query);
    return NextResponse.json({ data }, { status: 200 });
  });
}
