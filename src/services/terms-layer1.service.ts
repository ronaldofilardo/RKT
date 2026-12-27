import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CURRENT_TERMS_VERSION } from '@/core/access/terms-constants';
import { recordTermsAcceptance } from './terms-acceptance.service';

export interface Layer1AcceptanceInput {
  userId: string;
  origin: string;
  version?: string;
  ipHash?: string | null;
  userAgent?: string | null;
  ctId?: string | null;
}

/** Verifica se o usuário aceitou TERMOS e PRIVACIDADE na versão vigente. */
export async function hasAcceptedLayer1Terms(
  userId: string,
  version: string = CURRENT_TERMS_VERSION,
): Promise<boolean> {
  const [terms, privacy] = await Promise.all([
    prisma.termsAcceptance.findFirst({
      where: { userId, termsVersion: { kind: 'TERMOS', version } },
      select: { id: true },
    }),
    prisma.termsAcceptance.findFirst({
      where: { userId, termsVersion: { kind: 'PRIVACIDADE', version } },
      select: { id: true },
    }),
  ]);
  return Boolean(terms && privacy);
}

/** Registra aceite conjunto de TERMOS e PRIVACIDADE (Camada 1 LGPD). */
export async function recordLayer1TermsAcceptance(
  input: Layer1AcceptanceInput,
  tx?: Prisma.TransactionClient,
): Promise<void> {
  const base = {
    userId: input.userId,
    version: input.version ?? CURRENT_TERMS_VERSION,
    origin: input.origin,
    ipHash: input.ipHash ?? null,
    userAgent: input.userAgent ?? null,
    ctId: input.ctId ?? null,
  };
  await recordTermsAcceptance({ ...base, kind: 'TERMOS' }, tx);
  await recordTermsAcceptance({ ...base, kind: 'PRIVACIDADE' }, tx);
}
