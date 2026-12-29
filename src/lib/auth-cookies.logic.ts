import { NextRequest, NextResponse } from 'next/server';
import { decodeJwtPayload } from './jwt-client';
import { checkSessionStatus } from './session-version.logic';
import { ERROR_CODES_PT } from './error-messages.constants';

export function clearAuthCookies(res: NextResponse): NextResponse {
  const opts = {
    path: '/',
    maxAge: 0,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  };
  res.cookies.set('rkt_access_token', '', { ...opts, httpOnly: true });
  res.cookies.set('access_token', '', opts);
  res.cookies.set('user_role', '', opts);
  return res;
}

function extractRawToken(request: NextRequest): string | null {
  const authHeader = request.headers?.get?.('authorization');
  const rawBearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const bearer = rawBearer && rawBearer !== 'null' && rawBearer !== 'undefined' ? rawBearer : null;
  return (
    bearer
    ?? request.cookies?.get?.('rkt_access_token')?.value
    ?? request.cookies?.get?.('access_token')?.value
    ?? null
  );
}

function parseHeaderSv(raw: string | null | undefined): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : undefined;
}

export async function isRequestSessionRevoked(request: NextRequest): Promise<boolean> {
  const headerUserId = request.headers?.get?.('x-user-id');
  const headerSv = parseHeaderSv(request.headers?.get?.('x-user-sv'));
  if (headerUserId && headerSv !== undefined) {
    return (await checkSessionStatus(headerUserId, headerSv)) === 'REVOKED';
  }
  const token = extractRawToken(request);
  if (!token) return false;
  const payload = await decodeJwtPayload(token);
  if (!payload?.sub || payload.sv === undefined) return false;
  return (await checkSessionStatus(payload.sub, payload.sv)) === 'REVOKED';
}

export async function buildSessionUnauthorizedResponse(
  request: NextRequest,
  fallbackError: 'UNAUTHORIZED' | 'FORBIDDEN',
  fallbackMessage: string,
): Promise<NextResponse> {
  const revoked = await isRequestSessionRevoked(request).catch(() => false);
  if (revoked) {
    return clearAuthCookies(
      NextResponse.json(
        { error: 'UNAUTHORIZED', code: 'SESSION_REVOKED', message: ERROR_CODES_PT.SESSION_REVOKED },
        { status: 401 },
      ),
    );
  }
  return NextResponse.json({ error: fallbackError, message: fallbackMessage }, { status: 401 });
}
