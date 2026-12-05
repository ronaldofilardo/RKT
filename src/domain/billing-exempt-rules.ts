/**
 * Retorna true se o registro (CT ou Usuário) possui isenção administrativa ativa.
 * A revogação da isenção tem efeito imediato.
 */
export function isBillingExemptActive(
  entity: { billingExempt?: boolean | null } | null | undefined,
): boolean {
  return Boolean(entity?.billingExempt);
}

/** Alias mantido para compatibilidade com importadores de CT. */
export const isCtBillingExemptActive = isBillingExemptActive;
