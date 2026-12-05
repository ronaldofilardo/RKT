import { NextRequest, NextResponse } from 'next/server';
import { auditTermsQuerySchema } from '@/schemas/audit-query';
import { listTermsAudit } from '@/services/audit-terms-read.service';
import { withAuditReadGuard } from '../audit-route-guard.logic';

/**
 * GET /api/admin/audit/terms
 * Catálogo versionado de termos e aceites append-only (`TermsVersion` / `TermsAcceptance`).
 */
export async function GET(request: NextRequest) {
  return withAuditReadGuard(request, auditTermsQuerySchema, async (_ctx, query) => {
    const data = await listTermsAudit(query);
    return NextResponse.json({ data }, { status: 200 });
  });
}
