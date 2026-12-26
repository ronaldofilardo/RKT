import { NextRequest, NextResponse } from 'next/server';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { findClubRemovalNotice } from '@/services/club-removal-notice.logic';

export async function GET(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const notice = await findClubRemovalNotice(user.id);
  return NextResponse.json({ notice });
}
