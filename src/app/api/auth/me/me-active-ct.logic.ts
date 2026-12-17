export interface MeMembershipWithCt<C = unknown> {
  kind: string;
  ctId: string | null;
  ct?: C | null;
}

const NON_CT_AREAS = new Set([
  'TREINADOR_AVULSO',
  'ATLETA',
  'RESPONSAVEL',
  'ESPECTADOR',
  'ANOTADOR',
  'SUPORTE',
  'ADMIN',
]);

/**
 * Resolve o CT ativo de `/api/auth/me` respeitando `activeContextId` (normalizando
 * prefixo `ct_`) antes de recorrer ao vínculo `GESTOR`, e retornando `null` em
 * contextos explicitamente particulares ou pessoais.
 */
export function resolveActiveCtForMe<C>(
  memberships: MeMembershipWithCt<C>[],
  activeContextId: string | null | undefined,
  activeArea: string | null | undefined,
): C | null {
  if (activeContextId === 'PARTICULAR' || (activeArea && NON_CT_AREAS.has(activeArea))) {
    return null;
  }
  if (activeContextId) {
    const normalizedCtId = activeContextId.startsWith('ct_') ? activeContextId.slice(3) : activeContextId;
    return memberships.find((m) => m.ctId === normalizedCtId)?.ct ?? null;
  }
  return memberships.find((m) => m.kind === 'GESTOR' && m.ctId)?.ct ?? null;
}
