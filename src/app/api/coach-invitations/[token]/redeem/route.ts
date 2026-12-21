import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { redeemCoachInvitation } from '@/services/coach-invitation-redeem.logic';

const ParamsSchema = z.object({ token: z.string().min(10).max(200) });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Autenticação necessária.' }, { status: 401 });
    }
    const parsed = ParamsSchema.safeParse(await params);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_TOKEN', message: 'Token de convite inválido.' }, { status: 400 });
    }
    const result = await redeemCoachInvitation(parsed.data.token, user.id);
    if (!result.ok) {
      return NextResponse.json({ error: result.error, message: 'Convite inválido, expirado ou já utilizado.' }, { status: result.status });
    }
    return NextResponse.json({
      ok: true,
      linkId: result.linkId,
      playerId: result.playerId,
      status: result.status,
    });
  } catch (error) {
    return reportApiError(error);
  }
}
