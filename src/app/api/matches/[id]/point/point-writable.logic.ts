import type { Prisma } from '@prisma/client';
import { resolveCtAccessLevel } from '@/services/ct-billing-guard';
import { getCachedCtReadOnlyMessage } from '@/services/ct-billing-cache.logic';
import { assertPersonalWritable, type PersonalWritableActorContext } from '../match-personal-writable-guard.logic';
import { TransactionError } from './route.logic';

export async function assertPointMatchWritable(
  ctId: string | null | undefined,
  userId: string | undefined,
  tx: Prisma.TransactionClient,
  actorCtx?: PersonalWritableActorContext | null,
): Promise<void> {
  if (ctId) {
    const accessLevel = await resolveCtAccessLevel(ctId, tx);
    if (accessLevel === 'READ_ONLY') {
      const msg = getCachedCtReadOnlyMessage(ctId) ?? 'Clube em modo consulta. Assine para continuar anotando.';
      throw new TransactionError(msg, 403, 'READ_ONLY_MODE');
    }
    return;
  }
  if (!userId) return;
  const blocked = await assertPersonalWritable(userId, actorCtx);
  if (!blocked) return;
  const payload = (await blocked.json().catch(() => ({}))) as { message?: string };
  throw new TransactionError(
    payload.message ?? 'Conta em modo consulta. Assine para continuar anotando.',
    403,
    'READ_ONLY_MODE',
  );
}
