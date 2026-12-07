import { randomBytes, createHash } from 'crypto';
import { prisma } from '@/lib/prisma';

export const PROACTIVE_RESET_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const FORGOT_ISSUE_TTL_MS = 30 * 60 * 1000;

export function generateResetTokenPair(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  return { token, tokenHash };
}

/** Revoga pedidos com link expirado e limpa os hashes armazenados. */
export async function purgeExpiredPasswordResetTokens(): Promise<void> {
  await prisma.passwordResetRequest.updateMany({
    where: { status: 'LINK_ISSUED', tokenExpiresAt: { lt: new Date() } },
    data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
  });
}
