import { NextRequest, NextResponse } from 'next/server';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return withAccessHandler(request, 'guardian:link', null, async ({ user }) => {
    try {
      const result = await withMinorTenantTx(
        { userId: user.id, activeArea: 'RESPONSAVEL' },
        async (tx) => {
          const record = await tx.consentRecord.findUnique({ where: { id } });
          if (!record) return { status: 404 as const, body: { error: 'NOT_FOUND', message: 'Consentimento não encontrado' } };
          if (record.guardianUserId !== user.id) {
            return { status: 403 as const, body: { error: 'FORBIDDEN', message: 'Apenas o responsável outorgante pode revogar' } };
          }
          const updated = await tx.consentRecord.update({ where: { id }, data: { revokedAt: new Date() } });
          return { status: 200 as const, body: updated };
        },
      );
      return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
      logger.error('[CONSENT PATCH]', error);
      return reportApiError(error);
    }
  });
}
