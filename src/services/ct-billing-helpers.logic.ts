import { prisma } from '@/lib/prisma';
import { doesPlanCoverTarget } from '@/core/billing/plan-target-rules';
import type { BillingTarget } from '@/types/billing';

const NON_CT_AREAS = new Set([
  'TREINADOR_AVULSO',
  'ATLETA',
  'RESPONSAVEL',
  'ESPECTADOR',
  'ANOTADOR',
  'SUPORTE',
  'ADMIN',
]);

/** Resolve o ctId ativo apenas quando o contexto não é PARTICULAR nem área pessoal. */
export function resolveActiveCtId(
  activeContextId: string | null | undefined,
  activeArea: string | null | undefined,
  memberships: Array<{ kind: string; ctId: string | null; status: string }>,
): string | null {
  if (
    activeContextId === 'PARTICULAR' ||
    activeContextId === 'RESPONSAVEL' ||
    (activeArea && NON_CT_AREAS.has(activeArea))
  ) {
    return null;
  }
  if (activeContextId) {
    return activeContextId.startsWith('ct_') ? activeContextId.slice(3) : activeContextId;
  }
  if (activeArea === 'GESTOR') {
    return memberships.find((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && m.ctId)?.ctId ?? null;
  }
  return null;
}

/** Verifica se o usuário (ou dependente) possui assinatura pessoal ativa compatível com o perfil. */
export async function hasPersonalActiveSubscription(
  userId: string,
  requiredTarget?: BillingTarget | null,
  playerId?: string | null,
): Promise<boolean> {
  const canFindMany = typeof prisma.subscription?.findMany === 'function';
  const canFindFirst = typeof prisma.subscription?.findFirst === 'function';
  if (!canFindMany && !canFindFirst) return false;

  const orScope: Array<Record<string, unknown>> = [
    { userId, ctId: null, playerId: null, status: 'ACTIVE' },
  ];
  if (playerId) {
    orScope.push({ playerId, ctId: null, status: 'ACTIVE' });
  }

  const subs = canFindMany
    ? await prisma.subscription.findMany({
        where: { OR: orScope },
        select: { id: true, planTier: true },
      })
    : [
        await prisma.subscription.findFirst({
          where: { userId, ctId: null, status: 'ACTIVE' },
          select: { id: true, planTier: true },
        }),
      ].filter((s): s is { id: string; planTier: string } => Boolean(s));

  if (subs.length === 0) return false;
  if (!requiredTarget) return true;
  return subs.some((s) => (!s.planTier ? true : doesPlanCoverTarget(s.planTier, requiredTarget)));
}
