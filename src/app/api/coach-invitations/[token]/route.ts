import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reportApiError } from '@/lib/api.logic';
import { inspectCoachInvitation } from '@/services/coach-invitation-redeem.logic';

const ParamsSchema = z.object({ token: z.string().min(10).max(200) });

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const parsed = ParamsSchema.safeParse(await params);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_TOKEN', message: 'Token de convite inválido.' }, { status: 400 });
    }
    const result = await inspectCoachInvitation(parsed.data.token);
    if (!result.valid) {
      const status = result.reason === 'NOT_FOUND' ? 404 : 410;
      return NextResponse.json({ valid: false, reason: result.reason, error: `INVITE_${result.reason}` }, { status });
    }
    return NextResponse.json(result, {
      status: 200,
      headers: { 'Cache-Control': 'private, no-store, no-cache, must-revalidate' },
    });
  } catch (error) {
    return reportApiError(error);
  }
}
