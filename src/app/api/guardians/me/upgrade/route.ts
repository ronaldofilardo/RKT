import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { writeAuditLog } from '@/services/audit-log.service';

export async function POST(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const ipHash = hashIp(extractClientIp(request));
      await writeAuditLog({
        actorUserId: user.id,
        action: 'GUARDIAN_UPGRADE_REQUIRES_PLAN',
        resourceType: 'User',
        resourceId: user.id,
        meta: { requestedAt: new Date().toISOString() },
        ipHash,
      });

      return NextResponse.json(
        {
          ok: false,
          error: 'PLAN_REQUIRED',
          message: 'Escolha o plano Responsável Pro ou Família para fazer upgrade da conta.',
        },
        { status: 402 },
      );
    } catch (error) {
      return reportApiError(error);
    }
  });
}
