import type { Actor } from '@/core/access/types';
import type { TenantTransactionContext } from './execute-tenant-transaction';

/**
 * Converte um Actor já carregado no contexto local da transação PostgreSQL
 * usado pelas políticas RLS da Fase 2 (`set_config(..., true)`).
 */
export function buildTenantContextFromActor(
  actor: Pick<Actor, 'userId' | 'memberships' | 'activeContextId' | 'activeArea'>,
  overrides?: { ctId?: string | null; activeArea?: string | null },
): TenantTransactionContext {
  const isPlatform = actor.memberships.some(
    (m) =>
      m.kind === 'PLATAFORMA' &&
      m.status === 'ACTIVE' &&
      (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
  );
  const ctId =
    overrides?.ctId !== undefined
      ? overrides.ctId
      : actor.activeContextId && actor.activeContextId !== 'PARTICULAR'
        ? actor.activeContextId
        : null;
  const activeArea =
    overrides?.activeArea !== undefined ? overrides.activeArea : (actor.activeArea ?? null);

  return {
    userId: actor.userId,
    ctId,
    activeArea,
    isPlatform,
  };
}
