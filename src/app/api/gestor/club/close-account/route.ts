import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { getGestorCtId, denyGestor } from '../../_logic';
import { executeClubClosure, getClubClosurePreview } from './close-account.logic';

const CloseAccountSchema = z.object({
  reason: z.enum(['NOT_USING', 'MIGRATING', 'IPCA_DISAGREEMENT', 'OTHER']),
  clubNameConfirmation: z.string().trim().min(2),
});

export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const preview = await getClubClosurePreview(ctId);
      if (!preview) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Academia não encontrada.' }, { status: 404 });
      }
      return NextResponse.json({ data: preview });
    } catch (error) {
      return reportApiError(error);
    }
  });
}

export async function POST(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const body = await validatedRequest(request, CloseAccountSchema);
      const result = await executeClubClosure({
        ctId,
        userId: user.id,
        reason: body.reason,
        clubNameConfirmation: body.clubNameConfirmation,
      });
      if (!result.ok) {
        return NextResponse.json({ error: result.error, message: result.message }, { status: result.status });
      }
      return NextResponse.json({ ok: true, feeAmount: result.feeAmount, exempt: result.exempt });
    } catch (error) {
      return reportApiError(error);
    }
  });
}
