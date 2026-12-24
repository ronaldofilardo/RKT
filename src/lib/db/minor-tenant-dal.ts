import type { Prisma } from '@prisma/client';
import {
  executeTenantTransaction,
  type TenantTransactionContext,
} from './execute-tenant-transaction';

/**
 * RLS Fase 2 — DAL transacional para o core de menores:
 * `guardian_links`, `consent_records`, `consent_events` e `guardian_invites`.
 *
 * Nunca aninhar dentro de outro `prisma.$transaction`: substitua a chamada
 * externa para garantir que `set_config(..., true)` valha em todas as queries.
 */
export async function withMinorTenantTx<T>(
  ctx: TenantTransactionContext,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: { maxWait?: number; timeout?: number },
): Promise<T> {
  return executeTenantTransaction(ctx, fn, options);
}
