import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../_logic';
import { fetchAffiliateAthletes, fetchAffiliateAthletesPage } from './gestor-affiliates.logic';

export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const sp = request.nextUrl.searchParams;
      const q = sp.get('q') || undefined;
      if (sp.has('limit') || sp.has('offset')) {
        const limit = Number.parseInt(sp.get('limit') ?? '', 10);
        const offset = Number.parseInt(sp.get('offset') ?? '', 10);
        const page = await fetchAffiliateAthletesPage(
          q,
          Number.isFinite(limit) ? limit : 50,
          Number.isFinite(offset) ? offset : 0,
        );
        return NextResponse.json(page, { status: 200 });
      }
      const items = await fetchAffiliateAthletes(q);
      return NextResponse.json({ items }, { status: 200 });
    } catch (error) {
      logger.error('[GESTOR AFFILIATES GET]', error);
      return reportApiError(error);
    }
  });
}
