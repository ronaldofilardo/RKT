import { NextRequest } from 'next/server';
import { z } from 'zod';
import { subscribeMatch, getMissedEvents } from '@/lib/match-events';
import { withMatchCommentAccess } from '@/lib/match-comment-access';
import { flexibleIdValidator } from '@/schemas/common';
import { checkConcurrencyLimit, releaseConcurrencySlot } from '@/lib/concurrency-limiter';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) return new Response('Invalid params', { status: 400 }) as unknown as import('next/server').NextResponse;
  const { id: matchId } = parsedParams.data;

  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const concurrencyKey = `${matchId}:${ip}`;
  const endpoint = 'GET:/api/matches/[id]/events';

  const concurrencyCheck = await checkConcurrencyLimit(concurrencyKey, endpoint);
  if (!concurrencyCheck.allowed) {
    return new Response(
      JSON.stringify({ error: 'CONCURRENCY_LIMIT', message: 'Muitas conexões simultâneas. Tente novamente em breve.' }),
      { status: 429, headers: { 'Retry-After': String(concurrencyCheck.retryAfter ?? 60), 'Content-Type': 'application/json' } }
    );
  }

  try {
    return await withMatchCommentAccess(request, matchId, 'report:view', async () => {
      const lastEventId =
        request.headers.get('last-event-id') ??
        request.nextUrl.searchParams.get('since') ??
        null;

      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(`data: {"type":"connected","matchId":"${matchId}"}\n\n`);

          if (lastEventId) {
            const missed = getMissedEvents(matchId, lastEventId);
            for (const ev of missed) {
              controller.enqueue(`id: ${ev.id}\ndata: ${JSON.stringify(ev)}\n\n`);
            }
          }

          const cleanup = subscribeMatch(matchId, (event) => {
            try {
              controller.enqueue(`id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`);
            } catch {
              cleanup();
            }
          });

          request.signal.addEventListener('abort', cleanup);
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      }) as unknown as import('next/server').NextResponse;
    });
  } finally {
    releaseConcurrencySlot(concurrencyKey, endpoint);
  }
}
