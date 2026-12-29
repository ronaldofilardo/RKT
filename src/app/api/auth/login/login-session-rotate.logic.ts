import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { bumpSessionVersion } from '@/services/accessService';

/**
 * Rotaciona atomicamente `User.sessionVersion` ao emitir uma nova sessão de login,
 * encerrando imediatamente qualquer autenticação anterior em outros dispositivos.
 */
export async function rotateSessionForLogin(userId: string, request: Request): Promise<number> {
  const ipHash = hashIp(extractClientIp(request));
  const userAgent = request.headers.get('user-agent') ?? null;
  return bumpSessionVersion(userId, {
    reason: 'NEW_DEVICE_LOGIN',
    actorUserId: userId,
    ipHash,
    userAgent,
  });
}
