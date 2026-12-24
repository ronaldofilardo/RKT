import { NextRequest, NextResponse } from 'next/server';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { logger } from '@/lib/logger';
import { bumpSessionVersion } from '@/services/accessService';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { writeAuditLog } from '@/services/audit-log.service';
import { recordAccessEvent } from '@/services/access-event.service';

export async function POST(request: NextRequest) {
  try {
    if (request) {
      const auth = await getAccessUserFromRequest(request);
      if (auth?.id) {
        await bumpSessionVersion(auth.id).catch((err) =>
          logger.warn('[LOGOUT REVOKE] Falha ao revogar sessão no servidor:', err),
        );
        const userAgent = request.headers.get('user-agent') ?? 'unknown';
        const ipHash = hashIp(extractClientIp(request));
        await Promise.all([
          writeAuditLog({
            actorUserId: auth.id,
            action: 'USER_LOGOUT',
            resourceType: 'User',
            resourceId: auth.id,
            ipHash,
            userAgent,
            meta: { userAgent },
          }).catch((err) => logger.warn('[LOGOUT AUDIT] Falha ao registrar log:', err)),
          recordAccessEvent({ userId: auth.id, event: 'LOGOUT', ipHash, userAgent }),
        ]);
      }
    }
  } catch {
    // Ignora falha de auditoria/sessão para não travar o logout
  }

  const response = NextResponse.json({
    success: true,
    message: 'Logout realizado com sucesso',
  });

  const baseCookieOptions = {
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
  };

  response.cookies.set('rkt_access_token', '', { ...baseCookieOptions, httpOnly: true });
  response.cookies.set('access_token', '', { ...baseCookieOptions, httpOnly: false });
  response.cookies.set('user_role', '', { ...baseCookieOptions, httpOnly: false });

  return response;
}
