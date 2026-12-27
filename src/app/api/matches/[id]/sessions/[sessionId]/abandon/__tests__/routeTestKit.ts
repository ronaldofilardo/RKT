import { NextRequest } from 'next/server';

export const ABANDON_URL =
  'http://localhost:3000/api/matches/match-1/sessions/session-1/abandon';

export const ACTIVE_SESSION = {
  id: 'session-1',
  matchId: 'match-1',
  annotatorUserId: 'user-1',
  isActive: true,
  status: 'IN_PROGRESS',
};

export function buildAbandonRequest(
  headers: Record<string, string>,
  body?: string,
): NextRequest {
  return new NextRequest(ABANDON_URL, {
    method: 'POST',
    headers,
    body,
  });
}

export async function callAbandonPost(req: NextRequest) {
  const mod = await import('@/app/api/matches/[id]/sessions/[sessionId]/abandon/route');
  return mod.POST(req, {
    params: Promise.resolve({ id: 'match-1', sessionId: 'session-1' }),
  });
}
