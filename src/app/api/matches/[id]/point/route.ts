import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { emitMatchEvent } from '@/lib/match-events';
import { reportPointRouteFailure } from './route.logic';
import { parsePointRequestBody } from './route-parse.logic';
import { runPointTransaction } from './route-transaction.logic';
import { checkConcurrencyLimit, releaseConcurrencySlot } from '@/lib/concurrency-limiter';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: matchId } = await params;
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const concurrencyKey = `${matchId}:${ip}`;
  const endpoint = 'POST:/api/matches/[id]/point';

  const concurrencyCheck = await checkConcurrencyLimit(concurrencyKey, endpoint);
  if (!concurrencyCheck.allowed) {
    return NextResponse.json(
      { error: 'CONCURRENCY_LIMIT', message: 'Muitas requisições simultâneas. Tente novamente em breve.' },
      { status: 429, headers: { 'Retry-After': String(concurrencyCheck.retryAfter ?? 60) } },
    );
  }

  try {
    return await withAccessHandler(request, null, null, async ({ user }) => {
      let requestId = '';
      let requestClientEventId: string | undefined;
      try {
        const parsed = await parsePointRequestBody(request);
        if (!parsed.ok) return parsed.response;
        requestClientEventId = parsed.data.clientEventId;
        requestId = matchId;

        const result = await runPointTransaction({
          matchId,
          data: parsed.data,
          userId: user?.id,
          userRole: user?.role,
        });

        if (result?.scoreState) {
          emitMatchEvent(matchId, 'point_scored', result.scoreState);
        }

        return NextResponse.json({
          scoreState: result?.scoreState,
          version: result?.version,
          pointLogId: result?.pointLogId,
        });
      } catch (error) {
        return reportPointRouteFailure(error, requestId, requestClientEventId);
      } finally {
        releaseConcurrencySlot(concurrencyKey, endpoint);
      }
    });
  } catch (error) {
    releaseConcurrencySlot(concurrencyKey, endpoint);
    throw error;
  }
}
