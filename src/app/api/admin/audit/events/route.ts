import { NextRequest, NextResponse } from 'next/server';
import { auditEventsQuerySchema } from '@/schemas/audit-query';
import { listAuditEvents } from '@/services/audit-events-read.service';
import { maybeLogAuditViewed, withAuditReadGuard } from '../audit-route-guard.logic';

/**
 * GET /api/admin/audit/events
 * Trilha unificada de auditoria (`AuditLog`), somente leitura com paginação por cursor.
 */
export async function GET(request: NextRequest) {
  return withAuditReadGuard(request, auditEventsQuerySchema, async (ctx, query) => {
    const hasSensitiveFilter = Boolean(query.actorUserId || query.resourceId || query.q);
    await maybeLogAuditViewed(request, ctx, 'AuditLog', {
      cursor: query.cursor,
      action: query.action,
      hasSensitiveFilter,
      initial: query.initial === '1',
      meta: {
        domain: query.domain ?? null,
        hasQuery: Boolean(query.q),
        resourceId: query.resourceId ?? null,
        actorUserId: query.actorUserId ?? null,
      },
    });
    const data = await listAuditEvents(query);
    return NextResponse.json({ data }, { status: 200 });
  });
}
