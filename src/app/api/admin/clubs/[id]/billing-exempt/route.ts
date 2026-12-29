import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** D4: Política de isenções é gerida exclusivamente pelo Suporte (/api/suporte/exemptions). */
export async function PATCH() {
  return NextResponse.json(
    { error: 'FORBIDDEN', message: 'Política de isenções é gerida exclusivamente pelo Suporte.' },
    { status: 403 },
  );
}
