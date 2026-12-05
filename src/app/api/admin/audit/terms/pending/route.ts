import { NextRequest, NextResponse } from 'next/server';
import { auditTermsPendingQuerySchema } from '@/schemas/audit-query';
import { listPendingTermsUsers } from '@/services/audit-terms-read.service';
import { withAuditReadGuard } from '../../audit-route-guard.logic';

/**
 * GET /api/admin/audit/terms/pending
 * Contas ativas sem aceite registrado na versão vigente do termo informado.
 */
export async function GET(request: NextRequest) {
  return withAuditReadGuard(request, auditTermsPendingQuerySchema, async (_ctx, query) => {
    const data = await listPendingTermsUsers(query);
    return NextResponse.json({ data }, { status: 200 });
  });
}
