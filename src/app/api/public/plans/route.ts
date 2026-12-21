import { NextResponse } from 'next/server';
import { reportApiError } from '@/lib/api.logic';
import { fetchAllPlans } from '@/core/billing/plans-repository';

export const dynamic = 'force-dynamic';

const CACHE_CONTROL_HEADER = 'public, s-maxage=300, stale-while-revalidate=600';

export async function GET() {
  try {
    const items = await fetchAllPlans();
    return NextResponse.json(
      { items },
      { status: 200, headers: { 'Cache-Control': CACHE_CONTROL_HEADER } },
    );
  } catch (error) {
    return reportApiError(error);
  }
}
