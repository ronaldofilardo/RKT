import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export interface TenantTransactionContext {
  userId: string;
  ctId?: string | null;
  activeArea?: string | null;
  isPlatform?: boolean;
}

/**
 * RLS Híbrido (Fase 2): injeta contexto de sessão LOCAL à transação
 * (`set_config(..., true)`), seguro para PgBouncer em transaction mode (Neon).
 */
export async function executeTenantTransaction<T>(
  ctx: TenantTransactionContext,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: { maxWait?: number; timeout?: number },
): Promise<T> {
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${ctx.userId}, true)`;
      await tx.$executeRaw`SELECT set_config('app.current_ct_id', ${ctx.ctId ?? ''}, true)`;
      await tx.$executeRaw`SELECT set_config('app.current_area', ${ctx.activeArea ?? ''}, true)`;
      await tx.$executeRaw`SELECT set_config('app.is_platform', ${ctx.isPlatform ? 'true' : 'false'}, true)`;
      return fn(tx);
    },
    options,
  );
}
