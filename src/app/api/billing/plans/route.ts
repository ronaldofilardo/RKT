import { NextRequest, NextResponse } from 'next/server';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';
import { fetchAllPlans } from '@/core/billing/plans-repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return withAccessHandler(request, null, null, async () => {
    try {
      const items = await fetchAllPlans();
      return NextResponse.json(
        { items },
        { status: 200, headers: { 'Cache-Control': 'private, max-age=300' } },
      );
    } catch (error) {
      return reportApiError(error);
    }
  });
}
