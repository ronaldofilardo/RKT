import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../_logic';
import { loadGestorMatchesData } from './gestor-matches.logic';

export const dynamic = 'force-dynamic';

function parseOptionalInt(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const searchParams = request.nextUrl?.searchParams;
      const limit = parseOptionalInt(searchParams?.get('limit') ?? null);
      const offset = parseOptionalInt(searchParams?.get('offset') ?? null);
      const data = await loadGestorMatchesData(ctId, { limit, offset });
      return NextResponse.json({
        items: data.items,
        externalItems: data.externalItems,
        total: data.total ?? data.items.length,
        hasMore: data.hasMore,
        nextOffset: data.nextOffset,
      }, { status: 200 });
    } catch (error) {
      logger.error('[GESTOR MATCHES GET]', error);
      return reportApiError(error);
    }
  });
}
